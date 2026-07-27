import { ConflictException, Injectable } from '@nestjs/common';
import { SignupDto } from '../dto/signup.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async signup(signupDto: SignupDto): Promise<any> {
    const { firstName, lastName, email, password } = signupDto;

    // 1. Check if email already exists in MongoDB
    const userExists = await this.userModel.findOne({ email });
    if (userExists) {
      throw new ConflictException('Email is already registered');
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const createdUser = new this.userModel({
      firstName,
      lastName,
      email,
      password: hashedPassword,
    });
    const savedUser = await createdUser.save();
    // const { password, ...userWithoutPassword } = userObject;

    // Generate JWT token for the user payload
    const token = this.generateToken(savedUser._id.toString(), savedUser.email);

    return {
      user: savedUser,
      token, // Return token so the controller can write it to the cookie
    };
  }

  // Token signing helper method
  private generateToken(userId: string, email: string): string {
    const payload = { sub: userId, email };
    return this.jwtService.sign(payload);
  }
}
