import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import {
  ModerationActionType,
  UserRestrictionType,
  ModerationLifecycleStatus,
} from '@prisma/client';
import { ApplyModerationActionDto } from './dto/moderation.dto';

@Injectable()
export class ModerationActionsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Applies an authorized moderation sanction.
   */
  async applyAction(moderatorId: string, dto: ApplyModerationActionDto) {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Record the moderation action
      const action = await tx.moderationAction.create({
        data: {
          moderatorId,
          targetUserId: dto.targetUserId,
          actionType: dto.actionType,
          reason: dto.reason,
          expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        },
      });

      // 2. Progressive enforcement mapping
      if (dto.actionType === ModerationActionType.WARNING) {
        await tx.userWarning.create({
          data: {
            userId: dto.targetUserId,
            moderatorId,
            reason: dto.reason,
          },
        });
      } else if (dto.actionType === ModerationActionType.SUSPENSION) {
        await tx.userRestriction.create({
          data: {
            userId: dto.targetUserId,
            restrictionType: UserRestrictionType.TEMPORARY_SUSPENSION,
            reason: dto.reason,
            appliedById: moderatorId,
            expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        });

        await tx.user.update({
          where: { id: dto.targetUserId },
          data: { status: 'SUSPENDED' },
        });

        // Revoke all active sessions
        await tx.session.updateMany({
          where: { userId: dto.targetUserId, revokedAt: null },
          data: { revokedAt: new Date(), revocationReason: 'ACCOUNT_SUSPENDED' },
        });
      } else if (dto.actionType === ModerationActionType.BAN) {
        await tx.userRestriction.create({
          data: {
            userId: dto.targetUserId,
            restrictionType: UserRestrictionType.PERMANENT_SUSPENSION,
            reason: dto.reason,
            appliedById: moderatorId,
          },
        });

        await tx.user.update({
          where: { id: dto.targetUserId },
          data: { status: 'SUSPENDED' },
        });

        await tx.session.updateMany({
          where: { userId: dto.targetUserId, revokedAt: null },
          data: { revokedAt: new Date(), revocationReason: 'PERMANENT_BAN' },
        });
      }

      // 3. Remove flagged content if specified
      if (dto.contentIdToDelete) {
        const { type, id } = dto.contentIdToDelete;
        if (type === 'POST') {
          await tx.post.update({
            where: { id },
            data: {
              moderationStatus: ModerationLifecycleStatus.REJECTED,
              deletedAt: new Date(),
            },
          });
        } else if (type === 'COMMENT') {
          await tx.comment.update({
            where: { id },
            data: {
              moderationStatus: ModerationLifecycleStatus.REJECTED,
            },
          });
        } else if (type === 'PRAYER_REQUEST') {
          await tx.prayerRequest.update({
            where: { id },
            data: {
              moderationStatus: ModerationLifecycleStatus.REJECTED,
            },
          });
        }
      }

      // 4. Record Audit Log
      await tx.auditLog.create({
        data: {
          userId: moderatorId,
          action: `MODERATION_ACTION_${dto.actionType}`,
          resourceType: 'USER',
          resourceId: dto.targetUserId,
          detailsJson: {
            reason: dto.reason,
            expiresAt: dto.expiresAt,
            actionId: action.id,
          },
        },
      });

      return action;
    });
  }

  /**
   * Restores previously removed content after a successful review or appeal.
   */
  async restoreContent(contentId: string, contentType: string, moderatorId: string) {
    if (contentType === 'POST') {
      await this.prisma.post.update({
        where: { id: contentId },
        data: {
          moderationStatus: ModerationLifecycleStatus.APPROVED,
          deletedAt: null,
        },
      });
    } else if (contentType === 'COMMENT') {
      await this.prisma.comment.update({
        where: { id: contentId },
        data: { moderationStatus: ModerationLifecycleStatus.APPROVED },
      });
    } else if (contentType === 'PRAYER_REQUEST') {
      await this.prisma.prayerRequest.update({
        where: { id: contentId },
        data: { moderationStatus: ModerationLifecycleStatus.APPROVED },
      });
    }

    await this.prisma.auditLog.create({
      data: {
        userId: moderatorId,
        action: 'RESTORE_CONTENT',
        resourceType: contentType,
        resourceId: contentId,
      },
    });

    return { success: true, message: 'Content restored successfully.' };
  }
}
