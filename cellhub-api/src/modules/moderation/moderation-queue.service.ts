import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ModerationQueueStatus, ModerationDecision } from '@prisma/client';

@Injectable()
export class ModerationQueueService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Enqueues content for human review.
   */
  async enqueueForReview(params: {
    entityType: string;
    entityId: string;
    authorId?: string;
    contentSnippet?: string;
    flaggedReason: string;
    categories: string[];
    severity?: number;
  }) {
    return await this.prisma.moderationQueueItem.create({
      data: {
        entityType: params.entityType,
        entityId: params.entityId,
        authorId: params.authorId,
        contentSnippet: params.contentSnippet?.slice(0, 500),
        flaggedReason: params.flaggedReason,
        categories: params.categories,
        severity: params.severity || 1,
        status: ModerationQueueStatus.PENDING,
      },
    });
  }

  /**
   * Retrieves paginated queue items with optional status and category filters.
   */
  async getQueue(params: {
    status?: ModerationQueueStatus;
    category?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page || 1;
    const limit = params.limit || 25;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.status) where.status = params.status;
    if (params.category) where.categories = { has: params.category };

    const [items, total] = await Promise.all([
      this.prisma.moderationQueueItem.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ severity: 'desc' }, { createdAt: 'asc' }],
      }),
      this.prisma.moderationQueueItem.count({ where }),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Fetches an individual item from the queue with review details.
   */
  async getQueueItem(id: string) {
    const item = await this.prisma.moderationQueueItem.findUnique({
      where: { id },
    });
    if (!item) throw new NotFoundException('Moderation queue item not found.');
    return item;
  }

  /**
   * Escalates an item to higher tier oversight.
   */
  async escalateItem(id: string, moderatorId: string) {
    return await this.prisma.moderationQueueItem.update({
      where: { id },
      data: {
        status: ModerationQueueStatus.ESCALATED,
        escalatedToId: moderatorId,
      },
    });
  }

  /**
   * Resolves an item once decision is finalized.
   */
  async resolveItem(id: string) {
    return await this.prisma.moderationQueueItem.update({
      where: { id },
      data: { status: ModerationQueueStatus.RESOLVED },
    });
  }

  /**
   * Moderation statistics for admin dashboard.
   */
  async getStatistics() {
    const [pendingCount, escalatedCount, resolvedCount, totalReports, activeRestrictions] = await Promise.all([
      this.prisma.moderationQueueItem.count({ where: { status: ModerationQueueStatus.PENDING } }),
      this.prisma.moderationQueueItem.count({ where: { status: ModerationQueueStatus.ESCALATED } }),
      this.prisma.moderationQueueItem.count({ where: { status: ModerationQueueStatus.RESOLVED } }),
      this.prisma.moderationReport.count(),
      this.prisma.userRestriction.count({ where: { isActive: true } }),
    ]);

    return {
      queue: {
        pending: pendingCount,
        escalated: escalatedCount,
        resolved: resolvedCount,
      },
      reports: {
        total: totalReports,
      },
      enforcement: {
        activeRestrictions,
      },
      timestamp: new Date().toISOString(),
    };
  }
}
