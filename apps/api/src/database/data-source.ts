import 'mysql2';
import { DataSource } from 'typeorm';

const { DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_COLLECTION } = process.env;

const isProd = process.env.NODE_ENV === 'production';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: DB_HOST,
  port: Number(DB_PORT ?? '3306'),
  username: DB_USERNAME,
  password: DB_PASSWORD,
  database: DB_COLLECTION,
  synchronize: false,
  timezone: '+00:00',
  extra: {
    allowPublicKeyRetrieval: true,
  },
  entities: isProd ? ['dist/**/*.entity.js'] : ['src/**/*.entity.ts'],
  migrations: isProd
    ? ['dist/database/migrations/*.js']
    : ['src/database/migrations/*.ts'],
});