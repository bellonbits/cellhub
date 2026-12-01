import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { GrowthService } from '../../src/modules/growth/growth.service';
import { PrayerService } from '../../src/modules/prayer/prayer.service';
import { MessagingService } from '../../src/modules/messaging/messaging.service';

describe('Security & Privacy Enforcement', () => {
  describe('Personal Journal Privacy', () => {
    it('should strictly deny access when User A attempts to view User B’s private journal', async () => {
      const mockPrisma: any = {
        journalEntry: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'entry-123',
            userId: 'user-b-id', // Owned by User B
            title: 'Confidential prayer reflection',
            content: 'Deep personal thoughts',
            isPrivate: true,
          }),
        },
      };

      const growthService = new GrowthService(mockPrisma);

      // User A attempts to read User B's journal
      await expect(
        growthService.getJournalEntry('entry-123', 'user-a-id'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow access when the owner reads their own journal', async () => {
      const mockPrisma: any = {
        journalEntry: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'entry-123',
            userId: 'user-a-id',
            title: 'My devotion',
            content: 'Walking in grace',
            isPrivate: true,
          }),
        },
      };

      const growthService = new GrowthService(mockPrisma);
      const entry = await growthService.getJournalEntry('entry-123', 'user-a-id');
      expect(entry).toBeDefined();
      expect(entry.userId).toBe('user-a-id');
    });
  });

  describe('Anonymous Prayer Request Privacy', () => {
    it('should strip author identity when an anonymous prayer request is queried by another user', async () => {
      const mockPrisma: any = {
        prayerRequest: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'prayer-1',
              authorId: 'user-a-id',
              title: 'Healing for my family',
              content: 'Please pray with me',
              isAnonymous: true,
              visibility: 'PUBLIC',
              author: {
                id: 'user-a-id',
                username: 'secret_user',
                profile: { displayName: 'John Doe', church: 'CITAM' },
              },
            },
          ]),
        },
      };

      const mockModeration: any = { evaluateContent: jest.fn() };
      const prayerService = new PrayerService(mockPrisma, mockModeration);
      const results = await prayerService.getRequests('user-b-id');

      expect(results.length).toBe(1);
      const prayer = results[0];

      // Verifies that User B does NOT see John Doe or secret_user
      expect(prayer.author.username).toBe('anonymous_believer');
      expect(prayer.author.profile.displayName).toBe('Fellow Believer in Christ');
      expect(prayer.author.profile.church).toBeNull();
    });
  });

  describe('Private Conversation Isolation', () => {
    it('should reject access if a user attempts to read messages from a conversation they are not in', async () => {
      const mockPrisma: any = {
        conversationParticipant: {
          findUnique: jest.fn().mockResolvedValue(null), // User is NOT a participant
        },
      };

      const messagingService = new MessagingService(mockPrisma);

      await expect(
        messagingService.getMessages('conv-secret-999', 'intruder-user-id'),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
