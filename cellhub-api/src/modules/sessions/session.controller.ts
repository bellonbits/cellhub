import {
  Controller,
  Get,
  Delete,
  Post,
  Param,
  Req,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FastifyRequest, FastifyReply } from 'fastify';
import { SessionService } from './session.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentSession } from '../../common/decorators/current-session.decorator';
import { ConfigService } from '@nestjs/config';

@ApiTags('Sessions')
@Controller('sessions')
@UseGuards(SessionAuthGuard)
export class SessionController {
  private readonly isProd: boolean;

  constructor(
    private readonly sessionService: SessionService,
    private readonly configService: ConfigService,
  ) {
    this.isProd = this.configService.get<string>('nodeEnv') === 'production';
  }

  @Get()
  @ApiOperation({ summary: 'List all active sessions for current user' })
  async listSessions(
    @CurrentUser('id') userId: string,
    @CurrentSession('sessionId') currentSessionId: string,
  ) {
    const sessions = await this.sessionService.listUserSessions(userId, currentSessionId);
    return sessions;
  }

  @Get('current')
  @ApiOperation({ summary: 'Get current active session details' })
  async getCurrentSession(
    @CurrentUser('id') userId: string,
    @CurrentSession('sessionId') currentSessionId: string,
  ) {
    const sessions = await this.sessionService.listUserSessions(userId, currentSessionId);
    const current = sessions.find((s) => s.isCurrent);
    return current || null;
  }

  @Delete(':sessionId')
  @ApiOperation({ summary: 'Revoke a specific session by ID' })
  async revokeSession(
    @CurrentUser('id') userId: string,
    @CurrentSession('sessionId') currentSessionId: string,
    @Param('sessionId') sessionId: string,
  ) {
    await this.sessionService.revokeSessionById(userId, sessionId, currentSessionId);
    return { message: 'Session revoked successfully' };
  }

  @Delete()
  @ApiOperation({ summary: 'Revoke all other active sessions (logout everywhere else)' })
  async revokeAllOtherSessions(
    @CurrentUser('id') userId: string,
    @CurrentSession('sessionId') currentSessionId: string,
  ) {
    await this.sessionService.revokeAllUserSessions(userId, currentSessionId);
    return { message: 'All other sessions have been revoked' };
  }

  @Post('rotate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate active session token' })
  async rotateSession(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const rawToken = req.cookies?.cellhub_session;
    if (!rawToken) {
      return res.status(400).send({ error: 'Session cookie is missing' });
    }
    const { rawToken: newToken, expiresAt } = await this.sessionService.rotateSession(rawToken);

    // Set updated cookie
    res.setCookie('cellhub_session', newToken, {
      httpOnly: true,
      secure: this.isProd,
      sameSite: 'lax',
      path: '/',
      expires: expiresAt,
    });

    return { message: 'Session rotated successfully' };
  }
}
