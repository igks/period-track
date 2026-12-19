import { registerAs, ConfigType } from '@nestjs/config';

export const authConfig = registerAs('auth', () => ({
  accessSecret: process.env.JWT_ACCESS_SECRET,
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  accessTtl: process.env.JWT_ACCESS_TTL ?? '15m',
  issuer: process.env.JWT_ISSUER || undefined,
  audience: process.env.JWT_AUDIENCE || undefined,
  secureCookies: process.env.NODE_ENV === 'production',
  passwordHashLogN: parseInt(process.env.PASSWORD_HASH_LOGIN ?? '17', 10),
  passwordHashR: parseInt(process.env.PASSWORD_HASH_R ?? '8', 10),
  passwordHashP: parseInt(process.env.PASSWORD_HASH_P ?? '1', 10),
  auditRetentionDays: parseInt(process.env.AUDIT_RETENTION_DAYS ?? '180', 10),
  hashLimiterMax: parseInt(process.env.HASH_LIMITER_MAX ?? '10', 10),
  hashLimiterMaxWaiting: parseInt(
    process.env.HASH_LIMITER_MAX_WAITING ?? '20',
    10,
  ),
}));

export type AuthConfig = ConfigType<typeof authConfig>;
