import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto } from './login.request.js';
import { Public } from '../public.decorator.js';
import { RefreshAuth } from './refresh-auth.decorator.js';
import { JwtRefreshGuard } from './jwt-refresh.guard.js';
import type { RefreshTokenPayload } from './jwt-refresh-strategy.js';
import type { Request, Response } from 'express';

const REFRESH_COOKIE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.login(body);
    const ttlMs =
      body.rememberMe === true ? REFRESH_COOKIE_MAX_AGE : 7 * 24 * 60 * 60 * 1000;
    res.cookie('refresh_token', result.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: ttlMs,
    });
    return { access_token: result.access_token, email: body.email };
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Res({ passthrough: true }) res: Response) {
    await this.authService.logout();
    res.clearCookie('refresh_token', { path: '/' });
  }

  @Post('refresh')
  @HttpCode(200)
  @RefreshAuth()
  @UseGuards(JwtRefreshGuard)
  async refresh(
    @Req() req: Request & { cookies: Record<string, string>; user: RefreshTokenPayload },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.refresh(req.cookies['refresh_token']);
    res.cookie('refresh_token', result.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: REFRESH_COOKIE_MAX_AGE,
    });
    return {
      access_token: result.access_token,
      email: result.identity || req.user?.identity,
    };
  }
}
