import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { databaseConfig } from './config/database.config.js';
import { authConfig } from './config/auth.config.js';
import { appConfig } from './config/app.config.js';
import { httpConfig } from './config/http.config.js';
import { EnvironmentVariables, validateEnv } from './config/env.validation.js';
import { HealthModule } from './health/health.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env.local',
      load: [databaseConfig, authConfig, appConfig, httpConfig],
      validate: validateEnv,
    }),
    HealthModule,
  ],
  providers: [
    {
      provide: EnvironmentVariables,
      useFactory: validateEnv,
      inject: [ConfigService],
    },
  ],
})
export class AppModule {}
