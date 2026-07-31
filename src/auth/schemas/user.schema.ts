import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum UserType {
  MENTOR = 'mentor',
  MENTEE = 'mentee',
  ADMIN = 'admin',
}

export enum SkillLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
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

  // FIELD: For Mentors to list what they teach
  @Prop({
    type: [
      {
        skillName: { type: String, required: true, trim: true },
        yearsOfExperience: { type: Number, required: true, min: 0 },
        level: {
          type: String,
          enum: Object.values(SkillLevel),
          required: true,
        },
      },
    ],
    default: undefined, // Only populates if explicitly provided
  })
  mentorSkills?: Array<{
    skillName: string;
    yearsOfExperience: number;
    level: SkillLevel;
  }>;

  // FIELD : For Mentees to list what they want to learn
  @Prop({
    type: [
      {
        skillName: { type: String, required: true, trim: true },
        desiredLevel: {
          type: String,
          enum: Object.values(SkillLevel),
          required: true,
        },
        learningGoal: { type: String, trim: true }, // Brief note on what they want to build/achieve
      },
    ],
    default: undefined,
  })
  menteeInterests?: Array<{
    skillName: string;
    desiredLevel: SkillLevel;
    learningGoal?: string;
  }>;

  // FIELD 3: General context to assist matching algorithms
  @Prop({ type: [String], default: [] })
  industries?: string[]; // e.g., ["Fintech", "E-commerce", "Healthcare"]

  @Prop({ type: String, trim: true })
  bio?: string; // Summary of professional background or aspirations

  @Prop({ type: String, trim: true })
  photoUrl?: string; // User Profile Image URL
}

export const UserSchema = SchemaFactory.createForClass(User);
