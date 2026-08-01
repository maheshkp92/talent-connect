import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument, UserType } from '../auth/schemas/user.schema';
import {
  MentorshipRequest,
  MentorshipRequestDocument,
  RequestStatus,
} from './schemas/request.schema';

@Injectable()
export class RequestService {
  constructor(
    @InjectModel(MentorshipRequest.name)
    private requestModel: Model<MentorshipRequestDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async sendRequest(mentee: any, mentorId: string) {
    // 1. Double check the active sender is actually a mentee
    if (mentee.userType !== UserType.MENTEE) {
      throw new BadRequestException(
        'Only users with a mentee profile can send mentorship requests.',
      );
    }

    // 2. Prevent self-requests
    if (mentee._id.toString() === mentorId) {
      throw new BadRequestException(
        'You cannot send a mentorship request to yourself.',
      );
    }

    // 3. Verify target mentor exists and is actually a mentor
    const mentor = await this.userModel.findById(mentorId);
    if (!mentor || mentor.userType !== UserType.MENTOR) {
      throw new NotFoundException(
        'The requested mentor profile does not exist.',
      );
    }

    // 4. Prevent duplicate pending requests
    const existingAcceptedRequest = await this.requestModel.findOne({
      menteeId: new Types.ObjectId(mentee._id),
      mentorId: new Types.ObjectId(mentorId),
      status: RequestStatus.ACCEPTED,
    });

    if (existingAcceptedRequest) {
      throw new ConflictException('You are already connected with this mentor');
    }

    // 4. Prevent duplicate pending requests
    const existingRequest = await this.requestModel.findOne({
      menteeId: new Types.ObjectId(mentee._id),
      mentorId: new Types.ObjectId(mentorId),
      status: RequestStatus.PENDING,
    });

    if (existingRequest) {
      throw new ConflictException(
        'You already have a pending request sent to this mentor.',
      );
    }

    // 5. Create and save request records
    const newRequest = new this.requestModel({
      menteeId: new Types.ObjectId(mentee._id),
      mentorId: new Types.ObjectId(mentorId),
    });

    return await newRequest.save();
  }

  async updateStatus(mentor: any, requestId: string, status: RequestStatus) {
    // 1. Enforce that only mentors can access this logic
    if (mentor.userType !== UserType.MENTOR) {
      throw new BadRequestException(
        'Only mentors can accept or reject mentorship requests.',
      );
    }

    // 2. Extra safety gate: Validate status values explicitly inside code block
    if (
      status !== RequestStatus.ACCEPTED &&
      status !== RequestStatus.REJECTED
    ) {
      throw new BadRequestException(
        'Status parameter route must be either "accepted" or "rejected"',
      );
    }

    // 3. Find the request document
    const mentorshipRequest = await this.requestModel.findById(requestId);
    if (!mentorshipRequest) {
      throw new NotFoundException('Mentorship request not found.');
    }

    // 4. Secure the request: check if the logged-in mentor is the actual recipient
    if (mentorshipRequest.mentorId.toString() !== mentor._id.toString()) {
      throw new BadRequestException(
        'You are not authorized to update this request.',
      );
    }

    // 5. Ensure the request hasn't been processed already
    if (mentorshipRequest.status !== RequestStatus.PENDING) {
      throw new BadRequestException(
        `This request has already been ${mentorshipRequest.status}.`,
      );
    }

    // 6. Update the status and commit changes
    mentorshipRequest.status = status;
    const updatedRequest = await mentorshipRequest.save();

    return {
      message: `Mentorship request successfully ${status}.`,
      request: updatedRequest,
    };
  }

  async getIncomingRequests(mentorId: string) {
    // Finds pending requests for this mentor and populates basic details of the sender (mentee)
    const incomingRequests = await this.requestModel
      .find({
        mentorId: new Types.ObjectId(mentorId),
        status: RequestStatus.PENDING,
      })
      .populate('menteeId', 'firstName lastName email menteeInterests') // Pulls specific fields from the User collection
      .sort({ createdAt: -1 }); // Shows newest requests first

    return incomingRequests;
  }

  async getConnections(user: any) {
    const userId = new Types.ObjectId(user._id);
    let query = { status: RequestStatus.ACCEPTED };
    let populateField = '';

    // Dynamically adjust query filter and population target based on the active role
    if (user.userType === UserType.MENTOR) {
      query['mentorId'] = userId;
      populateField = 'menteeId'; // Mentor wants to see who their Mentees are
    } else if (user.userType === UserType.MENTEE) {
      query['menteeId'] = userId;
      populateField = 'mentorId'; // Mentee wants to see who their Mentors are
    } else {
      // Admin accounts fallback to finding any matches associated with their ID
      query['$or'] = [{ mentorId: userId }, { menteeId: userId }];
      populateField = 'mentorId menteeId';
    }

    const connections = await this.requestModel
      .find(query)
      .populate(
        populateField,
        'firstName lastName email mentorSkills menteeInterests userType photoUrl bio industries',
      )
      .sort({ updatedAt: -1 }); // Newest connections first

    return connections;
  }

  async getSuggestedMentors(mentee: any) {
    if (mentee.userType !== UserType.MENTEE) {
      throw new BadRequestException(
        'Only mentees can receive mentor suggestions.',
      );
    }

    const interests = mentee.menteeInterests || [];
    if (interests.length === 0) {
      return {
        message:
          'No interests configured. Update your profile interests to get tailored suggestions.',
        count: 0,
        mentors: [],
      };
    }

    const targetSkills = interests.map((interest) => interest.skillName);
    const skillRegexes = targetSkills.map(
      (skill) => new RegExp(`^${skill}$`, 'i'),
    );

    // UPGRADE 1: Find all mentors this mentee has already interacted with (pending, accepted, or rejected)
    const existingRequests = await this.requestModel
      .find({
        menteeId: new Types.ObjectId(mentee._id),
      })
      .select('mentorId');

    const interactedMentorIds = existingRequests.map((req) =>
      req.mentorId.toString(),
    );

    // Add the mentee's own ID to the exclusion list just in case
    interactedMentorIds.push(mentee._id.toString());

    // UPGRADE 2: Query matching mentors while explicitly excluding interacted profiles
    const suggestedMentors = await this.userModel
      .find({
        userType: UserType.MENTOR,
        'mentorSkills.skillName': { $in: skillRegexes },
        _id: { $nin: interactedMentorIds.map((id) => new Types.ObjectId(id)) }, // Excludes matching rows
      })
      .select('-password');

    // UPGRADE 3: Sort the matching mentors by their highest years of experience within the target matching skills
    const sortedMentors = suggestedMentors.sort((a, b) => {
      // Find max experience in matching skills for Mentor A
      const maxExpA = Math.max(
        ...(a.mentorSkills || [])
          .filter((s) =>
            targetSkills.some((t) =>
              new RegExp(`^${t}$`, 'i').test(s.skillName),
            ),
          )
          .map((s) => s.yearsOfExperience || 0),
        0,
      );

      // Find max experience in matching skills for Mentor B
      const maxExpB = Math.max(
        ...(b.mentorSkills || [])
          .filter((s) =>
            targetSkills.some((t) =>
              new RegExp(`^${t}$`, 'i').test(s.skillName),
            ),
          )
          .map((s) => s.yearsOfExperience || 0),
        0,
      );

      return maxExpB - maxExpA; // Descending order: highest experience first
    });

    return {
      matchCriteria: targetSkills,
      count: sortedMentors.length,
      mentors: sortedMentors,
    };
  }
}
