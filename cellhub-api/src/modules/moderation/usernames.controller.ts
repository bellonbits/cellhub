import {
  Controller,
  Get,
  Patch,
  Query,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UsernameModerationService } from './username-moderation.service';
import { UpdateUsernameDto } from './dto/moderation.dto';
import { FastifyRequest } from 'fastify';

@ApiTags('Usernames & Identity')
@Controller()
export class UsernamesController {
  constructor(private readonly usernameService: UsernameModerationService) {}

  @Public()
  @Get('usernames/rules')
  @ApiOperation({ summary: 'Get username formatting and availability rules' })
  getUsernameRules() {
    return this.usernameService.getUsernameRules();
  }

  @Public()
  @Get('usernames/availability')
  @ApiOperation({ summary: 'Check username availability and format validity' })
  async checkAvailability(@Query('username') username: string) {
    return await this.usernameService.checkAvailability(username || '');
  }

  @ApiCookieAuth('cellhub_session')
  @UseGuards(SessionAuthGuard)
  @Patch('profiles/me/username')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change current user username (with cooldown & audit)' })
  async changeUsername(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateUsernameDto,
    @Req() req: FastifyRequest,
  ) {
    const ip = req.ip;
    return await this.usernameService.changeUsername(userId, dto.newUsername, ip);
  }

  @ApiCookieAuth('cellhub_session')
  @UseGuards(SessionAuthGuard)
  @Patch('usernames/me')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Alias endpoint to change current user username' })
  async changeUsernameAlias(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateUsernameDto,
    @Req() req: FastifyRequest,
  ) {
    const ip = req.ip;
    return await this.usernameService.changeUsername(userId, dto.newUsername, ip);
  }
}
