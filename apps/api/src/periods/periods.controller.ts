import { Controller, Get, Post, Body, Delete, UseGuards, Param, Query, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PeriodsService } from './periods.service.js';
import { PeriodLogCreateDto } from './period-log.request.js';

interface RequestWithUser extends Request {
  user: { sub: number; identity: string };
}

@Controller('periods')
export class PeriodsController {
  constructor(private readonly periodsService: PeriodsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async list(
    @Req() req: RequestWithUser,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.periodsService.findAll(req.user.sub, from, to);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Req() req: RequestWithUser,
    @Body() dto: PeriodLogCreateDto,
  ) {
    return this.periodsService.create(req.user.sub, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Req() req: RequestWithUser, @Param('id') id: number) {
    return this.periodsService.remove(req.user.sub, id);
  }
}
