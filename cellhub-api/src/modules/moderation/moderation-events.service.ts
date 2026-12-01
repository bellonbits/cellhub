import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';

@Injectable()
export class ModerationEventsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Records a security/moderation event and creates an audit entry.
   */
  async recordEvent(params: {
    userId?: string;
    eventType: string;
    entityType: string;
    entityId: string;
    detailsJson?: any;
    ipAddress?: string;
  }) {
    return await this.prisma.auditLog.create({
      data: {
        userId: params.userId,
        action: params.eventType,
        resourceType: params.entityType,
        resourceId: params.entityId,
        detailsJson: params.detailsJson,
        ipAddress: params.ipAddress,
      },
    });
  }
}
