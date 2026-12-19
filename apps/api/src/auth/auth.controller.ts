import { Body, Controller, HttpCode, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto } from './login.request.js';
import { RegisterDto } from './register.request.js';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.login(body);
    const ttlMs =
      body.rememberMe === true ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    res.cookie('refresh_token', result.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/auth',
      maxAge: ttlMs,
    });
    return { access_token: result.access_token };
  }

  @Post('logout')
  @HttpCode(204)
  async logout() {
    await this.authService.logout();
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh() {
    return this.authService.refresh();
  }
}
