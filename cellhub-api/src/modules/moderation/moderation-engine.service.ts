import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ModerationDecision, ModerationLifecycleStatus } from '@prisma/client';
import { ModerationPolicyService } from './moderation-policy.service';
import { TextModerationService } from './text-moderation.service';
import { LinkModerationService } from './link-moderation.service';
import { ModerationQueueService } from './moderation-queue.service';

export interface ModerationResult {
  decision: ModerationDecision;
  lifecycleStatus: ModerationLifecycleStatus;
  categories: string[];
  confidence: number;
  reasons: string[];
  policyVersion: string;
  requiresHumanReview: boolean;
}

@Injectable()
export class ModerationEngineService {
  private readonly logger = new Logger(ModerationEngineService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly policyService: ModerationPolicyService,
    private readonly textModeration: TextModerationService,
    private readonly linkModeration: LinkModerationService,
    private readonly queueService: ModerationQueueService,
  ) {}

  /**
   * Evaluates content through all safety layers before publication.
   */
  async evaluateContent(params: {
    entityType: string;
    entityId?: string;
    content: string;
    authorId?: string;
    links?: string[];
  }): Promise<ModerationResult> {
    try {
      const policy = await this.policyService.getActivePolicy();
      const reasons: string[] = [];
      const categories: string[] = [];

      // 1. Layer 1: Contextual Text & Christian Relevance Analysis
      const textScan = await this.textModeration.analyzeText(params.content);
      if (!textScan.isSafe) {
        categories.push(...textScan.flaggedCategories);
        reasons.push(...textScan.reasons);
      }

      // 2. Layer 5: Link Safety & SSRF Analysis
      const extractedUrls = params.links || this.linkModeration.extractUrls(params.content);
      if (extractedUrls.length > 0) {
        const linkScan = await this.linkModeration.scanLinks(extractedUrls);
        if (!linkScan.isSafe) {
          categories.push('MALICIOUS_LINKS');
          reasons.push(...linkScan.reasons);
        }
      }

      // 3. Determine Standardized Decision
      let decision: ModerationDecision = ModerationDecision.APPROVED;
      let lifecycleStatus: ModerationLifecycleStatus = ModerationLifecycleStatus.APPROVED;
      let confidence = 0.95;

      const hasSevereViolations = categories.some((c) =>
        ['EXPLICIT_SEXUAL', 'VIOLENCE_AND_THREATS', 'MALICIOUS_LINKS'].includes(c),
      );

      if (hasSevereViolations) {
        decision = ModerationDecision.REJECTED;
        lifecycleStatus = ModerationLifecycleStatus.REJECTED;
        confidence = 0.99;
      } else if (categories.length > 0) {
        decision = ModerationDecision.NEEDS_REVIEW;
        lifecycleStatus = ModerationLifecycleStatus.NEEDS_REVIEW;
        confidence = 0.70;
      }

      // 4. Enqueue for review if ambiguous or needs human review
      const requiresHumanReview = decision === ModerationDecision.NEEDS_REVIEW;
      if (requiresHumanReview && params.entityId) {
        await this.queueService.enqueueForReview({
          entityType: params.entityType,
          entityId: params.entityId,
          authorId: params.authorId,
          contentSnippet: params.content,
          flaggedReason: reasons.join('; '),
          categories,
          severity: 2,
        });
      }

      // 5. Persist Safety Scan Record if entityId is available
      if (params.entityId) {
        await this.recordScan({
          entityType: params.entityType,
          entityId: params.entityId,
          decision,
          safetyScore: textScan.safetyScore,
          relevanceScore: textScan.relevanceScore,
          categories,
          reasons,
        });
      }

      return {
        decision,
        lifecycleStatus,
        categories,
        confidence,
        reasons,
        policyVersion: policy.version,
        requiresHumanReview,
      };
    } catch (err: any) {
      // Fail-Safe: If any moderation provider or error occurs, NEVER fail open
      this.logger.error(`Moderation engine failed: ${err.message}`, err.stack);
      return {
        decision: ModerationDecision.NEEDS_REVIEW,
        lifecycleStatus: ModerationLifecycleStatus.NEEDS_REVIEW,
        categories: ['MODERATION_ERROR_FAILSAFE'],
        confidence: 0.0,
        reasons: ['Content flagged for manual verification due to moderation service error.'],
        policyVersion: 'v1.0-failsafe',
        requiresHumanReview: true,
      };
    }
  }

  private async recordScan(data: {
    entityType: string;
    entityId: string;
    decision: ModerationDecision;
    safetyScore: number;
    relevanceScore: number;
    categories: string[];
    reasons: string[];
  }) {
    try {
      const scan = await this.prisma.contentSafetyScan.create({
        data: {
          contentType: data.entityType,
          contentId: data.entityId,
          decision: data.decision,
          safetyScore: data.safetyScore,
          relevanceScore: data.relevanceScore,
        },
      });

      for (const cat of data.categories) {
        await this.prisma.contentScanResult.create({
          data: {
            scanId: scan.id,
            layer: 'TEXT',
            category: cat,
            confidence: 0.95,
            flagged: true,
            detailsJson: { reasons: data.reasons },
          },
        });
      }
    } catch (e) {
      this.logger.warn(`Could not save ContentSafetyScan record: ${(e as Error).message}`);
    }
  }
}
