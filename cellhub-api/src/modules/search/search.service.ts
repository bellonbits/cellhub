import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ContentVisibility, PrayerStatus } from '@prisma/client';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async searchAll(query: string, currentUserId?: string) {
    if (!query || query.trim().length < 2) {
      throw new BadRequestException('Search query must be at least 2 characters.');
    }

    const q = query.trim();

    // 1. Search Users
    const users = await this.prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        deletedAt: null,
        OR: [
          { username: { contains: q, mode: 'insensitive' } },
          { profile: { displayName: { contains: q, mode: 'insensitive' } } },
          { profile: { church: { contains: q, mode: 'insensitive' } } },
        ],
      },
      include: { profile: true },
      take: 8,
    });

    // 2. Search Public Posts
    const posts = await this.prisma.post.findMany({
      where: {
        deletedAt: null,
        visibility: ContentVisibility.PUBLIC,
        OR: [
          { content: { contains: q, mode: 'insensitive' } },
          { scriptureRef: { contains: q, mode: 'insensitive' } },
        ],
      },
      include: {
        author: { select: { id: true, username: true, profile: true } },
      },
      take: 8,
    });

    // 3. Search Communities
    const communities = await this.prisma.community.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ],
      },
      include: { _count: { select: { members: true } } },
      take: 8,
    });

    // 4. Search Cells
    const cells = await this.prisma.cell.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { zone: { contains: q, mode: 'insensitive' } },
        ],
      },
      include: { _count: { select: { members: true } } },
      take: 8,
    });

    // 5. Search Public Prayer Requests (Sanitize anonymous requests)
    const prayers = await this.prisma.prayerRequest.findMany({
      where: {
        status: PrayerStatus.ACTIVE,
        visibility: ContentVisibility.PUBLIC,
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { content: { contains: q, mode: 'insensitive' } },
          { category: { contains: q, mode: 'insensitive' } },
        ],
      },
      include: {
        author: { select: { id: true, username: true, profile: true } },
      },
      take: 8,
    });

    const sanitizedPrayers = prayers.map((p) => {
      if (p.isAnonymous && p.authorId !== currentUserId) {
        return {
          ...p,
          author: {
            id: 'anonymous',
            username: 'anonymous_believer',
            profile: { displayName: 'Fellow Believer in Christ' },
          },
        };
      }
      return p;
    });

    // 6. Search Upcoming Events
    const events = await this.prisma.event.findMany({
      where: {
        startsAt: { gte: new Date() },
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { location: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: 8,
    });

    return {
      query: q,
      results: {
        users: users.map((u) => ({
          id: u.id,
          username: u.username,
          displayName: u.profile?.displayName,
          avatarUrl: u.profile?.avatarUrl,
          church: u.profile?.church,
        })),
        posts,
        communities,
        cells,
        prayerRequests: sanitizedPrayers,
        events,
      },
    };
  }
}
