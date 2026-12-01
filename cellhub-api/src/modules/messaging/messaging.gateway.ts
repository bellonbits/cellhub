import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger, UseFilters } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { SessionService } from '../sessions/session.service';
import { MessagingService } from './messaging.service';
import { PrismaService } from '../../infrastructure/database/prisma.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/realtime',
})
export class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(MessagingGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly sessionService: SessionService,
    private readonly messagingService: MessagingService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Authenticates incoming WebSocket connection using session cookie.
   */
  async handleConnection(client: Socket) {
    try {
      const rawCookie = client.handshake.headers.cookie;
      if (!rawCookie) {
        this.logger.warn(`Rejected unauthenticated socket connection: No cookie found.`);
        client.disconnect();
        return;
      }

      // Parse cellhub_session cookie
      const match = rawCookie.match(/cellhub_session=([^;]+)/);
      const sessionToken = match ? match[1] : null;

      if (!sessionToken) {
        this.logger.warn(`Rejected socket connection: Session cookie missing.`);
        client.disconnect();
        return;
      }

      const { user, session } = await this.sessionService.validateSession(sessionToken);
      client.data.user = user;
      client.data.sessionId = session.sessionId;

      // Join user personal notification channel
      client.join(`user:${user.id}`);
      this.logger.log(`Socket authenticated for user: ${user.username} (${user.id})`);
    } catch (err) {
      this.logger.warn(`Socket authentication error: ${err.message}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    if (client.data.user) {
      this.logger.log(`Socket disconnected for user: ${client.data.user.username}`);
    }
  }

  /**
   * Join a specific conversation room.
   * STRICT SECURITY: Validates database participant membership before allowing join.
   */
  @SubscribeMessage('conversation:join')
  async handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const user = client.data.user;
    if (!user) return { error: 'Unauthorized' };

    const isParticipant = await this.prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId: data.conversationId,
          userId: user.id,
        },
      },
    });

    if (!isParticipant) {
      this.logger.warn(`Unauthorized room join attempt by user ${user.id} for conversation ${data.conversationId}`);
      return { error: 'Forbidden. You are not a participant in this conversation.' };
    }

    client.join(`conversation:${data.conversationId}`);
    return { joined: true, conversationId: data.conversationId };
  }

  /**
   * Leave a conversation room.
   */
  @SubscribeMessage('conversation:leave')
  handleLeaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    client.leave(`conversation:${data.conversationId}`);
    return { left: true };
  }

  /**
   * Send a real-time message via socket.
   */
  @SubscribeMessage('message:send')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string; content: string; messageType?: any; replyToId?: string },
  ) {
    const user = client.data.user;
    if (!user) return { error: 'Unauthorized' };

    try {
      const message = await this.messagingService.sendMessage(data.conversationId, user.id, {
        content: data.content,
        messageType: data.messageType,
        replyToId: data.replyToId,
      });

      // Broadcast to room
      this.server.to(`conversation:${data.conversationId}`).emit('message:new', message);

      return { success: true, message };
    } catch (err) {
      return { error: err.message };
    }
  }

  /**
   * Typing indicators.
   */
  @SubscribeMessage('typing:start')
  handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const user = client.data.user;
    if (user) {
      client.to(`conversation:${data.conversationId}`).emit('typing:status', {
        userId: user.id,
        username: user.username,
        isTyping: true,
      });
    }
  }

  @SubscribeMessage('typing:stop')
  handleTypingStop(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const user = client.data.user;
    if (user) {
      client.to(`conversation:${data.conversationId}`).emit('typing:status', {
        userId: user.id,
        username: user.username,
        isTyping: false,
      });
    }
  }
}
