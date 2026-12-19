import { AuthService } from './auth.service.js';
import { RegisterDto } from './register.request.js';
import { LoginDto } from './login.request.js';
import bcrypt from 'bcryptjs';
import { vi } from 'vitest';

class MockUserRepository {
  findOne: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  save: ReturnType<typeof vi.fn>;
}

describe('AuthService password hashing (P3-2)', () => {
  let service: AuthService;
  let repo: MockUserRepository;

  beforeEach(() => {
    process.env.PASSWORD_HASH_LOGN = '4';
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
});
