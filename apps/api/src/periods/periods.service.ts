import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Between } from 'typeorm';
import { PeriodLog } from './periods.entity.js';
import { PeriodLogCreateDto } from './period-log.request.js';

@Injectable()
export class PeriodsService {
  constructor(
    @InjectRepository(PeriodLog) private readonly periodLogs: Repository<PeriodLog>,
  ) {}

  async findAll(userId: number, from?: string, to?: string) {
    const where: Record<string, unknown> = { user_id: userId };
    if (from && to) {
      where.log_date = Between(from, to);
    }
    return this.periodLogs.find({ where, order: { created_at: 'DESC' } });
  }

  async create(userId: number, dto: PeriodLogCreateDto) {
    const existing = await this.periodLogs.findOne({
      where: { user_id: userId, log_date: dto.log_date },
    });
    if (existing) {
      throw new ConflictException('duplicate log_date for user');
    }
    const saved = await this.periodLogs.save({
      user_id: userId,
      log_date: new Date(dto.log_date),
    } as PeriodLog);
    return { id: saved.id, user_id: saved.user_id, log_date: saved.log_date };
  }
}
