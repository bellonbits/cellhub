import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiCookieAuth } from '@nestjs/swagger';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SystemRole } from '../../shared/constants/roles.constants';
import { ModerationService } from './moderation.service';
import { ModerationQueueService } from './moderation-queue.service';
import { ModerationActionsService } from './moderation-actions.service';
import { ReportingService } from './reporting.service';
import { ApplyModerationActionDto } from './dto/moderation.dto';
import { ModerationQueueStatus, ReportStatus } from '@prisma/client';

@ApiTags('Admin Moderation')
@ApiCookieAuth('cellhub_session')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(SystemRole.SUPER_ADMIN, SystemRole.ADMIN, SystemRole.MODERATOR)
@Controller('admin/moderation')
export class ModerationController {
  constructor(
    private readonly moderationService: ModerationService,
    private readonly queueService: ModerationQueueService,
    private readonly actionsService: ModerationActionsService,
    private readonly reportingService: ReportingService,
  ) {}

  @Get('queue')
  @ApiOperation({ summary: 'List pending moderation queue items' })
  async getQueue(
    @Query('status') status?: ModerationQueueStatus,
    @Query('category') category?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return await this.queueService.getQueue({ status, category, page, limit });
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get moderation overview statistics' })
  async getStatistics() {
    return await this.queueService.getStatistics();
  }

  @Get('reports')
  @ApiOperation({ summary: 'List user submitted reports for moderation' })
  async getReports(@Query('status') status?: ReportStatus) {
    return await this.reportingService.getAllReports(status);
  }

  @Get(':contentId')
  @ApiOperation({ summary: 'Get content details for moderation review' })
  async getContentDetails(@Param('contentId') contentId: string) {
    return await this.moderationService.getContentDetails(contentId);
  }

  @Post(':contentId/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve content from moderation queue' })
  async approveContent(
    @Param('contentId') contentId: string,
    @CurrentUser('id') moderatorId: string,
  ) {
    return await this.moderationService.approveContent(contentId, moderatorId);
  }

  @Post(':contentId/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject content and remove from public feeds' })
  async rejectContent(
    @Param('contentId') contentId: string,
    @CurrentUser('id') moderatorId: string,
    @Body('reason') reason: string,
  ) {
    return await this.moderationService.rejectContent(contentId, moderatorId, reason || 'Policy violation');
  }

  @Post(':contentId/escalate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Escalate content for senior moderator review' })
  async escalateContent(
    @Param('contentId') contentId: string,
    @CurrentUser('id') moderatorId: string,
  ) {
    return await this.moderationService.escalateContent(contentId, moderatorId);
  }

  @Post(':contentId/quarantine')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Quarantine dangerous or exploitative content' })
  async quarantineContent(
    @Param('contentId') contentId: string,
    @CurrentUser('id') moderatorId: string,
    @Body('reason') reason: string,
  ) {
    return await this.moderationService.quarantineContent(contentId, moderatorId, reason || 'Dangerous content');
  }

  @Post(':contentId/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restore rejected content' })
  async restoreContent(
    @Param('contentId') contentId: string,
    @CurrentUser('id') moderatorId: string,
    @Body('entityType') entityType: string,
  ) {
    return await this.actionsService.restoreContent(contentId, entityType || 'POST', moderatorId);
  }

  @Post('action')
  @ApiOperation({ summary: 'Apply progressive sanction (warning, suspension, ban)' })
  async applyAction(
    @CurrentUser('id') moderatorId: string,
    @Body() dto: ApplyModerationActionDto,
  ) {
    return await this.actionsService.applyAction(moderatorId, dto);
  }
}
