import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';

export interface UpdateProfileDto {
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  location?: string;
  church?: string;
  cellRole?: string;
  favoriteVerse?: string;
  testimony?: string;
  isPrivate?: boolean;
  allowDirectMessages?: boolean;
  allowPrayerRequests?: boolean;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getUserById(targetUserId: string, currentUserId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: targetUserId },
      include: {
        profile: true,
        userRoles: { include: { role: true } },
        _count: {
          select: { followers: true, following: true, posts: true },
        },
      },
    });

    if (!user || user.deletedAt) throw new NotFoundException('User not found');

    // Check blocking relationship
    if (currentUserId && currentUserId !== targetUserId) {
      const isBlocked = await this.prisma.userBlock.findFirst({
        where: {
          OR: [
            { blockerId: currentUserId, blockedId: targetUserId },
            { blockerId: targetUserId, blockedId: currentUserId },
          ],
        },
      });
      if (isBlocked) throw new ForbiddenException('User profile is unavailable.');
    }

    return {
      id: user.id,
      username: user.username,
      profile: user.profile,
      roles: user.userRoles.map((r) => r.role.name),
      stats: user._count,
    };
  }

  async getProfileByUsername(username: string, currentUserId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: {
        profile: true,
        userRoles: { include: { role: true } },
        _count: {
          select: { followers: true, following: true, posts: true },
        },
      },
    });

    if (!user || user.deletedAt) throw new NotFoundException('Profile not found');

    let isFollowing = false;
    if (currentUserId && currentUserId !== user.id) {
      const follow = await this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUserId,
            followingId: user.id,
          },
        },
      });
      isFollowing = !!follow;
    }

    return {
      id: user.id,
      username: user.username,
      profile: user.profile,
      roles: user.userRoles.map((r) => r.role.name),
      stats: user._count,
      isFollowing,
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const profile = await this.prisma.profile.update({
      where: { userId },
      data: dto,
    });
    return profile;
  }

  async toggleFollow(followerId: string, targetUserId: string) {
    if (followerId === targetUserId) {
      throw new BadRequestException('You cannot follow your own account.');
    }

    const existing = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId: targetUserId,
        },
      },
    });

    if (existing) {
      await this.prisma.follow.delete({
        where: {
          followerId_followingId: {
            followerId,
            followingId: targetUserId,
          },
        },
      });
      return { following: false, message: 'Unfollowed successfully' };
    } else {
      await this.prisma.follow.create({
        data: {
          followerId,
          followingId: targetUserId,
        },
      });
      return { following: true, message: 'Followed successfully' };
    }
  }

  async toggleBlock(blockerId: string, blockedId: string, reason?: string) {
    if (blockerId === blockedId) {
      throw new BadRequestException('You cannot block yourself.');
    }

    const existing = await this.prisma.userBlock.findUnique({
      where: {
        blockerId_blockedId: { blockerId, blockedId },
      },
    });

    if (existing) {
      await this.prisma.userBlock.delete({
        where: { blockerId_blockedId: { blockerId, blockedId } },
      });
      return { blocked: false, message: 'User unblocked' };
    } else {
      await this.prisma.$transaction([
        this.prisma.userBlock.create({
          data: { blockerId, blockedId, reason },
        }),
        // Clean any existing follow relationship in both directions
        this.prisma.follow.deleteMany({
          where: {
            OR: [
              { followerId: blockerId, followingId: blockedId },
              { followerId: blockedId, followingId: blockerId },
            ],
          },
        }),
      ]);
      return { blocked: true, message: 'User blocked' };
    }
  }

  async searchUsers(query: string, currentUserId?: string) {
    if (!query || query.trim().length < 2) return [];

    const users = await this.prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        deletedAt: null,
        OR: [
          { username: { contains: query, mode: 'insensitive' } },
          { profile: { displayName: { contains: query, mode: 'insensitive' } } },
          { profile: { church: { contains: query, mode: 'insensitive' } } },
        ],
      },
      include: { profile: true },
      take: 20,
    });

    return users.map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.profile?.displayName || u.username,
      avatarUrl: u.profile?.avatarUrl,
      church: u.profile?.church,
      cellRole: u.profile?.cellRole,
    }));
  }
}
