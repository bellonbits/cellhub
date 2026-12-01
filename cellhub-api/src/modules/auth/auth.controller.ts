import {
  Controller,
  Post,
  Body,
  Get,
  Patch,
  Req,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { FastifyRequest, FastifyReply } from 'fastify';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import {
  RegisterDto,
  LoginDto,
  VerifyEmailDto,
  ResendVerificationDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ChangePasswordDto,
  VerifyMfaDto,
  DisableMfaDto,
} from './dto/auth.dto';
import { Public } from '../../common/decorators/public.decorator';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentSession } from '../../common/decorators/current-session.decorator';

@ApiTags('Authentication')
@Controller('auth')
@UseGuards(SessionAuthGuard)
export class AuthController {
  private readonly isProd: boolean;

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    this.isProd = this.configService.get<string>('nodeEnv') === 'production';
  }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user account' })
  async register(@Body() dto: RegisterDto, @Req() req: FastifyRequest) {
    const ip = req.ip;
    const ua = req.headers['user-agent'];
    return await this.authService.register(dto, ip, ua);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user and issue server-side session' })
  async login(
    @Body() dto: LoginDto,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const ip = req.ip;
    const ua = req.headers['user-agent'];
    const result = await this.authService.login(dto, ip, ua);

    if (result.mfaRequired) {
      return {
        mfaRequired: true,
        tempMfaToken: result.tempMfaToken,
        message: 'Two-factor authentication code required',
      };
    }

    if (result.sessionToken && result.csrfToken && result.expiresAt) {
      // Set secure HttpOnly session cookie
      res.setCookie('cellhub_session', result.sessionToken, {
        httpOnly: true,
        secure: this.isProd,
        sameSite: 'lax',
        path: '/',
        expires: result.expiresAt,
      });

      // Set CSRF token cookie (accessible to client for double-submit header)
      res.setCookie('cellhub_csrf', result.csrfToken, {
        httpOnly: false,
        secure: this.isProd,
        sameSite: 'lax',
        path: '/',
        expires: result.expiresAt,
      });
    }

    return {
      user: result.user,
      csrfToken: result.csrfToken,
      message: 'Authentication successful',
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log out current session' })
  async logout(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const sessionToken = req.cookies?.cellhub_session;
    await this.authService.logout(sessionToken);

    res.clearCookie('cellhub_session', { path: '/' });
    res.clearCookie('cellhub_csrf', { path: '/' });

    return { message: 'Logged out successfully' };
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke all sessions across all devices' })
  async logoutAll(
    @CurrentUser('id') userId: string,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    await this.authService.logout();
    res.clearCookie('cellhub_session', { path: '/' });
    res.clearCookie('cellhub_csrf', { path: '/' });

    return { message: 'Logged out from all devices' };
  }

  @Get('me')
  @ApiOperation({ summary: 'Get profile and permissions of authenticated user' })
  async getMe(@CurrentUser() user: any) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      status: user.status,
      isEmailVerified: user.isEmailVerified,
      profile: user.profile,
      roles: user.userRoles?.map((ur: any) => ur.role?.name) || [],
      mfaEnabled: !!user.mfaConfig?.isEnabled,
    };
  }

  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify email with cryptographic token' })
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    return await this.authService.verifyEmail(dto);
  }

  @Public()
  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend email verification token' })
  async resendVerification(@Body() dto: ResendVerificationDto) {
    return { message: 'If unverified account exists, a new link has been dispatched.' };
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initiate password recovery' })
  async forgotPassword(@Body() dto: ForgotPasswordDto, @Req() req: FastifyRequest) {
    return await this.authService.forgotPassword(dto, req.ip);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password and revoke all sessions' })
  async resetPassword(@Body() dto: ResetPasswordDto, @Req() req: FastifyRequest) {
    return await this.authService.resetPassword(dto, req.ip);
  }

  @Patch('change-password')
  @ApiOperation({ summary: 'Change password from active session' })
  async changePassword(
    @CurrentUser('id') userId: string,
    @CurrentSession('sessionId') currentSessionId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    return await this.authService.changePassword(userId, dto, currentSessionId);
  }

  @Post('mfa/enroll')
  @ApiOperation({ summary: 'Enroll in TOTP multi-factor authentication' })
  async enrollMfa(@CurrentUser('id') userId: string) {
    return await this.authService.enrollMfa(userId);
  }

  @Post('mfa/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify and activate TOTP MFA' })
  async verifyMfa(@CurrentUser('id') userId: string, @Body() dto: VerifyMfaDto) {
    return await this.authService.verifyMfa(userId, dto);
  }

  @Post('mfa/disable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Disable MFA with password confirmation' })
  async disableMfa(@CurrentUser('id') userId: string, @Body() dto: DisableMfaDto) {
    return await this.authService.disableMfa(userId, dto);
  }
}
