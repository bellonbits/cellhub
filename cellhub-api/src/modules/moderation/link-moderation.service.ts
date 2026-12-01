import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';

export interface LinkScanResult {
  isSafe: boolean;
  flaggedUrls: string[];
  reasons: string[];
}

@Injectable()
export class LinkModerationService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly privateIpPatterns = [
    /^localhost$/i,
    /^127\.\d+\.\d+\.\d+$/,
    /^10\.\d+\.\d+\.\d+$/,
    /^192\.168\.\d+\.\d+$/,
    /^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/,
    /^169\.254\.\d+\.\d+$/, // Link-local / AWS metadata
    /^::1$/,
    /^fc00:/i,
    /^fe80:/i,
  ];

  /**
   * Scans a list of URLs extracted from user content or links.
   */
  async scanLinks(urls: string[]): Promise<LinkScanResult> {
    if (!urls || urls.length === 0) {
      return { isSafe: true, flaggedUrls: [], reasons: [] };
    }

    const flaggedUrls: string[] = [];
    const reasons: string[] = [];

    // Query blocked domains from database
    const blockedLinks = await this.prisma.blockedLink.findMany();
    const blockedDomains = new Set(blockedLinks.map((b) => b.domain.toLowerCase()));

    for (const rawUrl of urls) {
      try {
        const parsed = new URL(rawUrl);

        // 1. Reject non-HTTP(S) protocols
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          flaggedUrls.push(rawUrl);
          reasons.push(`Forbidden protocol (${parsed.protocol}) detected.`);
          continue;
        }

        const hostname = parsed.hostname.toLowerCase();

        // 2. Reject SSRF & Private Network IP literals
        const isPrivate = this.privateIpPatterns.some((pattern) => pattern.test(hostname));
        if (isPrivate) {
          flaggedUrls.push(rawUrl);
          reasons.push('Internal network or localhost address detected (SSRF protection).');
          continue;
        }

        // 3. Reject Known Blocked / Malicious Domains
        if (blockedDomains.has(hostname)) {
          flaggedUrls.push(rawUrl);
          reasons.push(`Domain ${hostname} is blocked for safety violations.`);
          continue;
        }
      } catch (err) {
        flaggedUrls.push(rawUrl);
        reasons.push(`Malformed or unparseable URL: ${rawUrl}`);
      }
    }

    return {
      isSafe: flaggedUrls.length === 0,
      flaggedUrls,
      reasons,
    };
  }

  /**
   * Utility to extract all URLs from a text block.
   */
  extractUrls(text: string): string[] {
    const urlRegex = /(https?:\/\/[^\s<>"'{}|\\^`]+)/gi;
    const matches = text.match(urlRegex);
    return matches ? Array.from(new Set(matches)) : [];
  }
}
