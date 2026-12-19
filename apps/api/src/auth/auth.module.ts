import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { User } from '../database/entities/user.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './jwt.strategy.js';
import { JwtRefreshStrategy } from './jwt-refresh-strategy.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { JwtRefreshGuard } from './jwt-refresh.guard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_ACCESS_SECRET,
        signOptions: { algorithm: 'HS256', expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    JwtRefreshStrategy,
    JwtAuthGuard,
    JwtRefreshGuard,
    { provide: 'JWT_ACCESS_SECRET', useValue: process.env.JWT_ACCESS_SECRET },
    { provide: 'JWT_REFRESH_SECRET', useValue: process.env.JWT_REFRESH_SECRET },
  ],
  exports: [AuthService],
})
export class AuthModule {}
