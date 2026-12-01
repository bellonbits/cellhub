import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { MemberRole } from '@prisma/client';

export interface CreateCommunityDto {
  name: string;
  slug: string;
  description?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  isPrivate?: boolean;
  rules?: string;
}

@Injectable()
export class CommunitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async listCommunities(currentUserId?: string) {
    const communities = await this.prisma.community.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { members: true, posts: true } },
        members: currentUserId ? { where: { userId: currentUserId } } : false,
      },
    });

    return communities.map((c) => ({
      ...c,
      isMember: (c.members?.length || 0) > 0,
      memberRole: c.members?.[0]?.role || null,
    }));
  }

  async createCommunity(creatorId: string, dto: CreateCommunityDto) {
    const slug = dto.slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-');

    const existing = await this.prisma.community.findUnique({ where: { slug } });
    if (existing) throw new BadRequestException('A community with this slug already exists.');

    const community = await this.prisma.community.create({
      data: {
        name: dto.name.trim(),
        slug,
        description: dto.description,
        avatarUrl: dto.avatarUrl,
        bannerUrl: dto.bannerUrl,
        isPrivate: !!dto.isPrivate,
        rules: dto.rules,
        createdById: creatorId,
        members: {
          create: {
            userId: creatorId,
            role: MemberRole.LEADER,
          },
        },
      },
    });

    return community;
  }

  async getCommunityByIdOrSlug(idOrSlug: string, currentUserId?: string) {
    const community = await this.prisma.community.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        creator: { select: { id: true, username: true, profile: true } },
        announcements: { orderBy: { createdAt: 'desc' }, take: 5 },
        _count: { select: { members: true, posts: true, discussions: true } },
        members: currentUserId ? { where: { userId: currentUserId } } : false,
      },
    });

    if (!community) throw new NotFoundException('Community not found');

    return {
      ...community,
      isMember: (community.members?.length || 0) > 0,
      memberRole: community.members?.[0]?.role || null,
    };
  }

  async joinCommunity(communityId: string, userId: string) {
    const community = await this.prisma.community.findUnique({ where: { id: communityId } });
    if (!community) throw new NotFoundException('Community not found');

    const member = await this.prisma.communityMember.upsert({
      where: { communityId_userId: { communityId, userId } },
      create: { communityId, userId, role: MemberRole.MEMBER },
      update: {},
    });

    return { message: 'Successfully joined community', member };
  }

  async leaveCommunity(communityId: string, userId: string) {
    const member = await this.prisma.communityMember.findUnique({
      where: { communityId_userId: { communityId, userId } },
    });

    if (!member) throw new BadRequestException('You are not a member of this community.');
    if (member.role === MemberRole.LEADER) {
      throw new BadRequestException('Community leader must assign a new leader before leaving.');
    }

    await this.prisma.communityMember.delete({
      where: { communityId_userId: { communityId, userId } },
    });

    return { message: 'Successfully left community' };
  }

  async getMembers(communityId: string) {
    return await this.prisma.communityMember.findMany({
      where: { communityId },
      include: {
        user: { select: { id: true, username: true, profile: true } },
      },
      orderBy: { joinedAt: 'asc' },
    });
  }

  async postAnnouncement(communityId: string, authorId: string, title: string, content: string) {
    const member = await this.prisma.communityMember.findUnique({
      where: { communityId_userId: { communityId, userId: authorId } },
    });

    if (!member || (member.role !== MemberRole.LEADER && member.role !== MemberRole.MODERATOR)) {
      throw new ForbiddenException('Only community leaders or moderators can post announcements.');
    }

    return await this.prisma.communityAnnouncement.create({
      data: {
        communityId,
        authorId,
        title: title.trim(),
        content: content.trim(),
      },
    });
  }

  async createDiscussion(communityId: string, authorId: string, title: string, content: string) {
    const isMember = await this.prisma.communityMember.findUnique({
      where: { communityId_userId: { communityId, userId: authorId } },
    });
    if (!isMember) throw new ForbiddenException('Must be a member to participate in discussions.');

    return await this.prisma.communityDiscussion.create({
      data: {
        communityId,
        authorId,
        title: title.trim(),
        content: content.trim(),
      },
    });
  }

  async getDiscussions(communityId: string) {
    return await this.prisma.communityDiscussion.findMany({
      where: { communityId },
      include: {
        replies: {
          take: 3,
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { replies: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
