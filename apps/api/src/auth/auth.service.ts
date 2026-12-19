import {
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity.js';
import { RegisterDto } from './register.request.js';
import { LoginDto } from './login.request.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<{ id: number; email: string }> {
    const existing = await this.users.findOne({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('email already registered');
    }
    const user = this.users.create({
      email: dto.email,
      password_hash: dto.password,
    });
    const saved = await this.users.save(user);
    return { id: saved.id, email: saved.email };
  }

  async login(
    _dto: LoginDto,
  ): Promise<{ access_token: string; refresh_token: string }> {
    return { access_token: '', refresh_token: '' };
  }

  async logout(): Promise<void> {
    return;
  }

  async refresh(): Promise<{ access_token: string; refresh_token: string }> {
    return { access_token: '', refresh_token: '' };
  }
}
