import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrayerService, CreatePrayerRequestDto, AnsweredTestimonyDto } from './prayer.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Prayer Wall & Prayer Partners')
@Controller()
@UseGuards(SessionAuthGuard)
export class PrayerController {
  constructor(private readonly prayerService: PrayerService) {}

  @Get('prayer/requests')
  @ApiOperation({ summary: 'Get public prayer requests' })
  async getRequests(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return await this.prayerService.getRequests(userId, category);
  }

  @Post('prayer/requests')
  @ApiOperation({ summary: 'Submit a new prayer request' })
  async createRequest(
    @CurrentUser('id') userId: string,
    @Body() dto: CreatePrayerRequestDto,
  ) {
    return await this.prayerService.createRequest(userId, dto);
  }

  @Get('prayer/my-requests')
  @ApiOperation({ summary: 'Get current user submitted prayer requests' })
  async getMyRequests(@CurrentUser('id') userId: string) {
    return await this.prayerService.getMyRequests(userId);
  }

  @Get('prayer/my-prayers')
  @ApiOperation({ summary: 'Get prayer requests user has prayed for / supported' })
  async getMyPrayers(@CurrentUser('id') userId: string) {
    return await this.prayerService.getMySupportedPrayers(userId);
  }

  @Get('prayer/requests/:requestId')
  @ApiOperation({ summary: 'Get details of a prayer request' })
  async getRequest(
    @Param('requestId') requestId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.prayerService.getRequestById(requestId, userId);
  }

  @Post('prayer/requests/:requestId/support')
  @ApiOperation({ summary: 'Stand in prayer ("I prayed for this")' })
  async supportPrayer(
    @Param('requestId') requestId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.prayerService.supportPrayer(requestId, userId);
  }

  @Delete('prayer/requests/:requestId/support')
  @ApiOperation({ summary: 'Remove prayer support' })
  async removeSupport(
    @Param('requestId') requestId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.prayerService.removeSupport(requestId, userId);
  }

  @Post('prayer/requests/:requestId/comments')
  @ApiOperation({ summary: 'Add encouragement comment to prayer request' })
  async addComment(
    @Param('requestId') requestId: string,
    @CurrentUser('id') userId: string,
    @Body('content') content: string,
  ) {
    return await this.prayerService.addComment(requestId, userId, content);
  }

  @Post('prayer/requests/:requestId/updates')
  @ApiOperation({ summary: 'Add an update to active prayer request' })
  async addUpdate(
    @Param('requestId') requestId: string,
    @CurrentUser('id') userId: string,
    @Body('content') content: string,
  ) {
    return await this.prayerService.addUpdate(requestId, userId, content);
  }

  @Post('prayer/requests/:requestId/answered')
  @ApiOperation({ summary: 'Record answered prayer testimony' })
  async markAnswered(
    @Param('requestId') requestId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: AnsweredTestimonyDto,
  ) {
    return await this.prayerService.markAnswered(requestId, userId, dto);
  }

  // ===============================
  // PRAYER PARTNERS ENDPOINTS
  // ===============================

  @Get('prayer-partners/discover')
  @ApiOperation({ summary: 'Discover potential prayer partners' })
  async discoverPartners(@CurrentUser('id') userId: string) {
    return await this.prayerService.discoverPartners(userId);
  }

  @Post('prayer-partners/requests')
  @ApiOperation({ summary: 'Send a prayer partner connection request' })
  async requestPartner(
    @CurrentUser('id') requesterId: string,
    @Body('receiverId') receiverId: string,
  ) {
    return await this.prayerService.requestPartner(requesterId, receiverId);
  }

  @Patch('prayer-partners/requests/:requestId')
  @ApiOperation({ summary: 'Accept or decline prayer partner request' })
  async respondToRequest(
    @Param('requestId') requestId: string,
    @CurrentUser('id') userId: string,
    @Body('accept') accept: boolean,
  ) {
    return await this.prayerService.respondToPartnerRequest(userId, requestId, accept);
  }

  @Get('prayer-partners/connections')
  @ApiOperation({ summary: 'Get active prayer partner connections' })
  async getConnections(@CurrentUser('id') userId: string) {
    return await this.prayerService.getActiveConnections(userId);
  }

  @Patch('prayer-partners/preferences')
  @ApiOperation({ summary: 'Update prayer partner matching preferences' })
  async updatePreferences(
    @CurrentUser('id') userId: string,
    @Body() data: any,
  ) {
    return await this.prayerService.updatePreferences(userId, data);
  }
}
