import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity.js';

export interface AccessTokenPayload {
  sub: number;
  jti: string;
  typ: 'access';
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @Inject('JWT_ACCESS_SECRET') accessSecret: string,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: accessSecret,
      algorithms: ['HS256'],
      jsonWebTokenOptions: { clockTolerance: 5 },
    });
  }

  async validate(payload: AccessTokenPayload) {
    if (payload?.typ !== 'access') {
      throw new UnauthorizedException('Invalid token type');
    }
    const sub = payload?.sub;
    if (typeof sub !== 'number' || !Number.isInteger(sub)) {
      throw new UnauthorizedException('Token is missing a valid subject');
    }
    const user = await this.userRepository.findOne({ where: { id: sub } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return { sub: user.id, identity: user.email, jti: payload.jti };
  }
}
