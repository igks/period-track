import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { PeriodLog } from './periods.entity.js';
import { PeriodLogCreateDto } from './period-log.request.js';

@Injectable()
export class PeriodsService {
  constructor(
    @InjectRepository(PeriodLog) private readonly periodLogs: Repository<PeriodLog>,
  ) {}

  async findAll(userId: number, from?: string, to?: string) {
    const where: Record<string, unknown> = { user: { id: userId } };
    if (from && to) {
      where.log_date = Between(new Date(from), new Date(to));
    }
    return this.periodLogs.find({ where, order: { created_at: 'DESC' }, relations: { user: true } });
  }

  async create(userId: number, dto: PeriodLogCreateDto) {
    const existing = await this.periodLogs.findOne({
      where: { user: { id: userId }, log_date: new Date(dto.log_date) },
      relations: { user: true },
    });
    if (existing) {
      throw new ConflictException('duplicate log_date for user');
    }
    const entity = this.periodLogs.create({
      user: { id: userId },
      log_date: new Date(dto.log_date),
    });
    const saved = await this.periodLogs.save(entity);
    return { id: saved.id, user_id: saved.user!.id, log_date: saved.log_date };
  }

  async remove(userId: number, id: number) {
    const existing = await this.periodLogs.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!existing) {
      throw new NotFoundException('Period log not found');
    }
    if (existing.user!.id !== userId) {
      throw new ForbiddenException('You are not the owner of this period log');
    }
    await this.periodLogs.delete(id);
  }
}
