import { PeriodsService } from './periods.service.js';
import { Between } from 'typeorm';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';

class MockPeriodLogRepository {
  find: ReturnType<typeof vi.fn>;
  findOne: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  save: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
}

describe('P4-2 GET /periods', () => {
  let repo: MockPeriodLogRepository;
  let service: PeriodsService;

  beforeEach(() => {
    repo = {
      find: vi.fn().mockResolvedValue([]),
      findOne: vi.fn(),
      create: vi.fn((value: any) => value),
      save: vi.fn(async (value: any) => value),
      delete: vi.fn(),
    };
    service = new PeriodsService(repo as any);
  });

  it('lists only the authenticated user logs', async () => {
    await service.findAll(1);
    expect(repo.find).toHaveBeenCalledWith({
      where: { user: { id: 1 } },
      order: { created_at: 'DESC' },
      relations: { user: true },
    });
  });

  it('filters by date range when provided', async () => {
    await service.findAll(1, '2026-01-01', '2026-01-31');
    expect(repo.find).toHaveBeenCalledWith({
      where: { user: { id: 1 }, log_date: Between(new Date('2026-01-01'), new Date('2026-01-31')) },
      order: { created_at: 'DESC' },
      relations: { user: true },
    });
  });
});

describe('P4-3 POST /periods', () => {
  let repo: MockPeriodLogRepository;
  let service: PeriodsService;

  beforeEach(() => {
    repo = {
      find: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn((value: any) => value),
      save: vi.fn(async (value: any) => value),
      delete: vi.fn(),
    };
    service = new PeriodsService(repo as any);
  });

  it('throws ConflictException when log_date already exists for user', async () => {
    repo.findOne.mockResolvedValue({
      id: 1,
      user: { id: 1 },
      log_date: new Date('2026-01-01'),
    } as any);
    await expect(service.create(1, { log_date: '2026-01-01' } as any)).rejects.toThrow(
      ConflictException,
    );
    expect(repo.findOne).toHaveBeenCalledWith(
      { where: { user: { id: 1 }, log_date: new Date('2026-01-01') } },
      { relations: { user: true } },
    );
  });

  it('creates a new period log when date does not exist for user', async () => {
    repo.findOne.mockResolvedValue(null);
    const createdEntity = { id: 1, user: { id: 1 }, log_date: new Date('2026-01-02') };
    repo.save.mockResolvedValue(createdEntity);
    const result = await service.create(1, { log_date: '2026-01-02' } as any);
    expect(result).toEqual({ id: 1, user_id: 1, log_date: new Date('2026-01-02') });
    expect(repo.create).toHaveBeenCalledWith({
      user: { id: 1 },
      log_date: new Date('2026-01-02'),
    });
    expect(repo.save).toHaveBeenCalledWith({
      user: { id: 1 },
      log_date: new Date('2026-01-02'),
    });
  });
});

describe('P4-4 DELETE /periods/:id', () => {
  let repo: MockPeriodLogRepository;
  let service: PeriodsService;

  beforeEach(() => {
    repo = {
      findOne: vi.fn(),
      create: vi.fn((value: any) => value),
      save: vi.fn(async (value: any) => value),
      delete: vi.fn(),
    };
    service = new PeriodsService(repo as any);
  });

  it('throws NotFoundException when period log does not exist', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.remove(1, '999')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('forbids deleting another user log (403)', async () => {
    repo.findOne.mockResolvedValue({ id: 5, user: { id: 2 } } as any);
    await expect(service.remove(1, '5')).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('deletes the log owned by the requester', async () => {
    repo.findOne.mockResolvedValue({ id: 7, user: { id: 1 } } as any);
    await service.remove(1, '7');
    expect(repo.delete).toHaveBeenCalledWith('7');
  });
});
