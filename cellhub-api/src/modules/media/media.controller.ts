import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MediaService } from './media.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Media Management')
@Controller('media')
@UseGuards(SessionAuthGuard)
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('presign')
  @ApiOperation({ summary: 'Generate secure pre-signed S3 upload URL' })
  async presign(
    @CurrentUser('id') userId: string,
    @Body('filename') filename: string,
    @Body('mimeType') mimeType: string,
    @Body('sizeBytes') sizeBytes: number,
    @Body('isPrivate') isPrivate?: boolean,
  ) {
    return await this.mediaService.generatePresignedUploadUrl(
      userId,
      filename,
      mimeType,
      sizeBytes,
      isPrivate,
    );
  }

  @Get(':mediaId')
  @ApiOperation({ summary: 'Get media asset metadata' })
  async getMedia(
    @Param('mediaId') mediaId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.mediaService.getMediaAsset(mediaId, userId);
  }
}
