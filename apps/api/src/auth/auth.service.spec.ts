import { AuthService } from './auth.service.js';
import { RegisterDto } from './register.request.js';
import { LoginDto } from './login.request.js';
import bcrypt from 'bcryptjs';
import { vi } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';

class MockUserRepository {
  findOne: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  save: ReturnType<typeof vi.fn>;
}

describe('AuthService password hashing (P3-2)', () => {
  let service: AuthService;
  let repo: MockUserRepository;

  beforeEach(() => {
    process.env.PASSWORD_HASH_LOGIN = '4';
    repo = {
      findOne: vi.fn(),
      create: vi.fn((value: any) => value),
      save: vi.fn(async (value: any) => value),
    };
    service = new AuthService(repo as any);
  });

  it('stores a bcrypt hash, not plaintext', async () => {
    repo.findOne.mockResolvedValue(null);
    await service.register({ email: 'new@b.c', password: 'secret123' } as RegisterDto);
    const calls = repo.save.mock.calls;
    expect(calls.length).toBeGreaterThan(0);
    const saved = calls[calls.length - 1][0] as any;
    expect(saved.password_hash).not.toBe('secret123');
    expect(saved.password_hash).toMatch(/^\$2[aby]\$/);
  });

  it('hashes the password with bcrypt cost from config', async () => {
    repo.findOne.mockResolvedValue(null);
    await service.register({ email: 'new@b.c', password: 'secret123' } as RegisterDto);
    const calls = repo.save.mock.calls;
    const saved = calls[calls.length - 1][0] as any;
    const ok = await bcrypt.compare('secret123', saved.password_hash);
    expect(ok).toBe(true);
  });

  it('login rejects wrong password', async () => {
    repo.findOne.mockResolvedValue({ id: 1, email: 'a@b.c', password_hash: await bcrypt.hash('correct', 4) });
    await expect(service.login({ email: 'a@b.c', password: 'wrong' } as LoginDto))
      .rejects.toThrow();
  });

  it('login rejects when user does not exist', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.login({ email: 'missing@b.c', password: 'x' } as LoginDto))
      .rejects.toThrow();
  });

  it('login issues an access token tagged as typ access', async () => {
    const jwtService = { sign: vi.fn(() => 'signed-token'), verify: vi.fn() };
    const svc = new AuthService(repo as any, jwtService as any);
    repo.findOne.mockResolvedValue({
      id: 7,
      email: 'a@b.c',
      password_hash: await bcrypt.hash('correct', 4),
    });
    await svc.login({ email: 'a@b.c', password: 'correct' } as LoginDto);
    const accessCall = jwtService.sign.mock.calls.find((c) => (c[0] as any)?.typ === 'access');
    expect(accessCall).toBeTruthy();
    expect(accessCall?.[0]).toMatchObject({ sub: 7, typ: 'access' });
  });

  describe('AuthService.refresh (P3-3)', () => {
    let jwtService: any;
    let service: AuthService;
    let repo: MockUserRepository;

    beforeEach(() => {
      process.env.PASSWORD_HASH_LOGIN = '4';
      repo = {
        findOne: vi.fn(),
        create: vi.fn((value: any) => value),
        save: vi.fn(async (value: any) => value),
      };
      jwtService = { sign: vi.fn(() => 'signed-token'), verify: vi.fn() };
      service = new AuthService(repo as any, jwtService);
    });

    it('refresh without a token throws UnauthorizedException', async () => {
      await expect(service.refresh()).rejects.toThrow(UnauthorizedException);
    });

    it('refresh with an invalid token throws UnauthorizedException', async () => {
      jwtService.verify.mockImplementation(() => {
        throw new Error('invalid token');
      });
      await expect(service.refresh('garbage')).rejects.toThrow(UnauthorizedException);
    });

    it('refresh recreates access and refresh tokens from a valid refresh token', async () => {
      jwtService.verify.mockReturnValue({
        sub: 1,
        identity: 'a@b.c',
        typ: 'refresh',
      });
      const result = await service.refresh('valid-token');
      expect(result.access_token).toBe('signed-token');
      expect(result.refresh_token).toBe('signed-token');
      expect(jwtService.verify).toHaveBeenCalledWith('valid-token', { secret: expect.any(String) });
    });
  });
});
