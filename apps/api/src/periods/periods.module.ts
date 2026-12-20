import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PeriodLog } from './periods.entity.js';
import { PeriodsController } from './periods.controller.js';
import { PeriodsService } from './periods.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([PeriodLog]), PassportModule],
  controllers: [PeriodsController],
  providers: [PeriodsService, JwtAuthGuard],
  exports: [PeriodsService],
})
export class PeriodsModule {}
