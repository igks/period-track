import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Between } from 'typeorm';
import { PeriodLog } from './periods.entity.js';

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
}
