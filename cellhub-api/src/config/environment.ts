import { IsEnum, IsNumber, IsOptional, IsString, MinLength } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

export enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  @IsOptional()
  PORT: number = 3000;

  @IsString()
  DATABASE_URL: string;

  @IsString()
  REDIS_URL: string;

  @IsString()
  @MinLength(32)
  SESSION_SECRET: string;

  @IsString()
  @MinLength(32)
  CSRF_SECRET: string;

  @IsString()
  @MinLength(32)
  MFA_ENCRYPTION_KEY: string;

  @IsString()
  @IsOptional()
  FRONTEND_URL: string = 'http://localhost:5173';

  @IsNumber()
  @IsOptional()
  SESSION_IDLE_TIMEOUT_MINUTES: number = 30;

  @IsNumber()
  @IsOptional()
  SESSION_ABSOLUTE_LIFETIME_DAYS: number = 7;

  @IsString()
  @IsOptional()
  S3_ENDPOINT: string = 'http://localhost:9000';

  @IsString()
  @IsOptional()
  S3_BUCKET: string = 'cellhub-media';

  @IsString()
  @IsOptional()
  S3_ACCESS_KEY: string = 'cellhub-access';

  @IsString()
  @IsOptional()
  S3_SECRET_KEY: string = 'cellhub-secret';

  @IsString()
  @IsOptional()
  S3_REGION: string = 'us-east-1';
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(`Config validation error: ${errors.toString()}`);
  }
  return validatedConfig;
}
