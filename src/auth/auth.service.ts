import { ConflictException, Injectable } from '@nestjs/common';
import { SignupDto } from '../dto/signup.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserType } from './schemas/user.schema';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from 'src/dto/login.dto';
import { AuthResponseDto } from 'src/dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async signup(signupDto: SignupDto): Promise<AuthResponseDto> {
    const { firstName, lastName, email, password, userType } = signupDto;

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
      userType,
    });
    const savedUser = await createdUser.save();
    // const { password, ...userWithoutPassword } = userObject;

    // Generate JWT token for the user payload
    const token = this.generateToken(
      savedUser._id.toString(),
      savedUser.email,
      savedUser.userType,
    );

    return {
      user: savedUser,
      token, // Return token so the controller can write it to the cookie
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    // 1. Check if email already exists in MongoDB
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new ConflictException('Invalid credentials!');
    }

    const isPasswordValid = await this.validatePassword(
      password,
      user.password,
    );
    if (isPasswordValid) {
      // Generate JWT token for the user payload
      const token = this.generateToken(
        user._id.toString(),
        user.email,
        user.userType,
      );

      return {
        user,
        token, // Return token so the controller can write it to the cookie
      };
    } else {
      throw new ConflictException('Invalid credentials');
    }
  }

  // Token signing helper method
  private generateToken(
    userId: string,
    email: string,
    userType: UserType,
  ): string {
    const payload = { _id: userId, email, userType };

    return this.jwtService.sign(payload);
  }

  private validatePassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}
