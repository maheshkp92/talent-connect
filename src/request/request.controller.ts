import {
  Controller,
  Post,
  UseGuards,
  Req,
  Patch,
  Param,
  Get,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RequestService } from './request.service';
import { RequestStatus } from './schemas/request.schema';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserType } from 'src/auth/schemas/user.schema';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('request')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RequestController {
  constructor(private readonly requestService: RequestService) {}

  @Roles(UserType.MENTEE)
  @Post('send/:mentorId')
  async sendRequest(@Param('mentorId') mentorId: string, @Req() req: any) {
    return this.requestService.sendRequest(req.user, mentorId);
  }

  @Roles(UserType.MENTOR)
  @Patch('review/:requestId/:status')
  async updateRequestStatus(
    @Param('requestId') requestId: string,
    @Param('status') status: RequestStatus,
    @Req() req: any,
  ) {
    return this.requestService.updateStatus(req.user, requestId, status);
  }

  @Roles(UserType.MENTOR)
  @Get('incoming')
  async getIncomingRequests(@Req() req: any) {
    const mentorId = req.user._id.toString();
    return this.requestService.getIncomingRequests(mentorId);
  }

  @Roles(UserType.MENTOR, UserType.MENTEE)
  @Get('connections')
  async getConnections(@Req() req: any) {
    return this.requestService.getConnections(req.user);
  }

  // Mentorship matching engine endpoint
  @Roles(UserType.MENTEE)
  @Get('suggestions')
  async getSuggestedMentors(@Req() req: any) {
    return this.requestService.getSuggestedMentors(req.user);
  }
}
