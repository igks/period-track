import { Controller, Get } from '@nestjs/common';
import { Public } from '../public.decorator.js';

@Controller('health')
export class HealthController {
  @Public()
  @Get()
  getHealth(): { status: string } {
    return { status: 'ok' };
  }
}
