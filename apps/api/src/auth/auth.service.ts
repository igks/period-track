import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity.js';
import { RegisterDto } from './register.request.js';
import { LoginDto } from './login.request.js';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<{ id: number; email: string }> {
    const existing = await this.users.findOne({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('email already registered');
    }
    const passwordHash = await bcrypt.hash(
      dto.password,
      parseInt(process.env.PASSWORD_HASH_LOGIN ?? '17', 10),
    );
    const user = this.users.create({
      email: dto.email,
      password_hash: passwordHash,
    });
    const saved = await this.users.save(user);
    return { id: saved.id, email: saved.email };
  }

  async login(dto: LoginDto): Promise<{ access_token: string; refresh_token: string }> {
    const found = await this.users.findOne({
      where: { email: dto.email },
    });
    if (!found || !found.password_hash) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const valid = await bcrypt.compare(dto.password, found.password_hash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const access_token = this.jwtService.sign(
      { sub: found.id, typ: 'access' },
      { expiresIn: '15m' },
    );
    const ttl = dto.rememberMe === true ? '30d' : '7d';
    const refresh_token = this.jwtService.sign(
      {
        sub: found.id,
        identity: found.email,
        jti: crypto.randomUUID(),
        typ: 'refresh',
      },
      { secret: process.env.JWT_REFRESH_SECRET ?? '', expiresIn: ttl },
    );
    return { access_token, refresh_token };
  }

  async logout(): Promise<void> {
    return;
  }

  async refresh(
    refreshToken?: string,
  ): Promise<{ access_token: string; refresh_token: string; identity: string }> {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }
    let payload: any;
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET ?? '',
      }) as any;
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
    if (payload?.typ !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token type');
    }
    const sub = payload.sub;
    if (typeof sub !== 'number') {
      throw new UnauthorizedException('Invalid subject');
    }
    const access_token = this.jwtService.sign({ sub, jti: crypto.randomUUID(), typ: 'access' }, { expiresIn: '15m' });
    const refresh_token = this.jwtService.sign(
      { sub, identity: payload.identity ?? '', jti: crypto.randomUUID(), typ: 'refresh' },
      { secret: process.env.JWT_REFRESH_SECRET ?? '', expiresIn: '7d' },
    );
    return { access_token, refresh_token, identity: payload.identity ?? '' };
  }
}
