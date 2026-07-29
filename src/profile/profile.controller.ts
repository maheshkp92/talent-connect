// profile/profile.controller.ts
import {
  Controller,
  Get,
  UseGuards,
  Req,
  Patch,
  Body,
  UseInterceptors,
} from '@nestjs/common';
import express from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EditProfileDto } from 'src/dto/editProfile.dto';
import { ProfileService } from './profile.service';
import { ProfilePayloadInterceptor } from './interceptors/profile-payload.interceptor';

@Controller('profile')
@UseGuards(JwtAuthGuard) // Protects this endpoint from unauthorized access
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('view')
  getProfile(@Req() req: express.Request) {
    // Passport automatically populated req.user after successful JWT validation
    const user = req.user;
    return user;
  }

  @UseInterceptors(ProfilePayloadInterceptor)
  @Patch('edit')
  async editProfile(@Req() req: any, @Body() editProfileDto: EditProfileDto) {
    // Extract user ID mapped by the Passport verification strategy
    const userId = req.user._id.toString();

    return this.profileService.edit(userId, editProfileDto);
  }
}
