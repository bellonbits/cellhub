import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MessagingService, CreateConversationDto, SendMessageDto } from './messaging.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Messaging & Direct Fellowship')
@Controller('messages')
@UseGuards(SessionAuthGuard)
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @Get('conversations')
  @ApiOperation({ summary: 'List user conversations' })
  async listConversations(@CurrentUser('id') userId: string) {
    return await this.messagingService.listConversations(userId);
  }

  @Post('conversations')
  @ApiOperation({ summary: 'Start a direct or group conversation' })
  async createConversation(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateConversationDto,
  ) {
    return await this.messagingService.createConversation(userId, dto);
  }

  @Get('conversations/:conversationId')
  @ApiOperation({ summary: 'Get conversation details and participants' })
  async getConversation(
    @Param('conversationId') conversationId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.messagingService.getConversation(conversationId, userId);
  }

  @Get('conversations/:conversationId/messages')
  @ApiOperation({ summary: 'Get paginated message history' })
  async getMessages(
    @Param('conversationId') conversationId: string,
    @CurrentUser('id') userId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ) {
    return await this.messagingService.getMessages(conversationId, userId, cursor, limit ? +limit : 50);
  }

  @Post('conversations/:conversationId/messages')
  @ApiOperation({ summary: 'Send a message into conversation' })
  async sendMessage(
    @Param('conversationId') conversationId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SendMessageDto,
  ) {
    return await this.messagingService.sendMessage(conversationId, userId, dto);
  }

  @Post(':messageId/reactions')
  @ApiOperation({ summary: 'Add Christian emoji reaction to message' })
  async reactToMessage(
    @Param('messageId') messageId: string,
    @CurrentUser('id') userId: string,
    @Body('emoji') emoji: string,
  ) {
    return await this.messagingService.reactToMessage(messageId, userId, emoji);
  }

  @Post(':messageId/read')
  @ApiOperation({ summary: 'Mark message as read' })
  async markRead(
    @Param('messageId') messageId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.messagingService.markAsRead(messageId, userId);
  }
}
