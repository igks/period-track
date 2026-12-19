import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthModule } from './auth.module.js';
import { MODULE_METADATA } from '@nestjs/common/constants';
import { AppModule } from '../app.module.js';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { vi } from 'vitest';

describe('P3-1 auth endpoints', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: vi.fn().mockResolvedValue({ id: 1, email: 'a@b.c' }),
            login: vi.fn().mockResolvedValue({ access_token: 'at', refresh_token: 'rt' }),
            logout: vi.fn().mockResolvedValue(undefined),
            refresh: vi.fn().mockResolvedValue({ access_token: 'at', refresh_token: 'rt' }),
          },
        },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('registers AuthModule in AppModule imports', () => {
    const imports = Reflect.getMetadata(MODULE_METADATA.IMPORTS, AppModule);
    expect(imports).toContain(AuthModule);
  });

  it('POST /auth/register is reachable', () => {
    return request(app.getHttpServer()).post('/auth/register').send({ email: 'a@b.c', password: 'x' }).expect(201);
  });

  it('POST /auth/login is reachable', () => {
    return request(app.getHttpServer()).post('/auth/login').send({ email: 'a@b.c', password: 'x' }).expect(200);
  });

  it('POST /auth/logout is reachable', () => {
    return request(app.getHttpServer()).post('/auth/logout').expect(204);
  });

  it('POST /auth/refresh is reachable', () => {
    return request(app.getHttpServer()).post('/auth/refresh').set('Cookie', 'refresh_token=abc123').expect(200);
  });

});
