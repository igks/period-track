import { PeriodsService } from './periods.service.js';
import { Between } from 'typeorm';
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
      where: { user_id: 1 },
      order: { created_at: 'DESC' },
    });
  });

  it('filters by date range when provided', async () => {
    await service.findAll(1, '2026-01-01', '2026-01-31');
    expect(repo.find).toHaveBeenCalledWith({
      where: { user_id: 1, log_date: Between('2026-01-01', '2026-01-31') },
      order: { created_at: 'DESC' },
    });
  });
});
