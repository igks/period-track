import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { databaseConfig, DatabaseConfig } from './config/database.config.js';
import { authConfig } from './config/auth.config.js';
import { appConfig } from './config/app.config.js';
import { httpConfig } from './config/http.config.js';
import { EnvironmentVariables, validateEnv } from './config/env.validation.js';
import { HealthModule } from './health/health.module.js';
import { AuthModule } from './auth/auth.module.js';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import { PeriodsModule } from './periods/periods.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env.local',
      load: [databaseConfig, authConfig, appConfig, httpConfig],
      validate: validateEnv,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [databaseConfig.KEY],
      useFactory: (db: DatabaseConfig) => db,
    }),
    HealthModule,
    AuthModule,
    PeriodsModule,
  ],
  providers: [
    {
      provide: EnvironmentVariables,
      useFactory: () => validateEnv(process.env),
      inject: [],
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
