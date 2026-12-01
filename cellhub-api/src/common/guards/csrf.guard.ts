import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CryptoUtil } from '../utilities/crypto.util';

@Injectable()
export class CsrfGuard implements CanActivate {
  private readonly csrfSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.csrfSecret =
      this.configService.get<string>('security.csrfSecret') ||
      'cellhub_default_csrf_secret_32bytes_long!';
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const method = request.method?.toUpperCase();

    // Safe idempotent methods are exempt
    if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      return true;
    }

    // Public auth initialization endpoints where session does not yet exist
    const exemptPaths = [
      '/api/v1/auth/register',
      '/api/v1/auth/login',
      '/api/v1/auth/forgot-password',
      '/api/v1/auth/reset-password',
      '/api/v1/auth/verify-email',
      '/api/v1/auth/resend-verification',
      '/api/v1/health',
      '/api/v1/health/live',
      '/api/v1/health/ready',
    ];

    const currentUrl = request.url?.split('?')[0];
    if (exemptPaths.some((p) => currentUrl.endsWith(p) || currentUrl === p)) {
      return true;
    }

    // If there is no authenticated session cookie, CSRF check is not applicable (SessionAuthGuard handles it)
    const sessionToken = request.cookies?.cellhub_session;
    if (!sessionToken) {
      return true;
    }

    // For state-changing requests with authenticated session, verify CSRF token
    const clientCsrfToken = request.headers['x-csrf-token'] || request.headers['x-xsrf-token'];
    const cookieCsrfToken = request.cookies?.cellhub_csrf;

    if (!clientCsrfToken || !cookieCsrfToken) {
      throw new ForbiddenException('CSRF token missing or invalid');
    }

    // Verify token using constant-time check
    if (!CryptoUtil.constantTimeEqual(clientCsrfToken as string, cookieCsrfToken)) {
      throw new ForbiddenException('CSRF token verification failed');
    }

    return true;
  }
}
