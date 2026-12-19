import { registerAs, ConfigType } from '@nestjs/config';

export const databaseConfig = registerAs('database', () => ({
  type: 'mysql' as const,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT ?? '3306', 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_COLLECTION,
  poolSize: parseInt(process.env.DB_POOL_SIZE ?? '10', 10),
  extra: {
    connectionLimit: parseInt(process.env.DB_POOL_SIZE ?? '10', 10),
    connectTimeout: parseInt(process.env.DB_CONNECT_TIMEOUT ?? '10000', 10),
    retryAttempts: parseInt(process.env.DB_RETRY_ATTEMPTS ?? '3', 10),
    retryDelay: parseInt(process.env.DB_RETRY_DELAY ?? '1000', 10),
  },
  logging: process.env.DB_LOGGING === 'true',
  synchronize: false,
  autoLoadEntities: true,
  timezone: '+00:00',
  maxQueryExecutionTime: parseInt(
    process.env.DB_MAX_QUERY_EXECUTION_TIME ?? '1000',
    10,
  ),
}));

export type DatabaseConfig = ConfigType<typeof databaseConfig>;
