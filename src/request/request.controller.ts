import { Controller, Post, UseGuards, Req, Patch, Param } from '@nestjs/common';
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
}
