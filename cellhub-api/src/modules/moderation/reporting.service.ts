import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ReportStatus } from '@prisma/client';
import { CreateReportDto } from './dto/moderation.dto';

@Injectable()
export class ReportingService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Submits a new content/user report.
   */
  async submitReport(reporterId: string, dto: CreateReportDto) {
    if (!dto.entityType || !dto.entityId || !dto.reason) {
      throw new BadRequestException('entityType, entityId, and reason are required.');
    }

    return await this.prisma.moderationReport.create({
      data: {
        reporterId,
        targetUserId: dto.targetUserId,
        entityType: dto.entityType.toUpperCase(),
        entityId: dto.entityId,
        reason: dto.reason.trim(),
        details: dto.details?.trim(),
        status: ReportStatus.PENDING,
      },
      include: {
        reporter: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });
  }

  /**
   * Retrieves reports submitted by the active user.
   */
  async getMyReports(reporterId: string) {
    return await this.prisma.moderationReport.findMany({
      where: { reporterId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        entityType: true,
        entityId: true,
        reason: true,
        status: true,
        createdAt: true,
        resolvedAt: true,
      },
    });
  }

  /**
   * Retrieves a single report by ID.
   */
  async getReportById(reportId: string, userId: string, isAdmin = false) {
    const report = await this.prisma.moderationReport.findUnique({
      where: { id: reportId },
      include: {
        reporter: { select: { id: true, username: true } },
      },
    });

    if (!report) throw new NotFoundException('Report not found.');
    if (!isAdmin && report.reporterId !== userId) {
      throw new NotFoundException('Report not found.');
    }

    return report;
  }

  /**
   * Retrieves reports for the moderator queue.
   */
  async getAllReports(status?: ReportStatus) {
    const where: any = {};
    if (status) where.status = status;

    return await this.prisma.moderationReport.findMany({
      where,
      include: {
        reporter: { select: { id: true, username: true } },
        targetUser: { select: { id: true, username: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
