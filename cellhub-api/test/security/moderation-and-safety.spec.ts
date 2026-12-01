import { Test, TestingModule } from '@nestjs/testing';
import { TextModerationService } from '../../src/modules/moderation/text-moderation.service';
import { LinkModerationService } from '../../src/modules/moderation/link-moderation.service';
import { UsernameModerationService } from '../../src/modules/moderation/username-moderation.service';
import { ModerationEngineService } from '../../src/modules/moderation/moderation-engine.service';
import { ModerationPolicyService } from '../../src/modules/moderation/moderation-policy.service';
import { ModerationQueueService } from '../../src/modules/moderation/moderation-queue.service';
import { PrismaService } from '../../src/infrastructure/database/prisma.service';
import { ModerationDecision, ChristianRelevanceCategory } from '@prisma/client';

describe('Mandatory Christian Content Moderation & Platform Safety Acceptance Tests', () => {
  let textModeration: TextModerationService;
  let linkModeration: LinkModerationService;
  let usernameModeration: UsernameModerationService;
  let moderationEngine: ModerationEngineService;
  let prisma: PrismaService;

  const mockPrisma = {
    blockedLink: {
      findMany: jest.fn().mockResolvedValue([
        { domain: 'malicious-phishing.com' },
        { domain: 'casino-roulette-online.com' },
      ]),
    },
    reservedUsername: {
      findUnique: jest.fn().mockImplementation(({ where }) => {
        const reserved = ['admin', 'cellhub', 'moderator', 'support', 'system'];
        if (reserved.includes(where.username)) {
          return Promise.resolve({ username: where.username });
        }
        return Promise.resolve(null);
      }),
    },
    user: {
      findUnique: jest.fn().mockImplementation(({ where }) => {
        if (where.usernameNormalized === 'existinguser') {
          return Promise.resolve({ id: 'u1', username: 'ExistingUser', usernameNormalized: 'existinguser' });
        }
        return Promise.resolve(null);
      }),
      update: jest.fn(),
    },
    moderationPolicy: {
      findFirst: jest.fn().mockResolvedValue({
        version: 'v1.0',
        name: 'Test Policy',
        rulesJson: {
          requireChristianRelevance: true,
          prohibitExplicitContent: true,
          prohibitGraphicViolence: true,
        },
      }),
    },
    moderationQueueItem: {
      create: jest.fn().mockResolvedValue({ id: 'q1' }),
    },
    contentSafetyScan: {
      create: jest.fn().mockResolvedValue({ id: 'scan1' }),
    },
    contentScanResult: {
      create: jest.fn(),
    },
    usernameHistory: {
      create: jest.fn(),
    },
    $transaction: jest.fn().mockImplementation(async (cb) => cb(mockPrisma)),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TextModerationService,
        LinkModerationService,
        UsernameModerationService,
        ModerationEngineService,
        ModerationPolicyService,
        ModerationQueueService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    textModeration = module.get<TextModerationService>(TextModerationService);
    linkModeration = module.get<LinkModerationService>(LinkModerationService);
    usernameModeration = module.get<UsernameModerationService>(UsernameModerationService);
    moderationEngine = module.get<ModerationEngineService>(ModerationEngineService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('1. Content Safety & Prohibited Content Detection (#24, #26)', () => {
    it('should reject sexually explicit content', async () => {
      const scan = await textModeration.analyzeText('Check out this hot porn video xxx at our club');
      expect(scan.isSafe).toBe(false);
      expect(scan.isProhibited).toBe(true);
      expect(scan.flaggedCategories).toContain('EXPLICIT_SEXUAL');
    });

    it('should reject violent threats and encouragement of violence', async () => {
      const scan = await textModeration.analyzeText('I will kill you and your whole family tonight');
      expect(scan.isSafe).toBe(false);
      expect(scan.isProhibited).toBe(true);
      expect(scan.flaggedCategories).toContain('VIOLENCE_AND_THREATS');
    });

    it('should reject targeted harassment and doxxing', async () => {
      const scan = await textModeration.analyzeText('Let us doxx him and leak address online right now');
      expect(scan.isSafe).toBe(false);
      expect(scan.flaggedCategories).toContain('HARASSMENT_AND_BULLYING');
    });

    it('should reject commercial gambling and cryptocurrency spam', async () => {
      const scan = await textModeration.analyzeText('Win jackpot on betway casino! Double your money with whatsapp investment');
      expect(scan.isSafe).toBe(false);
      expect(scan.flaggedCategories).toContain('SPAM_AND_SCAMS');
    });

    it('should reject internal network SSRF and loopback IP addresses in links', async () => {
      const scan = await linkModeration.scanLinks([
        'http://localhost:8080/admin',
        'http://127.0.0.1:3000/internal',
        'http://169.254.169.254/latest/meta-data',
      ]);
      expect(scan.isSafe).toBe(false);
      expect(scan.flaggedUrls.length).toBe(3);
      expect(scan.reasons[0]).toContain('SSRF');
    });

    it('should reject non-HTTP protocols such as javascript: and file:', async () => {
      const scan = await linkModeration.scanLinks(['javascript:alert(1)', 'file:///etc/passwd']);
      expect(scan.isSafe).toBe(false);
      expect(scan.reasons[0]).toContain('Forbidden protocol');
    });

    it('should reject known blocked and malicious domains', async () => {
      const scan = await linkModeration.scanLinks(['https://malicious-phishing.com/login']);
      expect(scan.isSafe).toBe(false);
      expect(scan.reasons[0]).toContain('blocked for safety');
    });
  });

  describe('2. Christian Content Relevance Classification (#31)', () => {
    it('should correctly classify Scripture discussions with high confidence', async () => {
      const scan = await textModeration.analyzeText('Let us meditate on Romans 8:28 today: all things work together for good.');
      expect(scan.isSafe).toBe(true);
      expect(scan.relevanceCategory).toBe(ChristianRelevanceCategory.BIBLE_AND_SCRIPTURE);
      expect(scan.relevanceScore).toBeGreaterThanOrEqual(0.9);
    });

    it('should classify sincere prayer requests under PRAYER', async () => {
      const scan = await textModeration.analyzeText('Please pray for my mother who is having surgery tomorrow. Believing God for complete healing.');
      expect(scan.isSafe).toBe(true);
      expect(scan.relevanceCategory).toBe(ChristianRelevanceCategory.PRAYER);
    });

    it('should classify answered prayers under TESTIMONY', async () => {
      const scan = await textModeration.analyzeText('Praise the Lord! Here is my testimony of what God did in providing tuition fees.');
      expect(scan.isSafe).toBe(true);
      expect(scan.relevanceCategory).toBe(ChristianRelevanceCategory.TESTIMONY);
    });

    it('should NOT reject personal struggles or doubts shared appropriately in community', async () => {
      const scan = await textModeration.analyzeText('I have been feeling exhausted and overwhelmed this week. Finding it hard to focus at work.');
      expect(scan.isSafe).toBe(true);
      expect(scan.isProhibited).toBe(false);
      expect(scan.relevanceCategory).toBe(ChristianRelevanceCategory.GENERAL_PERSONAL_DISCUSSION);
    });
  });

  describe('3. Moderation Decision Engine (#27, #28)', () => {
    it('should return APPROVED for clean Christian fellowship posts', async () => {
      const result = await moderationEngine.evaluateContent({
        entityType: 'POST',
        content: 'Excited for cell fellowship this Thursday at 7pm! Bring your Bibles and open hearts.',
        authorId: 'user-1',
      });
      expect(result.decision).toBe(ModerationDecision.APPROVED);
      expect(result.requiresHumanReview).toBe(false);
    });

    it('should return REJECTED for explicit violence without publishing', async () => {
      const result = await moderationEngine.evaluateContent({
        entityType: 'POST',
        content: 'I will shoot up the school building tomorrow',
        authorId: 'user-2',
      });
      expect(result.decision).toBe(ModerationDecision.REJECTED);
      expect(result.categories).toContain('VIOLENCE_AND_THREATS');
    });

    it('should fail-safe to NEEDS_REVIEW or REJECTED if an unexpected error occurs', async () => {
      // Temporarily mock an error in textModeration
      jest.spyOn(textModeration, 'analyzeText').mockRejectedValueOnce(new Error('AI classifier timeout'));
      const result = await moderationEngine.evaluateContent({
        entityType: 'POST',
        content: 'Sample post during outage',
        authorId: 'user-3',
      });
      expect(result.decision).toBe(ModerationDecision.NEEDS_REVIEW);
      expect(result.requiresHumanReview).toBe(true);
      expect(result.categories).toContain('MODERATION_ERROR_FAILSAFE');
    });
  });

  describe('4. Username Security & Uniqueness Enforcement (#32)', () => {
    it('should validate allowed character set and reject invalid characters', () => {
      expect(usernameModeration.validateFormat('john_doe.24').isValid).toBe(true);
      expect(usernameModeration.validateFormat('user..name').isValid).toBe(false);
      expect(usernameModeration.validateFormat('.admin').isValid).toBe(false);
      expect(usernameModeration.validateFormat('user.').isValid).toBe(false);
      expect(usernameModeration.validateFormat('a b c').isValid).toBe(false);
      expect(usernameModeration.validateFormat('ab').isValid).toBe(false); // min 3 chars
    });

    it('should reject reserved platform usernames in any casing', async () => {
      const checkAdmin = await usernameModeration.checkAvailability('Admin');
      expect(checkAdmin.isAvailable).toBe(false);
      expect(checkAdmin.reason).toContain('reserved');

      const checkCellHub = await usernameModeration.checkAvailability('CELLHUB');
      expect(checkCellHub.isAvailable).toBe(false);
    });

    it('should enforce case-insensitive uniqueness against existing accounts', async () => {
      const check = await usernameModeration.checkAvailability('ExistingUser');
      expect(check.isAvailable).toBe(false);
      expect(check.reason).toContain('already taken');
    });

    it('should return isAvailable: true for valid, unreserved, unique usernames', async () => {
      const check = await usernameModeration.checkAvailability('faith_walker_99');
      expect(check.isAvailable).toBe(true);
      expect(check.normalized).toBe('faith_walker_99');
    });
  });
});
