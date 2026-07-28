import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { User, UserDocument } from 'src/auth/schemas/user.schema';
import { EditProfileDto } from 'src/dto/editProfile.dto';

@Injectable()
export class ProfileService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async edit(userId: string, editProfileDto: EditProfileDto): Promise<any> {
    const updatedUser = await this.userModel
      .findByIdAndUpdate(
        userId,
        { $set: editProfileDto },
        { returnDocument: 'after', runValidators: true }, // returns new data and runs schema check
      )
      .select('-password'); // Always exclude the password from returned payloads

    if (!updatedUser) {
      throw new NotFoundException('User profile not found');
    }

    return {
      message: 'Profile updated successfully',
      data: updatedUser,
    };
  }
}
