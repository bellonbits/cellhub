import { SessionService } from '../../src/modules/sessions/session.service';
import { CryptoUtil } from '../../src/common/utilities/crypto.util';
import { UnauthorizedException } from '@nestjs/common';

describe('Session Security & Lifecycle', () => {
  let sessionService: SessionService;
  let mockPrisma: any;
  let mockRedis: any;
  let mockConfig: any;

  beforeEach(() => {
    mockPrisma = {
      session: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        findMany: jest.fn(),
      },
      user: {
        findUnique: jest.fn(),
      },
    };

    mockRedis = {
      getSession: jest.fn(),
      setSession: jest.fn(),
      deleteSession: jest.fn(),
    };

    mockConfig = {
      get: jest.fn((key: string) => {
        if (key === 'security.sessionSecret') return 'test_session_secret_32bytes_long!';
        if (key === 'security.sessionIdleTimeoutMinutes') return 30;
        if (key === 'security.sessionAbsoluteLifetimeDays') return 7;
        return null;
      }),
    };

    sessionService = new SessionService(mockPrisma, mockRedis, mockConfig);
  });

  it('should generate an opaque random token and store its HMAC hash in DB', async () => {
    mockPrisma.session.create.mockImplementation(({ data }) => Promise.resolve({ id: 'sess-1', ...data }));

    const { rawToken, sessionId, expiresAt } = await sessionService.createSession({
      userId: 'user-123',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      ipAddress: '192.168.1.1',
    });

    expect(rawToken).toBeDefined();
    expect(sessionId).toBe('sess-1');
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());

    // Verify DB received tokenHash, NOT the raw token!
    const createCall = mockPrisma.session.create.mock.calls[0][0];
    expect(createCall.data.tokenHash).not.toBe(rawToken);
    expect(createCall.data.tokenHash).toBe(
      CryptoUtil.hashToken(rawToken, 'test_session_secret_32bytes_long!'),
    );
  });

  it('should invalidate sessions that exceed sliding idle timeout limit', async () => {
    const rawToken = 'test-token-idle-test';
    const tokenHash = CryptoUtil.hashToken(rawToken, 'test_session_secret_32bytes_long!');

    // Session last active 45 minutes ago (limit is 30 min)
    const fortyFiveMinutesAgo = new Date(Date.now() - 45 * 60 * 1000);
    const futureExpiry = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    mockRedis.getSession.mockResolvedValue(
      JSON.stringify({
        sessionId: 'sess-expired-idle',
        userId: 'user-123',
        tokenHash,
        lastActivityAt: fortyFiveMinutesAgo.toISOString(),
        expiresAt: futureExpiry.toISOString(),
        isRemembered: false,
      }),
    );

    mockPrisma.session.updateMany.mockResolvedValue({ count: 1 });

    await expect(sessionService.validateSession(rawToken)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
