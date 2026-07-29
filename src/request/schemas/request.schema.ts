// request/schemas/request.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum RequestStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

export type MentorshipRequestDocument = MentorshipRequest & Document;

@Schema({ timestamps: true })
export class MentorshipRequest {
  // References the Mentee who initiated the connection
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  menteeId!: Types.ObjectId;

  // References the target Mentor
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  mentorId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(RequestStatus),
    default: RequestStatus.PENDING,
  })
  status!: RequestStatus;
}

export const MentorshipRequestSchema =
  SchemaFactory.createForClass(MentorshipRequest);

// Create a compound index to prevent duplicate pending connections between the same pair
MentorshipRequestSchema.index({ menteeId: 1, mentorId: 1, status: 1 });
