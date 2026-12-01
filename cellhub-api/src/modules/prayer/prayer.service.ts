import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ContentVisibility, PrayerStatus, PartnerStatus, ModerationDecision, ModerationLifecycleStatus } from '@prisma/client';
import { ModerationEngineService } from '../moderation/moderation-engine.service';

export interface CreatePrayerRequestDto {
  title: string;
  content: string;
  scripture?: string;
  category?: string;
  isAnonymous?: boolean;
  visibility?: ContentVisibility;
  communityId?: string;
  cellId?: string;
}

export interface AnsweredTestimonyDto {
  title: string;
  story: string;
  scripture?: string;
}

@Injectable()
export class PrayerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly moderationEngine: ModerationEngineService,
  ) {}

  /**
   * Helper to sanitize prayer requests: If isAnonymous is true, strip author identity from public responses.
   */
  private sanitizePrayerRequest(req: any, currentUserId?: string) {
    if (req.isAnonymous && req.authorId !== currentUserId) {
      return {
        ...req,
        author: {
          id: 'anonymous',
          username: 'anonymous_believer',
          profile: {
            displayName: 'Fellow Believer in Christ',
            avatarUrl: null,
            church: null,
            cellRole: null,
          },
        },
      };
    }
    return req;
  }

  async createRequest(authorId: string, dto: CreatePrayerRequestDto) {
    if (!dto.title || !dto.content) {
      throw new BadRequestException('Prayer title and content are required.');
    }

    const fullText = `${dto.title}\n${dto.content}`;
    const modResult = await this.moderationEngine.evaluateContent({
      entityType: 'PRAYER_REQUEST',
      content: fullText,
      authorId,
    });

    if (modResult.decision === ModerationDecision.REJECTED) {
      throw new BadRequestException(
        `Prayer request rejected: Content violates Christian community standards (${modResult.reasons.join('; ')}).`,
      );
    }

    const prayer = await this.prisma.prayerRequest.create({
      data: {
        authorId,
        title: dto.title.trim(),
        content: dto.content.trim(),
        scripture: dto.scripture,
        category: dto.category || 'General',
        isAnonymous: !!dto.isAnonymous,
        visibility: dto.visibility || ContentVisibility.PUBLIC,
        moderationStatus: modResult.lifecycleStatus,
        communityId: dto.communityId,
        cellId: dto.cellId,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: { displayName: true, avatarUrl: true, church: true },
            },
          },
        },
      },
    });

    return this.sanitizePrayerRequest(prayer, authorId);
  }

  async getRequests(currentUserId?: string, category?: string, status: PrayerStatus = PrayerStatus.ACTIVE) {
    const requests = await this.prisma.prayerRequest.findMany({
      where: {
        status,
        visibility: ContentVisibility.PUBLIC,
        moderationStatus: ModerationLifecycleStatus.APPROVED,
        ...(category ? { category } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: { displayName: true, avatarUrl: true, church: true },
            },
          },
        },
        _count: {
          select: { supports: true, comments: true, updates: true },
        },
        supports: currentUserId ? { where: { userId: currentUserId } } : false,
      },
    });

    return requests.map((req) => ({
      ...this.sanitizePrayerRequest(req, currentUserId),
      isSupported: (req.supports?.length || 0) > 0,
    }));
  }

  async getRequestById(requestId: string, currentUserId?: string) {
    const req = await this.prisma.prayerRequest.findUnique({
      where: { id: requestId },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: { displayName: true, avatarUrl: true, church: true },
            },
          },
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                profile: { select: { displayName: true, avatarUrl: true } },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        updates: { orderBy: { createdAt: 'desc' } },
        testimony: true,
        _count: { select: { supports: true } },
        supports: currentUserId ? { where: { userId: currentUserId } } : false,
      },
    });

    if (!req) throw new NotFoundException('Prayer request not found');

    // Private request check
    if (req.visibility === ContentVisibility.PRIVATE && req.authorId !== currentUserId) {
      throw new ForbiddenException('This prayer request is private to the author.');
    }

    return {
      ...this.sanitizePrayerRequest(req, currentUserId),
      isSupported: (req.supports?.length || 0) > 0,
    };
  }

  async supportPrayer(requestId: string, userId: string) {
    const req = await this.prisma.prayerRequest.findUnique({ where: { id: requestId } });
    if (!req) throw new NotFoundException('Prayer request not found');

    await this.prisma.$transaction([
      this.prisma.prayerSupport.upsert({
        where: { prayerRequestId_userId: { prayerRequestId: requestId, userId } },
        create: { prayerRequestId: requestId, userId },
        update: {},
      }),
      this.prisma.prayerRequest.update({
        where: { id: requestId },
        data: { supportCount: { increment: 1 } },
      }),
      ...(req.authorId !== userId
        ? [
            this.prisma.notification.create({
              data: {
                userId: req.authorId,
                actorId: userId,
                type: 'PRAYER_SUPPORT',
                entityType: 'PRAYER_REQUEST',
                entityId: requestId,
                message: 'A fellowship believer stood with you in prayer.',
              },
            }),
          ]
        : []),
    ]);

    return { supported: true, message: 'You are standing in prayer for this request.' };
  }

  async removeSupport(requestId: string, userId: string) {
    await this.prisma.$transaction([
      this.prisma.prayerSupport.deleteMany({
        where: { prayerRequestId: requestId, userId },
      }),
      this.prisma.prayerRequest.update({
        where: { id: requestId },
        data: { supportCount: { decrement: 1 } },
      }),
    ]);
    return { supported: false, message: 'Prayer support removed.' };
  }

  async addComment(requestId: string, authorId: string, content: string, isEncouragement: boolean = true) {
    const req = await this.prisma.prayerRequest.findUnique({ where: { id: requestId } });
    if (!req) throw new NotFoundException('Prayer request not found');

    const comment = await this.prisma.prayerComment.create({
      data: {
        prayerRequestId: requestId,
        authorId,
        content: content.trim(),
        isEncouragement,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
      },
    });

    return comment;
  }

  async addUpdate(requestId: string, authorId: string, content: string) {
    const req = await this.prisma.prayerRequest.findUnique({ where: { id: requestId } });
    if (!req) throw new NotFoundException('Prayer request not found');
    if (req.authorId !== authorId) throw new ForbiddenException('Only the author can post updates.');

    return await this.prisma.prayerUpdate.create({
      data: {
        prayerRequestId: requestId,
        authorId,
        content: content.trim(),
      },
    });
  }

  async markAnswered(requestId: string, authorId: string, dto: AnsweredTestimonyDto) {
    const req = await this.prisma.prayerRequest.findUnique({ where: { id: requestId } });
    if (!req) throw new NotFoundException('Prayer request not found');
    if (req.authorId !== authorId) throw new ForbiddenException('Only the author can record testimony.');

    return await this.prisma.$transaction(async (tx) => {
      await tx.prayerRequest.update({
        where: { id: requestId },
        data: { status: PrayerStatus.ANSWERED },
      });

      return await tx.prayerTestimony.create({
        data: {
          prayerRequestId: requestId,
          authorId,
          title: dto.title.trim(),
          story: dto.story.trim(),
          scripture: dto.scripture,
        },
      });
    });
  }

  async getMyRequests(userId: string) {
    return await this.prisma.prayerRequest.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { supports: true, comments: true } },
        testimony: true,
      },
    });
  }

  async getMySupportedPrayers(userId: string) {
    const supports = await this.prisma.prayerSupport.findMany({
      where: { userId },
      include: {
        prayerRequest: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                profile: { select: { displayName: true, avatarUrl: true } },
              },
            },
            _count: { select: { supports: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return supports.map((s) => this.sanitizePrayerRequest(s.prayerRequest, userId));
  }

  // ===============================
  // PRAYER PARTNER CONNECTIONS
  // ===============================

  async discoverPartners(userId: string) {
    const myPref = await this.prisma.prayerPartnerPreference.findUnique({ where: { userId } });

    const partners = await this.prisma.prayerPartnerPreference.findMany({
      where: {
        userId: { not: userId },
        isMatchingActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatarUrl: true,
                church: true,
                location: true,
                favoriteVerse: true,
              },
            },
          },
        },
      },
      take: 20,
    });

    return partners.map((p) => ({
      userId: p.userId,
      username: p.user.username,
      displayName: p.user.profile?.displayName || p.user.username,
      avatarUrl: p.user.profile?.avatarUrl,
      church: p.user.profile?.church,
      location: p.user.profile?.location,
      prayerFrequency: p.prayerFrequency,
      bioSnippet: p.bioSnippet,
    }));
  }

  async requestPartner(requesterId: string, receiverId: string) {
    if (requesterId === receiverId) {
      throw new BadRequestException('You cannot request yourself as a prayer partner.');
    }

    const connection = await this.prisma.prayerPartnerConnection.upsert({
      where: {
        requesterId_receiverId: { requesterId, receiverId },
      },
      create: {
        requesterId,
        receiverId,
        status: PartnerStatus.PENDING,
      },
      update: {
        status: PartnerStatus.PENDING,
      },
    });

    return connection;
  }

  async respondToPartnerRequest(receiverId: string, requestId: string, accept: boolean) {
    const conn = await this.prisma.prayerPartnerConnection.findUnique({ where: { id: requestId } });
    if (!conn || conn.receiverId !== receiverId) {
      throw new NotFoundException('Prayer partner request not found.');
    }

    const updated = await this.prisma.prayerPartnerConnection.update({
      where: { id: requestId },
      data: {
        status: accept ? PartnerStatus.ACCEPTED : PartnerStatus.DECLINED,
        connectedAt: accept ? new Date() : null,
      },
    });

    return updated;
  }

  async getActiveConnections(userId: string) {
    return await this.prisma.prayerPartnerConnection.findMany({
      where: {
        OR: [{ requesterId: userId }, { receiverId: userId }],
        status: PartnerStatus.ACCEPTED,
      },
      include: {
        requester: { select: { id: true, username: true, profile: true } },
        receiver: { select: { id: true, username: true, profile: true } },
      },
    });
  }

  async updatePreferences(userId: string, data: { prayerFrequency?: string; bioSnippet?: string; isMatchingActive?: boolean }) {
    return await this.prisma.prayerPartnerPreference.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
  }
}
