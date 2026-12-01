import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray, IsInt, Min, Max } from 'class-validator';
import { ModerationDecision, ModerationActionType, ReportStatus, UserRestrictionType } from '@prisma/client';

export class ScanContentDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  contentType?: string; // 'POST' | 'COMMENT' | 'PRAYER' | 'BIO' | 'MESSAGE'

  @IsArray()
  @IsOptional()
  mediaUrls?: string[];

  @IsArray()
  @IsOptional()
  links?: string[];

  @IsString()
  @IsOptional()
  authorId?: string;
}

export class CreateReportDto {
  @IsString()
  @IsNotEmpty()
  entityType: string;

  @IsString()
  @IsNotEmpty()
  entityId: string;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsOptional()
  details?: string;

  @IsString()
  @IsOptional()
  targetUserId?: string;
}

export class CreateAppealDto {
  @IsString()
  @IsNotEmpty()
  entityType: string;

  @IsString()
  @IsNotEmpty()
  entityId: string;

  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class ApplyModerationActionDto {
  @IsString()
  @IsNotEmpty()
  targetUserId: string;

  @IsEnum(ModerationActionType)
  actionType: ModerationActionType;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsOptional()
  expiresAt?: string;

  @IsOptional()
  contentIdToDelete?: {
    type: 'POST' | 'COMMENT' | 'PRAYER_REQUEST';
    id: string;
  };
}

export class ReviewContentDto {
  @IsEnum(ModerationDecision)
  decision: ModerationDecision;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsArray()
  @IsOptional()
  categories?: string[];
}

export class UpdateUsernameDto {
  @IsString()
  @IsNotEmpty()
  newUsername: string;
}
