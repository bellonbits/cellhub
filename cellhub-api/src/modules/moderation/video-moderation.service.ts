import { Injectable } from '@nestjs/common';
import { TextModerationService } from './text-moderation.service';

export interface VideoScanResult {
  isSafe: boolean;
  isQuarantined: boolean;
  reasons: string[];
}

@Injectable()
export class VideoModerationService {
  constructor(private readonly textModeration: TextModerationService) {}

  private readonly allowedMimeTypes = ['video/mp4', 'video/webm', 'video/quicktime'];

  async scanVideo(videoInfo: {
    mimeType: string;
    sizeBytes: number;
    durationSeconds?: number;
    transcript?: string;
  }): Promise<VideoScanResult> {
    const reasons: string[] = [];

    // 1. Format validation
    if (!this.allowedMimeTypes.includes(videoInfo.mimeType.toLowerCase())) {
      reasons.push(`Unsupported video format: ${videoInfo.mimeType}`);
      return { isSafe: false, isQuarantined: true, reasons };
    }

    // 2. Max size check (100MB)
    if (videoInfo.sizeBytes > 100 * 1024 * 1024) {
      reasons.push('Video exceeds 100MB size limit.');
      return { isSafe: false, isQuarantined: false, reasons };
    }

    // 3. Audio transcript scan if available
    if (videoInfo.transcript) {
      const textScan = await this.textModeration.analyzeText(videoInfo.transcript);
      if (!textScan.isSafe) {
        reasons.push(`Audio speech violation: ${textScan.reasons.join('; ')}`);
        return { isSafe: false, isQuarantined: true, reasons };
      }
    }

    return { isSafe: true, isQuarantined: false, reasons: [] };
  }
}
