import { IsString } from 'class-validator';

export class PeriodLogCreateDto {
  @IsString()
  log_date!: string;
}
