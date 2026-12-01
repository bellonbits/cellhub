import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { ConversationType, MessageType, MemberRole } from '@prisma/client';

export interface CreateConversationDto {
  participantId?: string; // For 1-on-1 direct message
  participantIds?: string[]; // For group
  title?: string;
  initialMessage?: string;
}

export interface SendMessageDto {
  content: string;
  messageType?: MessageType;
  replyToId?: string;
}

@Injectable()
export class MessagingService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists conversations the user participates in with last message and unread count.
   */
  async listConversations(userId: string) {
    const participants = await this.prisma.conversationParticipant.findMany({
      where: { userId },
      include: {
        conversation: {
          include: {
            participants: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    profile: { select: { displayName: true, avatarUrl: true } },
                  },
                },
              },
            },
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        },
      },
      orderBy: { conversation: { lastMessageAt: 'desc' } },
    });

    return participants.map((p) => {
      const conv = p.conversation;
      const otherParticipant = conv.participants.find((part) => part.userId !== userId);
      return {
        id: conv.id,
        type: conv.type,
        title: conv.title || otherParticipant?.user.profile?.displayName || otherParticipant?.user.username || 'Direct Message',
        avatarUrl: otherParticipant?.user.profile?.avatarUrl,
        otherUser: otherParticipant?.user,
        lastMessage: conv.messages[0] || null,
        lastMessageAt: conv.lastMessageAt,
        isMuted: p.isMuted,
      };
    });
  }

  /**
   * Starts a new direct or group conversation.
   */
  async createConversation(userId: string, dto: CreateConversationDto) {
    // If direct 1-on-1, check if conversation already exists
    if (dto.participantId) {
      if (dto.participantId === userId) {
        throw new BadRequestException('Cannot start direct conversation with yourself.');
      }

      // Check existing direct conversation
      const existing = await this.prisma.conversation.findFirst({
        where: {
          type: ConversationType.DIRECT,
          AND: [
            { participants: { some: { userId } } },
            { participants: { some: { userId: dto.participantId } } },
          ],
        },
        include: {
          participants: { include: { user: { include: { profile: true } } } },
        },
      });

      if (existing) {
        if (dto.initialMessage) {
          await this.sendMessage(existing.id, userId, { content: dto.initialMessage });
        }
        return existing;
      }
    }

    const targetUserIds = dto.participantId
      ? [userId, dto.participantId]
      : Array.from(new Set([userId, ...(dto.participantIds || [])]));

    const conv = await this.prisma.$transaction(async (tx) => {
      const newConv = await tx.conversation.create({
        data: {
          type: targetUserIds.length > 2 ? ConversationType.GROUP : ConversationType.DIRECT,
          title: dto.title,
          participants: {
            create: targetUserIds.map((uid) => ({
              userId: uid,
              role: uid === userId ? MemberRole.LEADER : MemberRole.MEMBER,
            })),
          },
        },
        include: {
          participants: { include: { user: { include: { profile: true } } } },
        },
      });

      if (dto.initialMessage) {
        await tx.message.create({
          data: {
            conversationId: newConv.id,
            senderId: userId,
            content: dto.initialMessage.trim(),
          },
        });
      }

      return newConv;
    });

    return conv;
  }

  /**
   * Gets conversation details with participant validation.
   */
  async getConversation(conversationId: string, userId: string) {
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });

    if (!participant) {
      throw new ForbiddenException('Access denied. You are not a participant in this conversation.');
    }

    return await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                profile: { select: { displayName: true, avatarUrl: true, church: true, cellRole: true } },
              },
            },
          },
        },
      },
    });
  }

  /**
   * Retrieves paginated messages for a conversation.
   */
  async getMessages(conversationId: string, userId: string, cursor?: string, limit: number = 50) {
    // Enforce participant authorization
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });

    if (!participant) {
      throw new ForbiddenException('Access denied. You cannot read messages from this conversation.');
    }

    const messages = await this.prisma.message.findMany({
      where: { conversationId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
        reactions: true,
        readReceipts: true,
      },
    });

    const hasMore = messages.length > limit;
    const items = hasMore ? messages.slice(0, limit) : messages;
    const nextCursor = hasMore ? items[items.length - 1].id : undefined;

    // Update lastReadAt for participant
    await this.prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { lastReadAt: new Date() },
    });

    return {
      items: items.reverse(), // Chronological order
      meta: { cursor: nextCursor, hasMore, limit },
    };
  }

  /**
   * Sends a message into an authenticated conversation.
   */
  async sendMessage(conversationId: string, senderId: string, dto: SendMessageDto) {
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId: senderId } },
    });

    if (!participant) {
      throw new ForbiddenException('You cannot send messages to a conversation you do not belong to.');
    }

    if (!dto.content || dto.content.trim().length === 0) {
      throw new BadRequestException('Message content cannot be empty.');
    }

    const now = new Date();

    const [message] = await this.prisma.$transaction([
      this.prisma.message.create({
        data: {
          conversationId,
          senderId,
          content: dto.content.trim(),
          messageType: dto.messageType || MessageType.TEXT,
          replyToId: dto.replyToId,
        },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              profile: { select: { displayName: true, avatarUrl: true } },
            },
          },
          reactions: true,
        },
      }),
      this.prisma.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: now },
      }),
    ]);

    return message;
  }

  /**
   * Adds an emoji reaction to a message (e.g. Christian fellowship emojis 🙏, ❤️, ✨).
   */
  async reactToMessage(messageId: string, userId: string, emoji: string) {
    const msg = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!msg) throw new NotFoundException('Message not found');

    // Verify user is in conversation
    const isParticipant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId: msg.conversationId, userId } },
    });

    if (!isParticipant) throw new ForbiddenException('Cannot react to private messages.');

    return await this.prisma.messageReaction.upsert({
      where: { messageId_userId_emoji: { messageId, userId, emoji } },
      create: { messageId, userId, emoji },
      update: {},
    });
  }

  /**
   * Marks a message as read.
   */
  async markAsRead(messageId: string, userId: string) {
    const msg = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!msg) throw new NotFoundException('Message not found');

    return await this.prisma.messageReadReceipt.upsert({
      where: { messageId_userId: { messageId, userId } },
      create: { messageId, userId, readAt: new Date() },
      update: { readAt: new Date() },
    });
  }
}
