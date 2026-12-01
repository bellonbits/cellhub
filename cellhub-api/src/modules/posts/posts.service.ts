import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ContentVisibility, ReactionType, ModerationDecision, ModerationLifecycleStatus } from '@prisma/client';
import { ModerationEngineService } from '../moderation/moderation-engine.service';

export interface CreatePostDto {
  content: string;
  scriptureRef?: string;
  scriptureText?: string;
  visibility?: ContentVisibility;
  communityId?: string;
  cellId?: string;
}

export interface CreateCommentDto {
  content: string;
  parentId?: string;
}

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly moderationEngine: ModerationEngineService,
  ) {}

  async createPost(authorId: string, dto: CreatePostDto) {
    if (!dto.content || dto.content.trim().length === 0) {
      throw new BadRequestException('Post content cannot be empty.');
    }

    // Automated Christian Safety & Content Moderation Check
    const modResult = await this.moderationEngine.evaluateContent({
      entityType: 'POST',
      content: dto.content,
      authorId,
    });

    if (modResult.decision === ModerationDecision.REJECTED) {
      throw new BadRequestException(
        `Post rejected: Content violates Christian community standards (${modResult.reasons.join('; ')}).`,
      );
    }

    // If posting to cell or community, verify membership
    if (dto.communityId) {
      const isMember = await this.prisma.communityMember.findUnique({
        where: { communityId_userId: { communityId: dto.communityId, userId: authorId } },
      });
      if (!isMember) throw new ForbiddenException('You must be a member of this community to post.');
    }

    if (dto.cellId) {
      const isMember = await this.prisma.cellMember.findUnique({
        where: { cellId_userId: { cellId: dto.cellId, userId: authorId } },
      });
      if (!isMember) throw new ForbiddenException('You must be a member of this cell to post.');
    }

    const post = await this.prisma.post.create({
      data: {
        authorId,
        content: dto.content.trim(),
        scriptureRef: dto.scriptureRef,
        scriptureText: dto.scriptureText,
        visibility: dto.visibility || ContentVisibility.PUBLIC,
        moderationStatus: modResult.lifecycleStatus,
        communityId: dto.communityId,
        cellId: dto.cellId,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatarUrl: true,
                church: true,
                cellRole: true,
              },
            },
          },
        },
      },
    });

    return post;
  }

  async getPostById(postId: string, currentUserId?: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId, deletedAt: null },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatarUrl: true,
                church: true,
                cellRole: true,
              },
            },
          },
        },
        _count: {
          select: { comments: true, reactions: true, bookmarks: true },
        },
        reactions: currentUserId ? { where: { userId: currentUserId } } : false,
        bookmarks: currentUserId ? { where: { userId: currentUserId } } : false,
      },
    });

    if (!post) throw new NotFoundException('Post not found');

    // Check visibility authorization
    if (post.visibility === ContentVisibility.CELL && post.cellId && currentUserId) {
      const isCellMember = await this.prisma.cellMember.findUnique({
        where: { cellId_userId: { cellId: post.cellId, userId: currentUserId } },
      });
      if (!isCellMember && post.authorId !== currentUserId) {
        throw new ForbiddenException('This post is visible only to cell group members.');
      }
    }

    return {
      ...post,
      userReaction: post.reactions?.[0]?.type || null,
      isBookmarked: (post.bookmarks?.length || 0) > 0,
    };
  }

  async deletePost(postId: string, userId: string, isModerator: boolean = false) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found');

    if (post.authorId !== userId && !isModerator) {
      throw new ForbiddenException('You can only delete your own posts.');
    }

    await this.prisma.post.update({
      where: { id: postId },
      data: { deletedAt: new Date() },
    });

    return { message: 'Post deleted successfully' };
  }

  async getFeed(userId: string, type: 'all' | 'following' | 'discover' = 'all', cursor?: string, limit: number = 20) {
    let whereClause: any = {
      deletedAt: null,
      moderationStatus: ModerationLifecycleStatus.APPROVED,
    };

    if (type === 'following') {
      const follows = await this.prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });
      const followingIds = follows.map((f) => f.followingId);
      whereClause = {
        deletedAt: null,
        moderationStatus: ModerationLifecycleStatus.APPROVED,
        authorId: { in: [...followingIds, userId] },
      };
    } else if (type === 'discover') {
      whereClause = {
        deletedAt: null,
        moderationStatus: ModerationLifecycleStatus.APPROVED,
        visibility: ContentVisibility.PUBLIC,
      };
    }

    const posts = await this.prisma.post.findMany({
      where: whereClause,
      take: limit + 1,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatarUrl: true,
                church: true,
                cellRole: true,
              },
            },
          },
        },
        _count: {
          select: { comments: true, reactions: true, bookmarks: true },
        },
        reactions: { where: { userId } },
        bookmarks: { where: { userId } },
      },
    });

    const hasMore = posts.length > limit;
    const items = hasMore ? posts.slice(0, limit) : posts;
    const nextCursor = hasMore ? items[items.length - 1].id : undefined;

    return {
      items: items.map((p) => ({
        ...p,
        userReaction: p.reactions?.[0]?.type || null,
        isBookmarked: (p.bookmarks?.length || 0) > 0,
      })),
      meta: {
        cursor: nextCursor,
        hasMore,
        limit,
      },
    };
  }

  async reactToPost(postId: string, userId: string, type: ReactionType = ReactionType.AMEN) {
    const post = await this.prisma.post.findUnique({ where: { id: postId, deletedAt: null } });
    if (!post) throw new NotFoundException('Post not found');

    const reaction = await this.prisma.postReaction.upsert({
      where: { postId_userId: { postId, userId } },
      create: { postId, userId, type },
      update: { type },
    });

    return reaction;
  }

  async removeReaction(postId: string, userId: string) {
    await this.prisma.postReaction.deleteMany({
      where: { postId, userId },
    });
    return { message: 'Reaction removed' };
  }

  async toggleBookmark(postId: string, userId: string) {
    const existing = await this.prisma.bookmark.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    if (existing) {
      await this.prisma.bookmark.delete({
        where: { postId_userId: { postId, userId } },
      });
      return { bookmarked: false, message: 'Bookmark removed' };
    } else {
      await this.prisma.bookmark.create({
        data: { postId, userId },
      });
      return { bookmarked: true, message: 'Post bookmarked' };
    }
  }

  async addComment(postId: string, authorId: string, dto: CreateCommentDto) {
    const post = await this.prisma.post.findUnique({ where: { id: postId, deletedAt: null } });
    if (!post) throw new NotFoundException('Post not found');

    const modResult = await this.moderationEngine.evaluateContent({
      entityType: 'COMMENT',
      content: dto.content,
      authorId,
    });

    if (modResult.decision === ModerationDecision.REJECTED) {
      throw new BadRequestException(
        `Comment rejected: Violates Christian safety guidelines (${modResult.reasons.join('; ')}).`,
      );
    }

    const comment = await this.prisma.comment.create({
      data: {
        postId,
        authorId,
        content: dto.content.trim(),
        parentId: dto.parentId,
        moderationStatus: modResult.lifecycleStatus,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: { displayName: true, avatarUrl: true },
            },
          },
        },
      },
    });

    return comment;
  }

  async getComments(postId: string) {
    return await this.prisma.comment.findMany({
      where: { postId, deletedAt: null, parentId: null },
      orderBy: { createdAt: 'asc' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
        replies: {
          where: { deletedAt: null },
          include: {
            author: {
              select: {
                id: true,
                username: true,
                profile: { select: { displayName: true, avatarUrl: true } },
              },
            },
          },
        },
        _count: { select: { reactions: true } },
      },
    });
  }

  async deleteComment(commentId: string, userId: string, isModerator: boolean = false) {
    const comment = await this.prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) throw new NotFoundException('Comment not found');

    if (comment.authorId !== userId && !isModerator) {
      throw new ForbiddenException('Cannot delete comment belonging to another user.');
    }

    await this.prisma.comment.update({
      where: { id: commentId },
      data: { deletedAt: new Date() },
    });

    return { message: 'Comment deleted' };
  }
}
