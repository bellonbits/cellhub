import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { ChatRequestDto } from './dto/chat.dto';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('AI Companion')
@Controller('ai')
@UseGuards(SessionAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Public()
  @Post('chat')
  @ApiOperation({ summary: 'Chat with CellHub AI Companion' })
  async chat(@Body() dto: ChatRequestDto) {
    const reply = await this.aiService.generateResponse(dto.message, dto.history || []);
    return {
      reply,
      model: 'CellHub AI',
    };
  }
}
