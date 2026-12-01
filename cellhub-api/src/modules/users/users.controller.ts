import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { UsersService, UpdateProfileDto } from './users.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Users & Profiles')
@Controller()
@UseGuards(SessionAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Public()
  @Get('users/search')
  @ApiOperation({ summary: 'Search active users by username or church' })
  async searchUsers(
    @Query('q') query: string,
    @CurrentUser('id') currentUserId: string,
  ) {
    return await this.usersService.searchUsers(query, currentUserId);
  }

  @Get('users/:userId')
  @ApiOperation({ summary: 'Get user details by ID' })
  async getUser(
    @Param('userId') userId: string,
    @CurrentUser('id') currentUserId: string,
  ) {
    return await this.usersService.getUserById(userId, currentUserId);
  }

  @Get('profiles/me')
  @ApiOperation({ summary: 'Get current user profile' })
  async getMyProfile(@CurrentUser('id') userId: string) {
    return await this.usersService.getUserById(userId, userId);
  }

  @Patch('profiles/me')
  @ApiOperation({ summary: 'Update current user profile' })
  async updateMyProfile(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return await this.usersService.updateProfile(userId, dto);
  }

  @Public()
  @Get('profiles/:username')
  @ApiOperation({ summary: 'Get public profile by username' })
  async getProfile(
    @Param('username') username: string,
    @CurrentUser('id') currentUserId: string,
  ) {
    return await this.usersService.getProfileByUsername(username, currentUserId);
  }

  @Post('users/:userId/follow')
  @ApiOperation({ summary: 'Follow or unfollow user' })
  async toggleFollow(
    @Param('userId') targetUserId: string,
    @CurrentUser('id') currentUserId: string,
  ) {
    return await this.usersService.toggleFollow(currentUserId, targetUserId);
  }

  @Post('users/:userId/block')
  @ApiOperation({ summary: 'Block or unblock user' })
  async toggleBlock(
    @Param('userId') targetUserId: string,
    @CurrentUser('id') currentUserId: string,
    @Body('reason') reason?: string,
  ) {
    return await this.usersService.toggleBlock(currentUserId, targetUserId, reason);
  }
}
