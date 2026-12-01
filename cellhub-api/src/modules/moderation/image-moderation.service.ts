import { Injectable } from '@nestjs/common';
import { TextModerationService } from './text-moderation.service';

export interface ImageScanResult {
  isSafe: boolean;
  isQuarantined: boolean;
  detectedCategories: string[];
  extractedText?: string;
  reasons: string[];
}

@Injectable()
export class ImageModerationService {
  constructor(private readonly textModeration: TextModerationService) {}

  private readonly allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  /**
   * Evaluates image safety before public exposure.
   */
  async scanImage(fileInfo: {
    mimeType: string;
    sizeBytes: number;
    filename: string;
    embeddedText?: string;
  }): Promise<ImageScanResult> {
    const detectedCategories: string[] = [];
    const reasons: string[] = [];

    // 1. Verify MIME type
    if (!this.allowedMimeTypes.includes(fileInfo.mimeType.toLowerCase())) {
      detectedCategories.push('INVALID_MIME_TYPE');
      reasons.push(`Unsupported or dangerous file type: ${fileInfo.mimeType}`);
      return {
        isSafe: false,
        isQuarantined: true,
        detectedCategories,
        reasons,
      };
    }

    // 2. Size limit enforcement (e.g. 15MB max for images)
    if (fileInfo.sizeBytes > 15 * 1024 * 1024) {
      detectedCategories.push('EXCEEDS_SIZE_LIMIT');
      reasons.push('Image file exceeds maximum allowable size (15MB).');
      return {
        isSafe: false,
        isQuarantined: false,
        detectedCategories,
        reasons,
      };
    }

    // 3. OCR Text Extraction and Moderation
    if (fileInfo.embeddedText) {
      const textScan = await this.textModeration.analyzeText(fileInfo.embeddedText);
      if (!textScan.isSafe) {
        detectedCategories.push(...textScan.flaggedCategories);
        reasons.push(`Embedded image text violation: ${textScan.reasons.join('; ')}`);
        return {
          isSafe: false,
          isQuarantined: true,
          detectedCategories,
          extractedText: fileInfo.embeddedText,
          reasons,
        };
      }
    }

    return {
      isSafe: true,
      isQuarantined: false,
      detectedCategories: [],
      reasons: [],
    };
  }
}
