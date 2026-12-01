import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { AppealStatus } from '@prisma/client';
import { CreateAppealDto } from './dto/moderation.dto';

@Injectable()
export class AppealsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Files a moderation appeal.
   */
  async submitAppeal(userId: string, dto: CreateAppealDto) {
    if (!dto.entityType || !dto.entityId || !dto.reason) {
      throw new BadRequestException('entityType, entityId, and reason are required to submit an appeal.');
    }

    return await this.prisma.moderationAppeal.create({
      data: {
        userId,
        entityType: dto.entityType.toUpperCase(),
        entityId: dto.entityId,
        reason: dto.reason.trim(),
        status: AppealStatus.SUBMITTED,
      },
    });
  }

  /**
   * Gets an appeal by ID.
   */
  async getAppealById(appealId: string, userId: string, isAdmin = false) {
    const appeal = await this.prisma.moderationAppeal.findUnique({
      where: { id: appealId },
      include: {
        user: { select: { id: true, username: true } },
      },
    });

    if (!appeal) throw new NotFoundException('Appeal not found.');
    if (!isAdmin && appeal.userId !== userId) {
      throw new NotFoundException('Appeal not found.');
    }

    return appeal;
  }

  /**
   * Resolves an appeal (Admin/Moderator).
   */
  async reviewAppeal(appealId: string, moderatorId: string, status: AppealStatus, responseNotes?: string) {
    return await this.prisma.moderationAppeal.update({
      where: { id: appealId },
      data: {
        status,
        reviewedById: moderatorId,
        responseNotes,
        resolvedAt: new Date(),
      },
    });
  }
}
