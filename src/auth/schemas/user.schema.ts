import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum UserType {
  MENTOR = 'mentor',
  MENTEE = 'mentee',
  ADMIN = 'admin',
}

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  firstName!: string;

  @Prop({ required: true })
  lastName!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true })
  password!: string;

  @Prop({
    required: true,
    type: String,
    enum: Object.values(UserType),
    default: UserType.MENTEE, // Defaults to mentee if not provided
  })
  userType!: UserType;
}

export const UserSchema = SchemaFactory.createForClass(User);
