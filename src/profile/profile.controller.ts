// profile/profile.controller.ts
import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import express from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('profile')
export class ProfileController {
  @UseGuards(JwtAuthGuard) // Protects this endpoint from unauthorized access
  @Get('view')
  getProfile(@Req() req: express.Request) {
    // Passport automatically populated req.user after successful JWT validation
    const user = req.user;
    return user;
  }
}
