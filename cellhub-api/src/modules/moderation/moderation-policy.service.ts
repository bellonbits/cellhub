import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';

export interface ModerationPolicyConfig {
  version: string;
  name: string;
  requireChristianRelevance: boolean;
  prohibitExplicitContent: boolean;
  prohibitGraphicViolence: boolean;
  prohibitHarassment: boolean;
  prohibitMaliciousLinks: boolean;
  prohibitCommercialSpam: boolean;
  confidenceThresholds: {
    autoApprove: number;
    needsReview: number;
    autoReject: number;
  };
}

@Injectable()
export class ModerationPolicyService {
  private cachedPolicy: ModerationPolicyConfig | null = null;
  private lastFetchedAt = 0;

  constructor(private readonly prisma: PrismaService) {}

  async getActivePolicy(): Promise<ModerationPolicyConfig> {
    const now = Date.now();
    // Cache policy in memory for 60 seconds
    if (this.cachedPolicy && now - this.lastFetchedAt < 60000) {
      return this.cachedPolicy;
    }

    const policy = await this.prisma.moderationPolicy.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });

    if (policy && policy.rulesJson) {
      const parsed = policy.rulesJson as any;
      this.cachedPolicy = {
        version: policy.version,
        name: policy.name,
        requireChristianRelevance: parsed.requireChristianRelevance ?? true,
        prohibitExplicitContent: parsed.prohibitExplicitContent ?? true,
        prohibitGraphicViolence: parsed.prohibitGraphicViolence ?? true,
        prohibitHarassment: parsed.prohibitHarassment ?? true,
        prohibitMaliciousLinks: parsed.prohibitMaliciousLinks ?? true,
        prohibitCommercialSpam: parsed.prohibitCommercialSpam ?? true,
        confidenceThresholds: parsed.confidenceThresholds || {
          autoApprove: 0.85,
          needsReview: 0.50,
          autoReject: 0.90,
        },
      };
    } else {
      this.cachedPolicy = {
        version: 'v1.0-default',
        name: 'Default CELLHUB Christian Policy',
        requireChristianRelevance: true,
        prohibitExplicitContent: true,
        prohibitGraphicViolence: true,
        prohibitHarassment: true,
        prohibitMaliciousLinks: true,
        prohibitCommercialSpam: true,
        confidenceThresholds: {
          autoApprove: 0.85,
          needsReview: 0.50,
          autoReject: 0.90,
        },
      };
    }

    this.lastFetchedAt = now;
    return this.cachedPolicy;
  }
}
