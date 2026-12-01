import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ReportingService } from './reporting.service';
import { AppealsService } from './appeals.service';
import { CreateReportDto, CreateAppealDto } from './dto/moderation.dto';

@ApiTags('Reports & Appeals')
@ApiCookieAuth('cellhub_session')
@UseGuards(SessionAuthGuard)
@Controller()
export class ReportsController {
  constructor(
    private readonly reportingService: ReportingService,
    private readonly appealsService: AppealsService,
  ) {}

  @Post('reports')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit a report against inappropriate content or user' })
  async submitReport(
    @CurrentUser('id') reporterId: string,
    @Body() dto: CreateReportDto,
  ) {
    return await this.reportingService.submitReport(reporterId, dto);
  }

  @Get('reports/my-reports')
  @ApiOperation({ summary: 'Get reports submitted by current user' })
  async getMyReports(@CurrentUser('id') reporterId: string) {
    return await this.reportingService.getMyReports(reporterId);
  }

  @Get('reports/:reportId')
  @ApiOperation({ summary: 'Get details of a submitted report' })
  async getReportById(
    @Param('reportId') reportId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.reportingService.getReportById(reportId, userId);
  }

  @Post('moderation/appeals')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit an appeal against a moderation decision' })
  async submitAppeal(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateAppealDto,
  ) {
    return await this.appealsService.submitAppeal(userId, dto);
  }

  @Get('moderation/appeals/:appealId')
  @ApiOperation({ summary: 'Get appeal status and notes' })
  async getAppealById(
    @Param('appealId') appealId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.appealsService.getAppealById(appealId, userId);
  }
}
