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
}
