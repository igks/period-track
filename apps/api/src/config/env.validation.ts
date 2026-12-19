import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsIn,
  Max,
  Min,
  Matches,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

const toBool = ({ obj, key }: { obj: Record<string, unknown>; key: string }) =>
  obj[key] === true || obj[key] === 'true';

export class EnvironmentVariables {
  @IsEnum(NodeEnv) NODE_ENV: NodeEnv = NodeEnv.Development;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT = 5000;

  @IsString() DB_HOST!: string;
  @Type(() => Number)
  @IsInt()
  DB_PORT = 3306;
  @IsString() DB_USERNAME!: string;
  @IsString() DB_PASSWORD!: string;
  @IsString() DB_COLLECTION!: string;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  DB_POOL_SIZE = 10;
  @Transform(toBool) @IsBoolean() DB_LOGGING = false;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  DB_CONNECT_TIMEOUT = 10000;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  DB_RETRY_ATTEMPTS = 3;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  DB_RETRY_DELAY = 1000;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  DB_MAX_QUERY_EXECUTION_TIME = 1000;

  @IsString() JWT_ACCESS_SECRET!: string;
  @IsString() JWT_REFRESH_SECRET!: string;
  @IsString()
  @Matches(/^\d+(ms|s|m|h|d)$/)
  JWT_ACCESS_TTL = '15m';
  @IsOptional() @IsString() JWT_ISSUER?: string;
  @IsOptional() @IsString() JWT_AUDIENCE?: string;

  @IsString() CORS_ORIGINS = '';
  @IsOptional() @IsString() TRUST_PROXY?: string;
  @Transform(toBool) @IsBoolean() SWAGGER_ENABLED = false;
  @IsIn(['memory', 'redis']) CACHE_DRIVER: 'memory' | 'redis' = 'memory';
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  CACHE_MAX_ENTRIES = 1000;
  @IsOptional() @IsString() REDIS_URL?: string;
  @IsString() UPLOAD_DIR = './uploads';
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  UPLOAD_MAX_FILE_SIZE_MB = 5;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  UPLOAD_MAX_FILE_COUNT = 10;
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1000)
  UPLOAD_QUOTA_MB = 100;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  UV_THREADPOOL_SIZE = 4;
  @Type(() => Number)
  @IsInt()
  @Min(14)
  @Max(20)
  PASSWORD_HASH_LOGIN = 17;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  PASSWORD_HASH_R = 8;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  PASSWORD_HASH_P = 1;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  AUDIT_RETENTION_DAYS = 180;
  @IsIn(['error', 'warn', 'info', 'debug']) LOG_LEVEL = 'info';
  @IsIn(['file', 'axiom', 'console']) LOG_PROVIDER = 'file';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  REGISTRATION_MAX_PENDING = 500;
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(90)
  REGISTRATION_PENDING_TTL_DAYS = 30;
  @IsIn(['off', 'turnstile'])
  REGISTRATION_CAPTCHA: 'off' | 'turnstile' = 'off';
  @IsOptional() @IsString() TURNSTILE_SECRET_KEY?: string;
}

export function validateEnv(
  raw: Record<string, unknown>,
): EnvironmentVariables {
  const env = plainToInstance(EnvironmentVariables, raw);
  const problems = validateSync(env).map(
    (e) => `${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`,
  );

  for (const key of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'] as const) {
    if (Buffer.byteLength(env[key] ?? '', 'utf8') < 32) {
      problems.push(
        `${key}: must be at least 32 bytes (generate: openssl rand -base64 32)`,
      );
    }
  }
  if (
    env.JWT_ACCESS_SECRET &&
    env.JWT_ACCESS_SECRET === env.JWT_REFRESH_SECRET
  ) {
    problems.push('JWT_REFRESH_SECRET: must differ from JWT_ACCESS_SECRET');
  }
  if (env.NODE_ENV === NodeEnv.Production) {
    const origins = env.CORS_ORIGINS.split(',')
      .map((o) => o.trim())
      .filter(Boolean);
    if (origins.length === 0 || origins.includes('*')) {
      problems.push(
        'CORS_ORIGINS: list explicit origins in production ("*" is not allowed)',
      );
    }
    if (env.TRUST_PROXY === 'true') {
      problems.push(
        'TRUST_PROXY: "true" trusts any client header; use "loopback" or a hop count',
      );
    }
    if (!env.JWT_ISSUER) {
      problems.push('JWT_ISSUER: required in production');
    }
    if (!env.JWT_AUDIENCE) {
      problems.push('JWT_AUDIENCE: required in production');
    }
  }
  if (env.CACHE_DRIVER === 'redis' && !env.REDIS_URL) {
    problems.push('REDIS_URL: required when CACHE_DRIVER=redis');
  }
  if (env.REGISTRATION_CAPTCHA === 'turnstile' && !env.TURNSTILE_SECRET_KEY) {
    problems.push(
      'TURNSTILE_SECRET_KEY: required when REGISTRATION_CAPTCHA=turnstile',
    );
  }

  if (problems.length > 0) {
    throw new Error(
      `Invalid environment configuration:\n - ${problems.join('\n - ')}`,
    );
  }
  return env;
}
