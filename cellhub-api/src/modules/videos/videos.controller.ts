import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  Ip,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { VideosService } from './videos.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  InitiateUploadDto,
  CompleteUploadDto,
  UpdateVideoDto,
  CreateVideoCommentDto,
  AddReactionDto,
  RecordVideoViewDto,
  ReportVideoDto,
  ShareVideoDto,
} from './dto/videos.dto';
import { ReactionType } from '@prisma/client';

@ApiTags('Videos')
@Controller('videos')
@UseGuards(SessionAuthGuard)
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Post('upload/initiate')
  @ApiOperation({ summary: 'Initiate video upload session & generate presigned S3 upload URL' })
  async initiateUpload(
    @CurrentUser('id') userId: string,
    @Body() dto: InitiateUploadDto,
  ) {
    return this.videosService.initiateUpload(userId, dto);
  }

  @Post('upload/:videoId/complete')
  @ApiOperation({ summary: 'Signal completion of raw video upload and start async ingestion pipeline' })
  async completeUpload(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
    @Body() dto: CompleteUploadDto,
  ) {
    return this.videosService.completeUpload(userId, videoId, dto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get curated Christian video feed (discover, following, community, cell)' })
  async getFeed(
    @CurrentUser('id') userId?: string,
    @Query('type') type?: 'all' | 'following' | 'discover',
    @Query('category') category?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
    @Query('communityId') communityId?: string,
    @Query('cellId') cellId?: string,
  ) {
    return this.videosService.getFeed(userId, {
      type,
      category,
      cursor,
      limit: limit ? parseInt(limit, 10) : 12,
      communityId,
      cellId,
    });
  }

  @Get('me')
  @ApiOperation({ summary: 'Get videos uploaded by the authenticated user' })
  async getMyVideos(
    @CurrentUser('id') userId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    return this.videosService.getMyVideos(userId, {
      cursor,
      limit: limit ? parseInt(limit, 10) : 12,
    });
  }

  @Get('saved')
  @ApiOperation({ summary: 'Get saved (bookmarked) videos of current user' })
  async getSavedVideos(
    @CurrentUser('id') userId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    return this.videosService.getSavedVideos(userId, {
      cursor,
      limit: limit ? parseInt(limit, 10) : 12,
    });
  }

  @Public()
  @Get(':videoId')
  @ApiOperation({ summary: 'Get video detail and metadata' })
  async getVideoById(
    @Param('videoId') videoId: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.videosService.getVideoById(videoId, userId);
  }

  @Public()
  @Get(':videoId/playback')
  @ApiOperation({ summary: 'Get secure signed playback URL for streaming video' })
  async getPlaybackInfo(
    @Param('videoId') videoId: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.videosService.getPlaybackInfo(videoId, userId);
  }

  @Patch(':videoId')
  @ApiOperation({ summary: 'Update video metadata' })
  async updateVideo(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
    @Body() dto: UpdateVideoDto,
  ) {
    return this.videosService.updateVideo(userId, videoId, dto);
  }

  @Delete(':videoId')
  @ApiOperation({ summary: 'Soft delete a video' })
  async deleteVideo(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
  ) {
    return this.videosService.deleteVideo(userId, videoId);
  }

  @Post(':videoId/reactions')
  @ApiOperation({ summary: 'Like or react to a video' })
  async addReaction(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
    @Body() dto: AddReactionDto,
  ) {
    return this.videosService.addReaction(userId, videoId, dto.type || ReactionType.LIKE);
  }

  @Delete(':videoId/reactions')
  @ApiOperation({ summary: 'Remove reaction from a video' })
  async removeReaction(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
  ) {
    return this.videosService.addReaction(userId, videoId, ReactionType.LIKE);
  }

  @Public()
  @Get(':videoId/comments')
  @ApiOperation({ summary: 'List threaded comments for a video' })
  async getComments(
    @Param('videoId') videoId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    return this.videosService.getComments(videoId, {
      cursor,
      limit: limit ? parseInt(limit, 10) : 20,
    });
  }

  @Post(':videoId/comments')
  @ApiOperation({ summary: 'Post a comment on a video (subject to Christian moderation)' })
  async addComment(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
    @Body() dto: CreateVideoCommentDto,
  ) {
    return this.videosService.addComment(userId, videoId, dto);
  }

  @Post(':videoId/bookmark')
  @ApiOperation({ summary: 'Bookmark or unbookmark a video' })
  async toggleBookmark(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
  ) {
    return this.videosService.toggleBookmark(userId, videoId);
  }

  @Delete(':videoId/bookmark')
  @ApiOperation({ summary: 'Remove bookmark from a video' })
  async removeBookmark(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
  ) {
    return this.videosService.toggleBookmark(userId, videoId);
  }

  @Post(':videoId/share')
  @ApiOperation({ summary: 'Share video to a community, cell, or direct fellowship' })
  async shareVideo(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
    @Body() dto: ShareVideoDto,
  ) {
    return this.videosService.shareVideo(userId, videoId, dto);
  }

  @Post(':videoId/report')
  @ApiOperation({ summary: 'Report inappropriate video for Christian moderation review' })
  async reportVideo(
    @CurrentUser('id') userId: string,
    @Param('videoId') videoId: string,
    @Body() dto: ReportVideoDto,
  ) {
    return this.videosService.reportVideo(userId, videoId, dto);
  }

  @Public()
  @Post(':videoId/view')
  @ApiOperation({ summary: 'Record video view with 12-hour deduplication' })
  async recordView(
    @Param('videoId') videoId: string,
    @Body() dto: RecordVideoViewDto,
    @CurrentUser('id') userId?: string,
    @Ip() ipAddress?: string,
  ) {
    return this.videosService.recordView(videoId, dto, userId, ipAddress);
  }
}
