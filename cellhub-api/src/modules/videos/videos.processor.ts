import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ModerationEngineService } from '../moderation/moderation-engine.service';
import { VideoModerationService } from '../moderation/video-moderation.service';
import {
  VideoProcessingStatus,
  ModerationLifecycleStatus,
  ModerationDecision,
} from '@prisma/client';

export interface ProcessVideoParams {
  videoId: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  durationSeconds?: number;
  transcript?: string;
  thumbnailUrl?: string;
}

@Injectable()
export class VideosProcessor {
  private readonly logger = new Logger(VideosProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly moderationEngine: ModerationEngineService,
    private readonly videoModeration: VideoModerationService,
  ) {}

  /**
   * Asynchronous video ingestion, safety analysis, and transcoding pipeline.
   */
  async processVideo(params: ProcessVideoParams): Promise<void> {
    const { videoId } = params;

    try {
      // 1. Initial State: Update status to PROCESSING
      await this.prisma.video.update({
        where: { id: videoId },
        data: { processingStatus: VideoProcessingStatus.PROCESSING },
      });

      await this.updateJob(videoId, 'VALIDATE', 'IN_PROGRESS', 15);

      const video = await this.prisma.video.findUnique({
        where: { id: videoId },
        include: { owner: true },
      });
      if (!video) throw new Error(`Video ${videoId} not found during processing.`);

      // 2. Stage: MODERATE (Audio transcript + Metadata + Video safety)
      await this.updateJob(videoId, 'MODERATE', 'IN_PROGRESS', 40);

      // Analyze text metadata (Title + Description + Scripture)
      const fullText = `${video.title}\n${video.description || ''}\n${video.scriptureRef || ''}\n${params.transcript || ''}`;
      const textModResult = await this.moderationEngine.evaluateContent({
        entityType: 'VIDEO',
        entityId: videoId,
        content: fullText,
        authorId: video.ownerId,
      });

      // Analyze visual & audio stream
      const videoModResult = await this.videoModeration.scanVideo({
        mimeType: params.mimeType,
        sizeBytes: params.sizeBytes,
        durationSeconds: params.durationSeconds,
        transcript: params.transcript,
      });

      // Combined Moderation Decision
      let finalDecision: ModerationDecision = ModerationDecision.APPROVED;
      let finalStatus: ModerationLifecycleStatus = ModerationLifecycleStatus.APPROVED;
      const flaggedReasons: string[] = [];

      if (!videoModResult.isSafe || textModResult.decision === ModerationDecision.REJECTED) {
        finalDecision = ModerationDecision.REJECTED;
        finalStatus = ModerationLifecycleStatus.REJECTED;
        flaggedReasons.push(...textModResult.reasons, ...videoModResult.reasons);
      } else if (textModResult.requiresHumanReview) {
        finalDecision = ModerationDecision.NEEDS_REVIEW;
        finalStatus = ModerationLifecycleStatus.NEEDS_REVIEW;
        flaggedReasons.push(...textModResult.reasons);
      }

      // Record Moderation Result
      await this.prisma.videoModerationResult.upsert({
        where: { videoId },
        create: {
          videoId,
          decision: finalDecision,
          visualSafetyScore: videoModResult.isSafe ? 1.0 : 0.0,
          audioSafetyScore: textModResult.confidence,
          relevanceScore: 1.0,
          flaggedCategories: textModResult.categories,
          reasons: flaggedReasons,
          reviewedAt: new Date(),
        },
        update: {
          decision: finalDecision,
          reasons: flaggedReasons,
          reviewedAt: new Date(),
        },
      });

      // If rejected, halt transcoding pipeline
      if (finalDecision === ModerationDecision.REJECTED) {
        await this.prisma.video.update({
          where: { id: videoId },
          data: {
            processingStatus: VideoProcessingStatus.FAILED,
            moderationStatus: ModerationLifecycleStatus.REJECTED,
          },
        });
        await this.updateJob(videoId, 'MODERATE', 'FAILED', 100, flaggedReasons.join('; '));
        this.logger.warn(`Video ${videoId} rejected by Christian safety filter: ${flaggedReasons.join('; ')}`);
        return;
      }

      // 3. Stage: TRANSCODE (Simulated rendition creation for 360p, 720p, 1080p, and HLS manifest)
      await this.updateJob(videoId, 'TRANSCODE', 'IN_PROGRESS', 70);

      const baseStorage = params.storageKey.replace(/\.[^/.]+$/, '');
      const renditions = [
        { resolution: '360p', storageKey: `${baseStorage}-360p.mp4`, format: 'mp4', bitrateKbps: 800 },
        { resolution: '720p', storageKey: `${baseStorage}-720p.mp4`, format: 'mp4', bitrateKbps: 2500 },
        { resolution: '1080p', storageKey: `${baseStorage}-1080p.mp4`, format: 'mp4', bitrateKbps: 4500 },
        { resolution: 'hls', storageKey: `${baseStorage}-master.m3u8`, format: 'hls', bitrateKbps: 2500 },
      ];

      for (const ren of renditions) {
        await this.prisma.videoRendition.create({
          data: {
            videoId,
            resolution: ren.resolution,
            storageKey: ren.storageKey,
            format: ren.format,
            bitrateKbps: ren.bitrateKbps,
          },
        });
      }

      // Generate default thumbnail if not specified
      const finalThumb = params.thumbnailUrl || `/thumbnails/${videoId}-poster.jpg`;
      await this.prisma.videoThumbnail.create({
        data: {
          videoId,
          storageKey: `thumbnails/${videoId}-poster.jpg`,
          url: finalThumb,
          isDefault: true,
          timeOffsetSeconds: 1.5,
        },
      });

      // 4. Stage: FINALIZE
      await this.prisma.video.update({
        where: { id: videoId },
        data: {
          processingStatus: VideoProcessingStatus.COMPLETED,
          moderationStatus: finalStatus,
          thumbnailUrl: finalThumb,
          durationSeconds: params.durationSeconds || 60,
          width: 1920,
          height: 1080,
        },
      });

      await this.updateJob(videoId, 'FINALIZE', 'COMPLETED', 100);
      this.logger.log(`Video ${videoId} processed successfully (status: ${finalStatus}).`);
    } catch (err: any) {
      this.logger.error(`Error processing video ${videoId}: ${err.message}`, err.stack);
      await this.prisma.video.update({
        where: { id: videoId },
        data: { processingStatus: VideoProcessingStatus.FAILED },
      });
      await this.updateJob(videoId, 'FINALIZE', 'FAILED', 100, err.message);
    }
  }

  private async updateJob(videoId: string, stage: string, status: string, progress: number, error?: string) {
    await this.prisma.videoProcessingJob.create({
      data: {
        videoId,
        stage,
        status,
        progressPercent: progress,
        errorMessage: error,
      },
    });
  }
}
