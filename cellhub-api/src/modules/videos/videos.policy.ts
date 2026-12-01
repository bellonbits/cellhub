import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ContentVisibility, ModerationLifecycleStatus } from '@prisma/client';

export interface VideoLimitsConfig {
  maxDurationSeconds: number;
  maxSizeBytes: number;
  allowedMimeTypes: string[];
  allowedExtensions: string[];
  signedUrlExpirySeconds: number;
  viewDeduplicationWindowHours: number;
}

@Injectable()
export class VideosPolicy {
  constructor(private readonly prisma: PrismaService) {}

  readonly limits: VideoLimitsConfig = {
    maxDurationSeconds: 300, // 5 minutes
    maxSizeBytes: 250 * 1024 * 1024, // 250 MB
    allowedMimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
    allowedExtensions: ['mp4', 'webm', 'mov'],
    signedUrlExpirySeconds: 3600, // 1 hour
    viewDeduplicationWindowHours: 12, // 12-hour deduplication
  };

  /**
   * Validates if a user has playback access to a specific video.
   */
  async canAccessVideo(video: {
    id: string;
    ownerId: string;
    visibility: ContentVisibility;
    moderationStatus: ModerationLifecycleStatus;
    communityId?: string | null;
    cellId?: string | null;
  }, userId?: string, isModerator = false): Promise<boolean> {
    // Owner and moderator can always access
    if (userId && (video.ownerId === userId || isModerator)) {
      return true;
    }

    // Unapproved content is not visible to general viewers
    if (video.moderationStatus !== ModerationLifecycleStatus.APPROVED) {
      return false;
    }

    // Private videos only accessible by owner
    if (video.visibility === ContentVisibility.PRIVATE) {
      return false;
    }

    // Community-restricted video check
    if (video.visibility === ContentVisibility.COMMUNITY && video.communityId) {
      if (!userId) return false;
      const isMember = await this.prisma.communityMember.findUnique({
        where: {
          communityId_userId: { communityId: video.communityId, userId },
        },
      });
      return !!isMember;
    }

    // Cell-restricted video check
    if (video.visibility === ContentVisibility.CELL && video.cellId) {
      if (!userId) return false;
      const isMember = await this.prisma.cellMember.findUnique({
        where: {
          cellId_userId: { cellId: video.cellId, userId },
        },
      });
      return !!isMember;
    }

    // Public videos are accessible
    return video.visibility === ContentVisibility.PUBLIC;
  }

  /**
   * Enforces upload format & boundary limits.
   */
  validateUploadRequest(mimeType: string, sizeBytes: number, filename: string) {
    if (!this.limits.allowedMimeTypes.includes(mimeType.toLowerCase())) {
      throw new ForbiddenException(
        `Unsupported video format (${mimeType}). Permitted formats: MP4, MOV, WebM.`,
      );
    }

    const ext = filename.split('.').pop()?.toLowerCase() || '';
    if (!this.limits.allowedExtensions.includes(ext)) {
      throw new ForbiddenException(
        `Unsupported video file extension (.${ext}). Permitted extensions: .mp4, .mov, .webm.`,
      );
    }

    if (sizeBytes > this.limits.maxSizeBytes) {
      throw new ForbiddenException(
        `Source video exceeds the maximum allowable upload limit of 250 MB (Received: ${(sizeBytes / (1024 * 1024)).toFixed(1)} MB).`,
      );
    }
  }
}
