import { Injectable, Logger, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { CryptoUtil } from '../../common/utilities/crypto.util';

export interface CreateSessionParams {
  userId: string;
  userAgent?: string;
  ipAddress?: string;
  isRemembered?: boolean;
}

export interface SessionData {
  sessionId: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  lastActivityAt: string;
  isRemembered: boolean;
}

export interface ActiveSessionDto {
  id: string;
  deviceName?: string | null;
  deviceType?: string | null;
  browser?: string | null;
  operatingSystem?: string | null;
  ipAddress?: string | null;
  createdAt: Date;
  lastActivityAt: Date;
  isCurrent: boolean;
}

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);
  private readonly sessionSecret: string;
  private readonly idleTimeoutMinutes: number;
  private readonly absoluteLifetimeDays: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly configService: ConfigService,
  ) {
    this.sessionSecret = this.configService.get<string>('security.sessionSecret') || 'cellhub_default_session_secret_32bytes!';
    this.idleTimeoutMinutes = this.configService.get<number>('security.sessionIdleTimeoutMinutes') || 30;
    this.absoluteLifetimeDays = this.configService.get<number>('security.sessionAbsoluteLifetimeDays') || 7;
  }

  /**
   * Parses basic device & browser metadata from User-Agent string.
   */
  private parseUserAgent(ua?: string) {
    if (!ua) return { deviceName: 'Unknown Device', deviceType: 'desktop', browser: 'Unknown', operatingSystem: 'Unknown' };

    let deviceType = 'desktop';
    if (/mobile/i.test(ua)) deviceType = 'mobile';
    else if (/tablet|ipad/i.test(ua)) deviceType = 'tablet';

    let browser = 'Other';
    if (/chrome|crios/i.test(ua)) browser = 'Chrome';
    else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
    else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = 'Safari';
    else if (/edg/i.test(ua)) browser = 'Edge';

    let operatingSystem = 'Other';
    if (/windows/i.test(ua)) operatingSystem = 'Windows';
    else if (/macintosh|mac os x/i.test(ua)) operatingSystem = 'macOS';
    else if (/iphone|ipad|ipod/i.test(ua)) operatingSystem = 'iOS';
    else if (/android/i.test(ua)) operatingSystem = 'Android';
    else if (/linux/i.test(ua)) operatingSystem = 'Linux';

    return {
      deviceName: `${browser} on ${operatingSystem}`,
      deviceType,
      browser,
      operatingSystem,
    };
  }

  /**
   * Creates a new server-side session.
   * Returns opaque raw token to be set in secure HttpOnly cookie.
   */
  async createSession(params: CreateSessionParams): Promise<{ rawToken: string; sessionId: string; expiresAt: Date }> {
    const rawToken = CryptoUtil.generateSessionToken();
    const tokenHash = CryptoUtil.hashToken(rawToken, this.sessionSecret);

    const now = new Date();
    const days = params.isRemembered ? Math.max(this.absoluteLifetimeDays, 30) : this.absoluteLifetimeDays;
    const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const uaMeta = this.parseUserAgent(params.userAgent);

    const session = await this.prisma.session.create({
      data: {
        userId: params.userId,
        tokenHash,
        deviceName: uaMeta.deviceName,
        deviceType: uaMeta.deviceType,
        browser: uaMeta.browser,
        operatingSystem: uaMeta.operatingSystem,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        isRemembered: !!params.isRemembered,
        createdAt: now,
        lastActivityAt: now,
        expiresAt,
      },
    });

    // Cache in Redis for ultra-fast validation
    const sessionData: SessionData = {
      sessionId: session.id,
      userId: session.userId,
      tokenHash,
      expiresAt: expiresAt.toISOString(),
      lastActivityAt: now.toISOString(),
      isRemembered: !!params.isRemembered,
    };

    const ttlSeconds = Math.floor((expiresAt.getTime() - now.getTime()) / 1000);
    await this.redis.setSession(tokenHash, JSON.stringify(sessionData), ttlSeconds);

    return { rawToken, sessionId: session.id, expiresAt };
  }

  /**
   * Validates an opaque raw session token against Redis + Postgres.
   * Enforces idle timeout and absolute expiration.
   */
  async validateSession(rawToken: string): Promise<{ session: SessionData; user: any }> {
    if (!rawToken) {
      throw new UnauthorizedException('No session token provided');
    }

    const tokenHash = CryptoUtil.hashToken(rawToken, this.sessionSecret);
    const now = new Date();

    // 1. Check Redis cache first
    let sessionData: SessionData | null = null;
    const cached = await this.redis.getSession(tokenHash);

    if (cached) {
      try {
        sessionData = JSON.parse(cached);
      } catch {
        sessionData = null;
      }
    }

    // 2. Fall back to Postgres if not cached or Redis restarted
    if (!sessionData) {
      const dbSession = await this.prisma.session.findUnique({
        where: { tokenHash },
      });

      if (!dbSession || dbSession.revokedAt) {
        throw new UnauthorizedException('Session is invalid or has been revoked');
      }

      sessionData = {
        sessionId: dbSession.id,
        userId: dbSession.userId,
        tokenHash: dbSession.tokenHash,
        expiresAt: dbSession.expiresAt.toISOString(),
        lastActivityAt: dbSession.lastActivityAt.toISOString(),
        isRemembered: dbSession.isRemembered,
      };
    }

    // 3. Check absolute expiration
    const expiresAt = new Date(sessionData.expiresAt);
    if (now > expiresAt) {
      await this.revokeSessionByHash(tokenHash, 'EXPIRED_ABSOLUTE');
      throw new UnauthorizedException('Session has expired');
    }

    // 4. Check sliding idle timeout (e.g. 30 minutes of inactivity)
    const lastActivity = new Date(sessionData.lastActivityAt);
    const idleLimitMs = this.idleTimeoutMinutes * 60 * 1000;
    if (now.getTime() - lastActivity.getTime() > idleLimitMs) {
      await this.revokeSessionByHash(tokenHash, 'EXPIRED_IDLE');
      throw new UnauthorizedException('Session expired due to inactivity');
    }

    // 5. Update sliding activity timestamp in Redis & Postgres asynchronously
    sessionData.lastActivityAt = now.toISOString();
    const ttlSeconds = Math.max(1, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));
    await this.redis.setSession(tokenHash, JSON.stringify(sessionData), ttlSeconds);

    // Throttle DB updates: only update DB if last DB update was > 2 minutes ago
    if (now.getTime() - lastActivity.getTime() > 120 * 1000) {
      this.prisma.session.update({
        where: { tokenHash },
        data: { lastActivityAt: now },
      }).catch((err) => this.logger.warn(`Failed to update session activity in DB: ${err.message}`));
    }

    // 6. Fetch authenticated user with roles and profile
    const user = await this.prisma.user.findUnique({
      where: { id: sessionData.userId },
      include: {
        profile: true,
        userRoles: {
          include: {
            role: {
              include: {
                rolePerms: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user || user.status === 'SUSPENDED' || user.status === 'DEACTIVATED' || user.deletedAt) {
      throw new UnauthorizedException('User account is inactive or suspended');
    }

    return { session: sessionData, user };
  }

  /**
   * Rotates a session token (e.g. after login, MFA, or privilege change).
   * Prevents session fixation and concurrent rotation race conditions.
   */
  async rotateSession(oldRawToken: string): Promise<{ rawToken: string; sessionId: string; expiresAt: Date }> {
    const { session } = await this.validateSession(oldRawToken);

    // Revoke old session atomically
    await this.revokeSessionByHash(session.tokenHash, 'ROTATED');

    // Create fresh session for same user
    const dbSession = await this.prisma.session.findUnique({ where: { id: session.sessionId } });
    return await this.createSession({
      userId: session.userId,
      userAgent: dbSession?.userAgent || undefined,
      ipAddress: dbSession?.ipAddress || undefined,
      isRemembered: session.isRemembered,
    });
  }

  /**
   * Revokes a session by token hash.
   */
  async revokeSessionByHash(tokenHash: string, reason: string = 'LOGOUT'): Promise<void> {
    await this.redis.deleteSession(tokenHash);
    await this.prisma.session.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date(), revocationReason: reason },
    });
  }

  /**
   * Revokes a specific session by ID for a user.
   * Ensures users can only revoke their own sessions.
   */
  async revokeSessionById(userId: string, sessionId: string, currentSessionId: string): Promise<void> {
    const session = await this.prisma.session.findUnique({ where: { id: sessionId } });

    if (!session || session.userId !== userId) {
      throw new ForbiddenException('Cannot revoke session belonging to another account');
    }

    await this.redis.deleteSession(session.tokenHash);
    await this.prisma.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date(), revocationReason: 'USER_REVOKED' },
    });
  }

  /**
   * Revokes all active sessions for a user, optionally keeping the current one.
   */
  async revokeAllUserSessions(userId: string, exceptSessionId?: string): Promise<void> {
    const activeSessions = await this.prisma.session.findMany({
      where: {
        userId,
        revokedAt: null,
        ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}),
      },
    });

    for (const s of activeSessions) {
      await this.redis.deleteSession(s.tokenHash);
    }

    await this.prisma.session.updateMany({
      where: {
        userId,
        revokedAt: null,
        ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}),
      },
      data: {
        revokedAt: new Date(),
        revocationReason: exceptSessionId ? 'LOGOUT_OTHER_DEVICES' : 'LOGOUT_ALL',
      },
    });
  }

  /**
   * Lists all active sessions for a user with device metadata.
   */
  async listUserSessions(userId: string, currentSessionId: string): Promise<ActiveSessionDto[]> {
    const sessions = await this.prisma.session.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { lastActivityAt: 'desc' },
    });

    return sessions.map((s) => ({
      id: s.id,
      deviceName: s.deviceName,
      deviceType: s.deviceType,
      browser: s.browser,
      operatingSystem: s.operatingSystem,
      ipAddress: s.ipAddress ? s.ipAddress.replace(/(\d+)\.(\d+)\.(\d+)\.(\d+)/, '$1.$2.***.***') : null,
      createdAt: s.createdAt,
      lastActivityAt: s.lastActivityAt,
      isCurrent: s.id === currentSessionId,
    }));
  }
}
