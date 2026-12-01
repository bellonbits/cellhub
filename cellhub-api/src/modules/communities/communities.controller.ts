import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CommunitiesService, CreateCommunityDto } from './communities.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Communities')
@Controller('communities')
@UseGuards(SessionAuthGuard)
export class CommunitiesController {
  constructor(private readonly communitiesService: CommunitiesService) {}

  @Get()
  @ApiOperation({ summary: 'List all communities' })
  async listCommunities(@CurrentUser('id') userId: string) {
    return await this.communitiesService.listCommunities(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new fellowship community' })
  async createCommunity(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateCommunityDto,
  ) {
    return await this.communitiesService.createCommunity(userId, dto);
  }

  @Get(':communityId')
  @ApiOperation({ summary: 'Get community details by ID or slug' })
  async getCommunity(
    @Param('communityId') communityId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.communitiesService.getCommunityByIdOrSlug(communityId, userId);
  }

  @Post(':communityId/join')
  @ApiOperation({ summary: 'Join community' })
  async joinCommunity(
    @Param('communityId') communityId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.communitiesService.joinCommunity(communityId, userId);
  }

  @Post(':communityId/leave')
  @ApiOperation({ summary: 'Leave community' })
  async leaveCommunity(
    @Param('communityId') communityId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.communitiesService.leaveCommunity(communityId, userId);
  }

  @Get(':communityId/members')
  @ApiOperation({ summary: 'Get community members' })
  async getMembers(@Param('communityId') communityId: string) {
    return await this.communitiesService.getMembers(communityId);
  }

  @Post(':communityId/announcements')
  @ApiOperation({ summary: 'Publish community announcement (Leader/Mod)' })
  async postAnnouncement(
    @Param('communityId') communityId: string,
    @CurrentUser('id') userId: string,
    @Body('title') title: string,
    @Body('content') content: string,
  ) {
    return await this.communitiesService.postAnnouncement(communityId, userId, title, content);
  }

  @Get(':communityId/discussions')
  @ApiOperation({ summary: 'Get community discussions' })
  async getDiscussions(@Param('communityId') communityId: string) {
    return await this.communitiesService.getDiscussions(communityId);
  }

  @Post(':communityId/discussions')
  @ApiOperation({ summary: 'Start a new community discussion' })
  async createDiscussion(
    @Param('communityId') communityId: string,
    @CurrentUser('id') userId: string,
    @Body('title') title: string,
    @Body('content') content: string,
  ) {
    return await this.communitiesService.createDiscussion(communityId, userId, title, content);
  }
}
