import { ForbiddenException, BadRequestException } from '@nestjs/common';
import { VideosPolicy } from '../../src/modules/videos/videos.policy';
import { VideosService } from '../../src/modules/videos/videos.service';
import { ContentVisibility, ModerationLifecycleStatus, ReactionType } from '@prisma/client';

describe('Video Security, Moderation & Access Control', () => {
  let videosPolicy: VideosPolicy;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      communityMember: {
        findUnique: jest.fn(),
      },
      cellMember: {
        findUnique: jest.fn(),
      },
      video: {
        findFirst: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
      },
      videoAsset: {
        create: jest.fn(),
      },
      videoProcessingJob: {
        create: jest.fn(),
      },
      videoView: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
      videoReaction: {
        findUnique: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
      },
      videoComment: {
        create: jest.fn(),
      },
    };
    videosPolicy = new VideosPolicy(mockPrisma);
  });

  describe('Upload Boundary & Validation', () => {
    it('should reject video uploads exceeding 250 MB', () => {
      const oversizedBytes = 260 * 1024 * 1024; // 260 MB
      expect(() => {
        videosPolicy.validateUploadRequest('video/mp4', oversizedBytes, 'testimony.mp4');
      }).toThrow(ForbiddenException);
    });

    it('should reject disallowed file extensions (e.g. .exe, .sh, .avi)', () => {
      expect(() => {
        videosPolicy.validateUploadRequest('video/mp4', 50 * 1024 * 1024, 'virus.exe');
      }).toThrow(ForbiddenException);
    });

    it('should reject invalid or unsupported MIME types', () => {
      expect(() => {
        videosPolicy.validateUploadRequest('application/x-executable', 10 * 1024 * 1024, 'test.mp4');
      }).toThrow(ForbiddenException);
    });

    it('should accept valid MP4, MOV, and WebM videos within 250 MB', () => {
      expect(() => {
        videosPolicy.validateUploadRequest('video/mp4', 50 * 1024 * 1024, 'worship.mp4');
      }).not.toThrow();

      expect(() => {
        videosPolicy.validateUploadRequest('video/webm', 100 * 1024 * 1024, 'sermon.webm');
      }).not.toThrow();

      expect(() => {
        videosPolicy.validateUploadRequest('video/quicktime', 80 * 1024 * 1024, 'devotional.mov');
      }).not.toThrow();
    });
  });

  describe('Video Playback & Visibility Access Control', () => {
    it('should deny playback to unapproved / quarantined videos for general users', async () => {
      const video = {
        id: 'vid-1',
        ownerId: 'creator-1',
        visibility: ContentVisibility.PUBLIC,
        moderationStatus: ModerationLifecycleStatus.MODERATION_PENDING,
      };

      const canAccess = await videosPolicy.canAccessVideo(video, 'viewer-2', false);
      expect(canAccess).toBe(false);
    });

    it('should allow the owner or moderator to access unapproved videos for review/preview', async () => {
      const video = {
        id: 'vid-1',
        ownerId: 'creator-1',
        visibility: ContentVisibility.PUBLIC,
        moderationStatus: ModerationLifecycleStatus.MODERATION_PENDING,
      };

      const ownerAccess = await videosPolicy.canAccessVideo(video, 'creator-1', false);
      const modAccess = await videosPolicy.canAccessVideo(video, 'mod-1', true);

      expect(ownerAccess).toBe(true);
      expect(modAccess).toBe(true);
    });

    it('should deny access to private videos if viewer is not the owner', async () => {
      const video = {
        id: 'vid-private',
        ownerId: 'creator-1',
        visibility: ContentVisibility.PRIVATE,
        moderationStatus: ModerationLifecycleStatus.APPROVED,
      };

      const canAccess = await videosPolicy.canAccessVideo(video, 'viewer-2', false);
      expect(canAccess).toBe(false);
    });

    it('should enforce community membership for community-restricted videos', async () => {
      const video = {
        id: 'vid-comm',
        ownerId: 'creator-1',
        visibility: ContentVisibility.COMMUNITY,
        moderationStatus: ModerationLifecycleStatus.APPROVED,
        communityId: 'comm-youth',
      };

      // Non-member
      mockPrisma.communityMember.findUnique.mockResolvedValueOnce(null);
      const nonMemberAccess = await videosPolicy.canAccessVideo(video, 'user-external', false);
      expect(nonMemberAccess).toBe(false);

      // Member
      mockPrisma.communityMember.findUnique.mockResolvedValueOnce({
        communityId: 'comm-youth',
        userId: 'user-member',
      });
      const memberAccess = await videosPolicy.canAccessVideo(video, 'user-member', false);
      expect(memberAccess).toBe(true);
    });
  });

  describe('View Deduplication Enforcement', () => {
    it('should deduplicate views within a 12-hour window and not increment view count', async () => {
      const mockConfig: any = {
        get: jest.fn().mockReturnValue('test-bucket'),
      };
      const mockProcessor: any = {};
      const mockModeration: any = {};

      const videosService = new VideosService(
        mockPrisma,
        mockConfig,
        videosPolicy,
        mockProcessor,
        mockModeration,
      );

      mockPrisma.video.findFirst.mockResolvedValue({
        id: 'vid-100',
        viewsCount: 42,
        deletedAt: null,
      });

      // Existing view found within window
      mockPrisma.videoView.findFirst.mockResolvedValue({
        id: 'existing-view',
        createdAt: new Date(),
      });

      const result = await videosService.recordView('vid-100', {}, 'user-repeat', '127.0.0.1');

      expect(result.counted).toBe(false);
      expect(result.viewsCount).toBe(42);
      expect(mockPrisma.video.update).not.toHaveBeenCalled();
    });

    it('should increment view count for a fresh viewer', async () => {
      const mockConfig: any = {
        get: jest.fn().mockReturnValue('test-bucket'),
      };
      const mockProcessor: any = {};
      const mockModeration: any = {};

      const videosService = new VideosService(
        mockPrisma,
        mockConfig,
        videosPolicy,
        mockProcessor,
        mockModeration,
      );

      mockPrisma.video.findFirst.mockResolvedValue({
        id: 'vid-100',
        viewsCount: 10,
        deletedAt: null,
      });

      // No recent view found
      mockPrisma.videoView.findFirst.mockResolvedValue(null);
      mockPrisma.video.update.mockResolvedValue({ viewsCount: 11 });

      const result = await videosService.recordView('vid-100', {}, 'user-new', '192.168.1.1');

      expect(result.counted).toBe(true);
      expect(result.viewsCount).toBe(11);
      expect(mockPrisma.video.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'vid-100' },
          data: { viewsCount: { increment: 1 } },
        }),
      );
    });
  });
});
