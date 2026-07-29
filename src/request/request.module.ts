import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/auth/schemas/user.schema';
import { RequestController } from './request.controller';
import { RequestService } from './request.service';
import {
  MentorshipRequest,
  MentorshipRequestSchema,
} from './schemas/request.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: MentorshipRequest.name, schema: MentorshipRequestSchema },
    ]),
  ],
  controllers: [RequestController],
  providers: [RequestService],
})
export class RequestModule {}
