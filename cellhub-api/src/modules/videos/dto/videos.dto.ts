import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber, Min, Max, IsBoolean } from 'class-validator';
import { ContentVisibility, ReactionType } from '@prisma/client';

export class InitiateUploadDto {
  @IsString()
  @IsNotEmpty()
  filename: string;

  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @IsNumber()
  @Min(1)
  @Max(250 * 1024 * 1024) // 250MB maximum
  sizeBytes: number;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  scriptureRef?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsEnum(ContentVisibility)
  @IsOptional()
  visibility?: ContentVisibility;

  @IsString()
  @IsOptional()
  communityId?: string;

  @IsString()
  @IsOptional()
  cellId?: string;

  @IsBoolean()
  @IsOptional()
  isDraft?: boolean;
}

export class CompleteUploadDto {
  @IsString()
  @IsOptional()
  checksumSha256?: string;

  @IsNumber()
  @IsOptional()
  durationSeconds?: number;

  @IsNumber()
  @IsOptional()
  width?: number;

  @IsNumber()
  @IsOptional()
  height?: number;

  @IsString()
  @IsOptional()
  transcript?: string;

  @IsString()
  @IsOptional()
  thumbnailUrl?: string;
}

export class CreateVideoDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  scriptureRef?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsEnum(ContentVisibility)
  @IsOptional()
  visibility?: ContentVisibility;

  @IsString()
  @IsOptional()
  communityId?: string;

  @IsString()
  @IsOptional()
  cellId?: string;

  @IsString()
  @IsNotEmpty()
  storageKey: string;

  @IsString()
  @IsOptional()
  thumbnailUrl?: string;

  @IsNumber()
  @IsOptional()
  durationSeconds?: number;
}

export class UpdateVideoDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  scriptureRef?: string;

  @IsEnum(ContentVisibility)
  @IsOptional()
  visibility?: ContentVisibility;

  @IsString()
  @IsOptional()
  thumbnailUrl?: string;
}

export class CreateVideoCommentDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  parentId?: string;
}

export class AddReactionDto {
  @IsEnum(ReactionType)
  @IsOptional()
  type?: ReactionType;
}

export class RecordVideoViewDto {
  @IsNumber()
  @IsOptional()
  watchDurationSeconds?: number;

  @IsBoolean()
  @IsOptional()
  completed?: boolean;
}

export class ReportVideoDto {
  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsOptional()
  details?: string;
}

export class ShareVideoDto {
  @IsString()
  @IsNotEmpty()
  targetType: 'COMMUNITY' | 'CELL' | 'DIRECT';

  @IsString()
  @IsOptional()
  targetId?: string;
}
