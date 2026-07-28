import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from '../dto/signup.dto';
import express from 'express';
import { LoginDto } from 'src/dto/login.dto';

@Controller('/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signup')
  async signup(
    @Body() signupDto: SignupDto,
    @Res({ passthrough: true }) response: express.Response,
  ): Promise<any> {
    const { user, token } = await this.authService.signup(signupDto);

    // Set token inside an HTTP-only secure cookie
    response.cookie('token', token, {
      httpOnly: true, // Blocks client-side JavaScript access (prevents XSS)
      secure: false, // Set to true in production when serving over HTTPS
      sameSite: 'lax', // Protects against CSRF attacks
      maxAge: 1 * 24 * 60 * 60 * 1000, // Matches JWT expiration (1 day in milliseconds)
    });

    return {
      message: 'Registration successful. Welcome aboard!',
      data: user,
    };
  }

  @Post('/login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: express.Response,
  ): Promise<any> {
    const { user, token } = await this.authService.login(loginDto);

    // Set token inside an HTTP-only secure cookie
    response.cookie('token', token, {
      httpOnly: true, // Blocks client-side JavaScript access (prevents XSS)
      secure: false, // Set to true in production when serving over HTTPS
      sameSite: 'lax', // Protects against CSRF attacks
      maxAge: 1 * 24 * 60 * 60 * 1000, // Matches JWT expiration (1 day in milliseconds)
    });

    return user;
  }

  @Post('/logout')
  logout(@Res({ passthrough: true }) response: express.Response): void {
    // Set token inside an HTTP-only secure cookie
    response.cookie('token', null, {
      expires: new Date(Date.now()),
    });

    response.send('Logout Successful!!');
  }
}
