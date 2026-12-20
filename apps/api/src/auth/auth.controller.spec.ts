import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthModule } from './auth.module.js';
import { JwtRefreshStrategy } from './jwt-refresh-strategy.js';
import { JwtRefreshGuard } from './jwt-refresh.guard.js';
import { MODULE_METADATA } from '@nestjs/common/constants';
import { AppModule } from '../app.module.js';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { vi } from 'vitest';

const REFRESH_SECRET = 'test-refresh-secret';

describe('P3-1 auth endpoints', () => {
  let app: INestApplication<App>;

  const signRefreshToken = (secret = REFRESH_SECRET) =>
    new JwtService({ secret }).sign(
      { sub: 1, identity: 'a@b.c', jti: 'jti-1', typ: 'refresh' },
      { expiresIn: '7d' },
    );

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            login: vi.fn().mockResolvedValue({ access_token: 'at', refresh_token: 'rt' }),
            logout: vi.fn().mockResolvedValue(undefined),
            refresh: vi
              .fn()
              .mockResolvedValue({ access_token: 'at', refresh_token: 'rt', identity: 'a@b.c' }),
          },
        },
        { provide: 'JWT_REFRESH_SECRET', useValue: REFRESH_SECRET },
        JwtRefreshStrategy,
        JwtRefreshGuard,
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('registers AuthModule in AppModule imports', () => {
    const imports = Reflect.getMetadata(MODULE_METADATA.IMPORTS, AppModule);
    expect(imports).toContain(AuthModule);
  });

  it('POST /auth/login is reachable', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'a@b.c', password: 'x' })
      .expect(200);
  });

  it('POST /auth/logout is reachable', () => {
    return request(app.getHttpServer()).post('/auth/logout').expect(204);
  });

  it('POST /auth/refresh rejects a request without a refresh token', () => {
    return request(app.getHttpServer()).post('/auth/refresh').expect(401);
  });

  it('POST /auth/refresh rejects a token that is not a refresh token', () => {
    const accessToken = new JwtService({ secret: REFRESH_SECRET }).sign({
      sub: 1,
      typ: 'access',
    });
    return request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', `refresh_token=${accessToken}`)
      .expect(401);
  });

  it('POST /auth/refresh accepts a valid refresh token', () => {
    return request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', `refresh_token=${signRefreshToken()}`)
      .expect(200);
  });
});
