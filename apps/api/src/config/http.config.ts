import { registerAs, ConfigType } from '@nestjs/config';

function parseTrustProxy(v: string | undefined): boolean | number | string {
  if (v === undefined || v.trim() === '') return 'loopback';
  const s = v.trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^\d+$/.test(s)) return Number(s);
  return s;
}

export const httpConfig = registerAs('http', () => ({
  corsOrigins: process.env.CORS_ORIGINS ?? '',
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  swaggerEnabled: process.env.SWAGGER_ENABLED === 'true',
  uploadDir: process.env.UPLOAD_DIR ?? './uploads',
  cacheDriver: process.env.CACHE_DRIVER ?? 'memory',
  cacheMaxEntries: parseInt(process.env.CACHE_MAX_ENTRIES ?? '1000', 10),
  maxFileSize:
    parseInt(process.env.UPLOAD_MAX_FILE_SIZE_MB ?? '5', 10) * 1024 * 1024,
  maxFileCount: parseInt(process.env.UPLOAD_MAX_FILE_COUNT ?? '10', 10),
  uploadQuotaMb: parseInt(process.env.UPLOAD_QUOTA_MB ?? '100', 10),
  logProvider: process.env.LOG_PROVIDER ?? 'file',
  logLevel: process.env.LOG_LEVEL ?? 'info',
}));

export type HttpConfig = ConfigType<typeof httpConfig>;
