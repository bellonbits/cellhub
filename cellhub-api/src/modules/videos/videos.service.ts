import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CryptoUtil } from '../../common/utilities/crypto.util';
import { VideosPolicy } from './videos.policy';
import { VideosProcessor } from './videos.processor';
import { ModerationEngineService } from '../moderation/moderation-engine.service';
import {
  InitiateUploadDto,
  CompleteUploadDto,
  UpdateVideoDto,
  CreateVideoCommentDto,
  ReportVideoDto,
  ShareVideoDto,
  RecordVideoViewDto,
} from './dto/videos.dto';
import {
  ContentVisibility,
  ModerationLifecycleStatus,
  ReactionType,
  VideoProcessingStatus,
} from '@prisma/client';

@Injectable()
export class VideosService {
  private readonly logger = new Logger(VideosService.name);
  private readonly s3Client: S3Client;
  private readonly bucket: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly videosPolicy: VideosPolicy,
    private readonly videosProcessor: VideosProcessor,
    private readonly moderationEngine: ModerationEngineService,
  ) {
    this.bucket = this.configService.get<string>('storage.bucket') || 'cellhub-media';
    this.s3Client = new S3Client({
      region: this.configService.get<string>('storage.region') || 'us-east-1',
      endpoint: this.configService.get<string>('storage.endpoint'),
      credentials: {
        accessKeyId: this.configService.get<string>('storage.accessKey') || 'minio',
        secretAccessKey: this.configService.get<string>('storage.secretKey') || 'minio123',
      },
      forcePathStyle: true,
    });
  }

  /**
   * 1. Initiate Video Upload: Validates boundary conditions and generates presigned PUT URL.
   */
  async initiateUpload(userId: string, dto: InitiateUploadDto) {
    this.videosPolicy.validateUploadRequest(dto.mimeType, dto.sizeBytes, dto.filename);

    if (dto.communityId) {
      const isMember = await this.prisma.communityMember.findUnique({
        where: { communityId_userId: { communityId: dto.communityId, userId } },
      });
      if (!isMember) {
        throw new ForbiddenException('You must be a member of this community to upload community videos.');
      }
    }

    if (dto.cellId) {
      const isMember = await this.prisma.cellMember.findUnique({
        where: { cellId_userId: { cellId: dto.cellId, userId } },
      });
      if (!isMember) {
        throw new ForbiddenException('You must be a member of this cell group to upload cell videos.');
      }
    }

    const ext = dto.filename.split('.').pop()?.toLowerCase() || 'mp4';
    const storageKey = `videos/quarantine/${Date.now()}-${CryptoUtil.generateRandomToken(16)}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: storageKey,
      ContentType: dto.mimeType,
    });

    const uploadUrl = await getSignedUrl(this.s3Client, command, {
      expiresIn: this.videosPolicy.limits.signedUrlExpirySeconds,
    });

    // Create video record in PENDING state
    const video = await this.prisma.video.create({
      data: {
        ownerId: userId,
        title: dto.title,
        description: dto.description,
        scriptureRef: dto.scriptureRef,
        category: dto.category || 'General',
        visibility: dto.visibility || ContentVisibility.PUBLIC,
        communityId: dto.communityId,
        cellId: dto.cellId,
        isDraft: dto.isDraft || false,
        processingStatus: VideoProcessingStatus.PENDING,
        moderationStatus: ModerationLifecycleStatus.MODERATION_PENDING,
      },
    });

    // Create quarantine asset record
    await this.prisma.videoAsset.create({
      data: {
        videoId: video.id,
        storageKey,
        originalFilename: dto.filename,
        mimeType: dto.mimeType,
        sizeBytes: dto.sizeBytes,
        isQuarantined: true,
      },
    });

    // Initialize processing job tracking
    await this.prisma.videoProcessingJob.create({
      data: {
        videoId: video.id,
        stage: 'VALIDATE',
        status: 'PENDING',
        progressPercent: 0,
      },
    });

    return {
      videoId: video.id,
      uploadUrl,
      storageKey,
      expiresInSeconds: this.videosPolicy.limits.signedUrlExpirySeconds,
    };
  }

  /**
   * 2. Complete Upload: Signals upload completion and triggers asynchronous processing.
   */
  async completeUpload(userId: string, videoId: string, dto: CompleteUploadDto) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, ownerId: userId, deletedAt: null },
      include: { assets: true },
    });

    if (!video) {
      throw new NotFoundException('Video upload session not found or permission denied.');
    }

    const quarantineAsset = video.assets.find((a) => a.isQuarantined) || video.assets[0];
    if (!quarantineAsset) {
      throw new BadRequestException('No video asset associated with this upload session.');
    }

    if (dto.checksumSha256) {
      await this.prisma.videoAsset.update({
        where: { id: quarantineAsset.id },
        data: { checksumSha256: dto.checksumSha256 },
      });
    }

    await this.prisma.video.update({
      where: { id: videoId },
      data: {
        durationSeconds: dto.durationSeconds || 0,
        width: dto.width,
        height: dto.height,
        thumbnailUrl: dto.thumbnailUrl,
        processingStatus: VideoProcessingStatus.PROCESSING,
      },
    });

    // Asynchronously dispatch pipeline
    this.videosProcessor
      .processVideo({
        videoId: video.id,
        storageKey: quarantineAsset.storageKey,
        mimeType: quarantineAsset.mimeType,
        sizeBytes: quarantineAsset.sizeBytes,
        durationSeconds: dto.durationSeconds,
        transcript: dto.transcript,
        thumbnailUrl: dto.thumbnailUrl,
      })
      .catch((err) => {
        this.logger.error(`Error in async video processing for video ${videoId}: ${err.message}`, err.stack);
      });

    return {
      videoId: video.id,
      message: 'Video upload completed and submitted to moderation and transcoding pipeline.',
      processingStatus: VideoProcessingStatus.PROCESSING,
    };
  }

  /**
   * 3. Video Discovery Feed: Curated, paginated list of approved Christian videos.
   */
  async getFeed(
    userId?: string,
    query: {
      type?: 'all' | 'following' | 'discover';
      category?: string;
      cursor?: string;
      limit?: number;
      communityId?: string;
      cellId?: string;
    } = {},
  ) {
    const limit = Math.min(query.limit || 12, 50);

    const where: any = {
      deletedAt: null,
      isDraft: false,
      moderationStatus: ModerationLifecycleStatus.APPROVED,
    };

    if (query.category && query.category !== 'All') {
      where.category = query.category;
    }

    if (query.communityId) {
      where.communityId = query.communityId;
      where.visibility = ContentVisibility.COMMUNITY;
    } else if (query.cellId) {
      where.cellId = query.cellId;
      where.visibility = ContentVisibility.CELL;
    } else if (query.type === 'following' && userId) {
      where.owner = {
        followers: {
          some: { followerId: userId },
        },
      };
    } else {
      where.visibility = ContentVisibility.PUBLIC;
    }

    const videos = await this.prisma.video.findMany({
      where,
      take: limit + 1,
      cursor: query.cursor ? { id: query.cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatarUrl: true,
              },
            },
          },
        },
        thumbnails: {
          where: { isDefault: true },
          take: 1,
        },
        reactions: userId ? { where: { userId } } : undefined,
        bookmarks: userId ? { where: { userId } } : undefined,
      },
    });

    let nextCursor: string | null = null;
    if (videos.length > limit) {
      const nextItem = videos.pop();
      nextCursor = nextItem?.id || null;
    }

    const items = videos.map((v) => ({
      id: v.id,
      title: v.title,
      description: v.description,
      scriptureRef: v.scriptureRef,
      category: v.category,
      durationSeconds: v.durationSeconds,
      thumbnailUrl: v.thumbnails[0]?.url || v.thumbnailUrl,
      viewsCount: v.viewsCount,
      likesCount: v.likesCount,
      commentsCount: v.commentsCount,
      sharesCount: v.sharesCount,
      visibility: v.visibility,
      createdAt: v.createdAt,
      owner: {
        id: v.owner.id,
        username: v.owner.username,
        displayName: v.owner.profile?.displayName || v.owner.username,
        avatarUrl: v.owner.profile?.avatarUrl,
      },
      isLiked: userId ? ((v.reactions as any[])?.length || 0) > 0 : false,
      isBookmarked: userId ? ((v.bookmarks as any[])?.length || 0) > 0 : false,
    }));

    return {
      items,
      nextCursor,
      hasMore: !!nextCursor,
    };
  }

  /**
   * 4. User's Own Uploaded Videos.
   */
  async getMyVideos(userId: string, query: { cursor?: string; limit?: number } = {}) {
    const limit = Math.min(query.limit || 12, 50);

    const videos = await this.prisma.video.findMany({
      where: {
        ownerId: userId,
        deletedAt: null,
      },
      take: limit + 1,
      cursor: query.cursor ? { id: query.cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        thumbnails: { where: { isDefault: true }, take: 1 },
        moderationResult: true,
        jobs: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });

    let nextCursor: string | null = null;
    if (videos.length > limit) {
      const nextItem = videos.pop();
      nextCursor = nextItem?.id || null;
    }

    const items = videos.map((v) => ({
      id: v.id,
      title: v.title,
      description: v.description,
      scriptureRef: v.scriptureRef,
      category: v.category,
      durationSeconds: v.durationSeconds,
      thumbnailUrl: v.thumbnails[0]?.url || v.thumbnailUrl,
      viewsCount: v.viewsCount,
      likesCount: v.likesCount,
      commentsCount: v.commentsCount,
      sharesCount: v.sharesCount,
      processingStatus: v.processingStatus,
      moderationStatus: v.moderationStatus,
      isDraft: v.isDraft,
      visibility: v.visibility,
      createdAt: v.createdAt,
      moderationResult: v.moderationResult,
      currentJob: v.jobs[0] || null,
    }));

    return { items, nextCursor, hasMore: !!nextCursor };
  }

  /**
   * 5. User's Saved (Bookmarked) Videos.
   */
  async getSavedVideos(userId: string, query: { cursor?: string; limit?: number } = {}) {
    const limit = Math.min(query.limit || 12, 50);

    const bookmarks = await this.prisma.videoBookmark.findMany({
      where: {
        userId,
        video: {
          deletedAt: null,
          moderationStatus: ModerationLifecycleStatus.APPROVED,
        },
      },
      take: limit + 1,
      cursor: query.cursor ? { id: query.cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        video: {
          include: {
            owner: {
              select: {
                id: true,
                username: true,
                profile: {
                  select: { displayName: true, avatarUrl: true },
                },
              },
            },
            thumbnails: { where: { isDefault: true }, take: 1 },
            reactions: { where: { userId } },
          },
        },
      },
    });

    let nextCursor: string | null = null;
    if (bookmarks.length > limit) {
      const nextItem = bookmarks.pop();
      nextCursor = nextItem?.id || null;
    }

    const items = bookmarks.map((b) => ({
      id: b.video.id,
      title: b.video.title,
      description: b.video.description,
      scriptureRef: b.video.scriptureRef,
      category: b.video.category,
      durationSeconds: b.video.durationSeconds,
      thumbnailUrl: b.video.thumbnails[0]?.url || b.video.thumbnailUrl,
      viewsCount: b.video.viewsCount,
      likesCount: b.video.likesCount,
      commentsCount: b.video.commentsCount,
      sharesCount: b.video.sharesCount,
      visibility: b.video.visibility,
      createdAt: b.video.createdAt,
      owner: {
        id: b.video.owner.id,
        username: b.video.owner.username,
        displayName: b.video.owner.profile?.displayName || b.video.owner.username,
        avatarUrl: b.video.owner.profile?.avatarUrl,
      },
      isLiked: (b.video.reactions?.length || 0) > 0,
      isBookmarked: true,
      savedAt: b.createdAt,
    }));

    return { items, nextCursor, hasMore: !!nextCursor };
  }

  /**
   * 6. Video Detail by ID: Access control check and enriched metadata.
   */
  async getVideoById(videoId: string, userId?: string, isModerator = false) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, deletedAt: null },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatarUrl: true,
                bio: true,
              },
            },
          },
        },
        renditions: true,
        thumbnails: true,
        captions: true,
        reactions: userId ? { where: { userId } } : undefined,
        bookmarks: userId ? { where: { userId } } : undefined,
        community: { select: { id: true, name: true, slug: true } },
        cell: { select: { id: true, name: true } },
      },
    });

    if (!video) {
      throw new NotFoundException('Video not found.');
    }

    const hasAccess = await this.videosPolicy.canAccessVideo(video, userId, isModerator);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have permission to view this video.');
    }

    return {
      id: video.id,
      title: video.title,
      description: video.description,
      scriptureRef: video.scriptureRef,
      category: video.category,
      durationSeconds: video.durationSeconds,
      thumbnailUrl: video.thumbnails.find((t) => t.isDefault)?.url || video.thumbnailUrl,
      viewsCount: video.viewsCount,
      likesCount: video.likesCount,
      commentsCount: video.commentsCount,
      sharesCount: video.sharesCount,
      visibility: video.visibility,
      processingStatus: video.processingStatus,
      moderationStatus: video.moderationStatus,
      createdAt: video.createdAt,
      owner: {
        id: video.owner.id,
        username: video.owner.username,
        displayName: video.owner.profile?.displayName || video.owner.username,
        avatarUrl: video.owner.profile?.avatarUrl,
        bio: video.owner.profile?.bio,
      },
      community: video.community,
      cell: video.cell,
      isLiked: userId ? ((video.reactions as any[])?.length || 0) > 0 : false,
      isBookmarked: userId ? ((video.bookmarks as any[])?.length || 0) > 0 : false,
      captions: video.captions.map((c) => ({
        id: c.id,
        language: c.language,
        label: c.label,
        vttContent: c.vttContent,
      })),
      renditions: video.renditions.map((r) => ({
        id: r.id,
        resolution: r.resolution,
        format: r.format,
      })),
    };
  }

  /**
   * 7. Signed Playback URL: Secure, short-lived media stream delivery.
   */
  async getPlaybackInfo(videoId: string, userId?: string, isModerator = false) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, deletedAt: null },
      include: {
        renditions: true,
        assets: true,
        captions: true,
        thumbnails: true,
      },
    });

    if (!video) {
      throw new NotFoundException('Video not found.');
    }

    const hasAccess = await this.videosPolicy.canAccessVideo(video, userId, isModerator);
    if (!hasAccess) {
      throw new ForbiddenException('Playback authorization denied.');
    }

    // Select best available rendition
    const preferredOrder = ['720p', '1080p', '480p', '360p', 'hls'];
    let selectedRendition = video.renditions.find((r) => r.resolution === '720p') || video.renditions[0];

    for (const res of preferredOrder) {
      const match = video.renditions.find((r) => r.resolution === res);
      if (match) {
        selectedRendition = match;
        break;
      }
    }

    let storageKeyToStream = selectedRendition?.storageKey;

    if (!storageKeyToStream && (video.ownerId === userId || isModerator)) {
      storageKeyToStream = video.assets[0]?.storageKey;
    }

    if (!storageKeyToStream) {
      throw new BadRequestException('Video stream is still being processed. Please try again shortly.');
    }

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: storageKeyToStream,
    });

    const playbackUrl = await getSignedUrl(this.s3Client, command, {
      expiresIn: this.videosPolicy.limits.signedUrlExpirySeconds,
    });

    return {
      videoId: video.id,
      playbackUrl,
      resolution: selectedRendition?.resolution || 'original',
      format: selectedRendition?.format || 'mp4',
      durationSeconds: video.durationSeconds,
      captions: video.captions.map((c) => ({
        language: c.language,
        label: c.label,
        vttContent: c.vttContent,
      })),
      thumbnails: video.thumbnails.map((t) => ({
        url: t.url,
        isDefault: t.isDefault,
        timeOffsetSeconds: t.timeOffsetSeconds,
      })),
      expiresInSeconds: this.videosPolicy.limits.signedUrlExpirySeconds,
    };
  }

  /**
   * 8. Deduplicated View Counting (12-hour window prevention of fake engagement).
   */
  async recordView(videoId: string, dto: RecordVideoViewDto, userId?: string, ipAddress?: string) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, deletedAt: null },
    });

    if (!video) {
      throw new NotFoundException('Video not found.');
    }

    const deduplicationCutoff = new Date(
      Date.now() - this.videosPolicy.limits.viewDeduplicationWindowHours * 60 * 60 * 1000,
    );

    let existingView: any = null;
    if (userId) {
      existingView = await this.prisma.videoView.findFirst({
        where: {
          videoId,
          userId,
          createdAt: { gte: deduplicationCutoff },
        },
      });
    } else if (ipAddress) {
      existingView = await this.prisma.videoView.findFirst({
        where: {
          videoId,
          ipAddress,
          createdAt: { gte: deduplicationCutoff },
        },
      });
    }

    await this.prisma.videoView.create({
      data: {
        videoId,
        userId: userId || null,
        ipAddress: ipAddress || null,
        watchDurationSeconds: dto.watchDurationSeconds,
        completed: dto.completed || false,
      },
    });

    if (!existingView) {
      const updated = await this.prisma.video.update({
        where: { id: videoId },
        data: { viewsCount: { increment: 1 } },
        select: { viewsCount: true },
      });
      return { counted: true, viewsCount: updated.viewsCount };
    }

    return { counted: false, viewsCount: video.viewsCount };
  }

  /**
   * 9. Add or Toggle Reaction (Likes / Encouragements).
   */
  async addReaction(userId: string, videoId: string, type: ReactionType = ReactionType.LIKE) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, deletedAt: null },
    });
    if (!video) throw new NotFoundException('Video not found.');

    const existing = await this.prisma.videoReaction.findUnique({
      where: { videoId_userId: { videoId, userId } },
    });

    if (existing) {
      if (existing.type === type) {
        await this.prisma.videoReaction.delete({
          where: { id: existing.id },
        });
        const updated = await this.prisma.video.update({
          where: { id: videoId },
          data: { likesCount: { decrement: 1 } },
          select: { likesCount: true },
        });
        return { isLiked: false, likesCount: Math.max(0, updated.likesCount) };
      } else {
        await this.prisma.videoReaction.update({
          where: { id: existing.id },
          data: { type },
        });
        return { isLiked: true, likesCount: video.likesCount, type };
      }
    }

    await this.prisma.videoReaction.create({
      data: { videoId, userId, type },
    });

    const updated = await this.prisma.video.update({
      where: { id: videoId },
      data: { likesCount: { increment: 1 } },
      select: { likesCount: true },
    });

    return { isLiked: true, likesCount: updated.likesCount, type };
  }

  /**
   * 10. Comments: List & Add with Christian Content Moderation.
   */
  async getComments(videoId: string, query: { cursor?: string; limit?: number } = {}) {
    const limit = Math.min(query.limit || 20, 50);

    const comments = await this.prisma.videoComment.findMany({
      where: { videoId, parentId: null },
      take: limit + 1,
      cursor: query.cursor ? { id: query.cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: { displayName: true, avatarUrl: true },
            },
          },
        },
        replies: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                profile: {
                  select: { displayName: true, avatarUrl: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    let nextCursor: string | null = null;
    if (comments.length > limit) {
      const nextItem = comments.pop();
      nextCursor = nextItem?.id || null;
    }

    const items = comments.map((c) => ({
      id: c.id,
      content: c.content,
      createdAt: c.createdAt,
      author: {
        id: c.author.id,
        username: c.author.username,
        displayName: c.author.profile?.displayName || c.author.username,
        avatarUrl: c.author.profile?.avatarUrl,
      },
      replies: c.replies.map((r) => ({
        id: r.id,
        content: r.content,
        createdAt: r.createdAt,
        author: {
          id: r.author.id,
          username: r.author.username,
          displayName: r.author.profile?.displayName || r.author.username,
          avatarUrl: r.author.profile?.avatarUrl,
        },
      })),
    }));

    return { items, nextCursor, hasMore: !!nextCursor };
  }

  async addComment(userId: string, videoId: string, dto: CreateVideoCommentDto) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, deletedAt: null },
    });
    if (!video) throw new NotFoundException('Video not found.');

    const modResult = await this.moderationEngine.evaluateContent({
      entityType: 'COMMENT',
      entityId: `temp-${Date.now()}`,
      content: dto.content,
      authorId: userId,
    });

    if (modResult.decision === 'REJECTED') {
      throw new BadRequestException(
        `Comment rejected by Christian community guidelines: ${modResult.reasons.join(', ')}`,
      );
    }

    const comment = await this.prisma.videoComment.create({
      data: {
        videoId,
        authorId: userId,
        content: dto.content,
        parentId: dto.parentId || null,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: { displayName: true, avatarUrl: true },
            },
          },
        },
      },
    });

    await this.prisma.video.update({
      where: { id: videoId },
      data: { commentsCount: { increment: 1 } },
    });

    return {
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      author: {
        id: comment.author.id,
        username: comment.author.username,
        displayName: comment.author.profile?.displayName || comment.author.username,
        avatarUrl: comment.author.profile?.avatarUrl,
      },
    };
  }

  /**
   * 11. Toggle Bookmark (Save Video).
   */
  async toggleBookmark(userId: string, videoId: string) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, deletedAt: null },
    });
    if (!video) throw new NotFoundException('Video not found.');

    const existing = await this.prisma.videoBookmark.findUnique({
      where: { videoId_userId: { videoId, userId } },
    });

    if (existing) {
      await this.prisma.videoBookmark.delete({ where: { id: existing.id } });
      return { isBookmarked: false };
    }

    await this.prisma.videoBookmark.create({
      data: { videoId, userId },
    });

    return { isBookmarked: true };
  }

  /**
   * 12. Share Video.
   */
  async shareVideo(userId: string, videoId: string, dto: ShareVideoDto) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, deletedAt: null },
    });
    if (!video) throw new NotFoundException('Video not found.');

    const share = await this.prisma.videoShare.create({
      data: {
        videoId,
        userId,
        targetType: dto.targetType,
        targetId: dto.targetId || null,
      },
    });

    await this.prisma.video.update({
      where: { id: videoId },
      data: { sharesCount: { increment: 1 } },
    });

    return share;
  }

  /**
   * 13. Report Video for Christian Content Moderation Review.
   */
  async reportVideo(userId: string, videoId: string, dto: ReportVideoDto) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, deletedAt: null },
    });
    if (!video) throw new NotFoundException('Video not found.');

    const report = await this.prisma.videoReport.create({
      data: {
        videoId,
        reporterId: userId,
        reason: dto.reason,
        details: dto.details,
      },
    });

    const reportCount = await this.prisma.videoReport.count({
      where: { videoId, status: 'PENDING' },
    });

    if (reportCount >= 3) {
      await this.prisma.video.update({
        where: { id: videoId },
        data: { moderationStatus: ModerationLifecycleStatus.NEEDS_REVIEW },
      });
      this.logger.warn(`Video ${videoId} flagged for human review after ${reportCount} reports.`);
    }

    return {
      message: 'Thank you for helping keep CELLHUB safe and spiritually uplifting. Report submitted.',
      reportId: report.id,
    };
  }

  /**
   * 14. Update Video Metadata (Owner only).
   */
  async updateVideo(userId: string, videoId: string, dto: UpdateVideoDto) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, ownerId: userId, deletedAt: null },
    });
    if (!video) throw new NotFoundException('Video not found or permission denied.');

    return this.prisma.video.update({
      where: { id: videoId },
      data: {
        title: dto.title ?? video.title,
        description: dto.description ?? video.description,
        category: dto.category ?? video.category,
        scriptureRef: dto.scriptureRef ?? video.scriptureRef,
        visibility: dto.visibility ?? video.visibility,
        thumbnailUrl: dto.thumbnailUrl ?? video.thumbnailUrl,
      },
    });
  }

  /**
   * 15. Delete Video (Owner or Moderator).
   */
  async deleteVideo(userId: string, videoId: string, isModerator = false) {
    const video = await this.prisma.video.findFirst({
      where: { id: videoId, deletedAt: null },
    });
    if (!video) throw new NotFoundException('Video not found.');

    if (video.ownerId !== userId && !isModerator) {
      throw new ForbiddenException('You do not have permission to delete this video.');
    }

    await this.prisma.video.update({
      where: { id: videoId },
      data: { deletedAt: new Date() },
    });

    return { message: 'Video deleted successfully.' };
  }
}
