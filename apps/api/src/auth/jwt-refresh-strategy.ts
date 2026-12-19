import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';

export interface RefreshTokenPayload {
  sub: number;
  identity: string;
  jti: string;
  typ: 'refresh';
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(@Inject('JWT_REFRESH_SECRET') refreshSecret: string) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.['refresh_token'] || null,
      ]),
      ignoreExpiration: false,
      secretOrKey: refreshSecret,
      algorithms: ['HS256'],
    });
  }

  validate(payload: RefreshTokenPayload): RefreshTokenPayload {
    if (payload?.typ !== 'refresh') {
      throw new UnauthorizedException('Invalid token type');
    }
    const { sub, identity, jti } = payload ?? ({} as RefreshTokenPayload);
    if (typeof sub !== 'number' || !Number.isInteger(sub) || !identity || !jti) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return { sub, identity, jti, typ: 'refresh' };
  }
}
