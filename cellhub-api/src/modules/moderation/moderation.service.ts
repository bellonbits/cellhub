import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ModerationEngineService, ModerationResult } from './moderation-engine.service';
import { ModerationQueueService } from './moderation-queue.service';
import { ModerationActionsService } from './moderation-actions.service';
import { ModerationDecision, ModerationLifecycleStatus } from '@prisma/client';

@Injectable()
export class ModerationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly engine: ModerationEngineService,
    private readonly queue: ModerationQueueService,
    private readonly actions: ModerationActionsService,
  ) {}

  /**
   * Pre-publication moderation check.
   */
  async evaluate(params: {
    entityType: string;
    entityId?: string;
    content: string;
    authorId?: string;
    links?: string[];
  }): Promise<ModerationResult> {
    return await this.engine.evaluateContent(params);
  }

  /**
   * Approves content from the moderation queue.
   */
  async approveContent(contentId: string, moderatorId: string) {
    // 1. Resolve queue item if present
    const queueItem = await this.prisma.moderationQueueItem.findFirst({
      where: { entityId: contentId },
    });
    if (queueItem) {
      await this.queue.resolveItem(queueItem.id);
    }

    // 2. Mark entity as approved across content models
    await this.actions.restoreContent(contentId, queueItem?.entityType || 'POST', moderatorId);

    // 3. Record review entry
    await this.prisma.moderationReview.create({
      data: {
        entityType: queueItem?.entityType || 'POST',
        entityId: contentId,
        decision: ModerationDecision.APPROVED,
        moderatorId,
        notes: 'Approved by human moderator.',
      },
    });

    return { success: true, message: 'Content approved and published.' };
  }

  /**
   * Rejects content and removes it from public visibility.
   */
  async rejectContent(contentId: string, moderatorId: string, reason: string) {
    const queueItem = await this.prisma.moderationQueueItem.findFirst({
      where: { entityId: contentId },
    });
    if (queueItem) {
      await this.queue.resolveItem(queueItem.id);
    }

    // Mark as rejected in post/comment/prayer
    const entityType = queueItem?.entityType || 'POST';
    if (entityType === 'POST') {
      await this.prisma.post.update({
        where: { id: contentId },
        data: {
          moderationStatus: ModerationLifecycleStatus.REJECTED,
          deletedAt: new Date(),
        },
      });
    }

    // Record review entry
    await this.prisma.moderationReview.create({
      data: {
        entityType,
        entityId: contentId,
        decision: ModerationDecision.REJECTED,
        reasons: [reason],
        moderatorId,
        notes: reason,
      },
    });

    return { success: true, message: 'Content rejected and removed from feeds.' };
  }

  /**
   * Quarantines dangerous content or media.
   */
  async quarantineContent(contentId: string, moderatorId: string, reason: string) {
    const queueItem = await this.prisma.moderationQueueItem.findFirst({
      where: { entityId: contentId },
    });

    const entityType = queueItem?.entityType || 'POST';
    if (entityType === 'POST') {
      await this.prisma.post.update({
        where: { id: contentId },
        data: {
          moderationStatus: ModerationLifecycleStatus.QUARANTINED,
          deletedAt: new Date(),
        },
      });
    }

    await this.prisma.moderationReview.create({
      data: {
        entityType,
        entityId: contentId,
        decision: ModerationDecision.QUARANTINED,
        reasons: [reason],
        moderatorId,
        notes: `Quarantined: ${reason}`,
      },
    });

    return { success: true, message: 'Content quarantined.' };
  }

  /**
   * Escalates content for senior review.
   */
  async escalateContent(contentId: string, moderatorId: string) {
    const queueItem = await this.prisma.moderationQueueItem.findFirst({
      where: { entityId: contentId },
    });
    if (!queueItem) throw new NotFoundException('Queue item not found for escalation.');

    return await this.queue.escalateItem(queueItem.id, moderatorId);
  }

  /**
   * Fetches content item details for moderation inspection.
   */
  async getContentDetails(contentId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: contentId },
      include: {
        author: { select: { id: true, username: true } },
      },
    });

    if (post) return { entityType: 'POST', data: post };

    const comment = await this.prisma.comment.findUnique({
      where: { id: contentId },
      include: {
        author: { select: { id: true, username: true } },
      },
    });

    if (comment) return { entityType: 'COMMENT', data: comment };

    const prayer = await this.prisma.prayerRequest.findUnique({
      where: { id: contentId },
      include: {
        author: { select: { id: true, username: true } },
      },
    });

    if (prayer) return { entityType: 'PRAYER_REQUEST', data: prayer };

    throw new NotFoundException('Content item not found.');
  }
}
