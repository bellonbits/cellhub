import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';

export interface CreateJournalEntryDto {
  title: string;
  scriptureRef?: string;
  content: string;
  prayer?: string;
  mood?: string;
  tags?: string[];
}

export interface UpdateReadingProgressDto {
  completedDay: number;
}

@Injectable()
export class GrowthService {
  constructor(private readonly prisma: PrismaService) {}

  // ===============================
  // DEVOTIONALS
  // ===============================

  async listDevotionals(category?: string) {
    return await this.prisma.devotional.findMany({
      where: category ? { category } : {},
      orderBy: { publishedForDate: 'desc' },
      take: 30,
    });
  }

  async getTodayDevotional() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let devotional = await this.prisma.devotional.findFirst({
      where: {
        publishedForDate: { gte: today },
      },
      orderBy: { publishedForDate: 'asc' },
    });

    if (!devotional) {
      devotional = await this.prisma.devotional.findFirst({
        orderBy: { publishedForDate: 'desc' },
      });
    }

    if (!devotional) throw new NotFoundException('No devotional available.');
    return devotional;
  }

  async getDevotionalById(id: string) {
    const dev = await this.prisma.devotional.findUnique({ where: { id } });
    if (!dev) throw new NotFoundException('Devotional not found');
    return dev;
  }

  // ===============================
  // BIBLE READINGS & CHAPTERS
  // ===============================

  async getBibleBooks() {
    return await this.prisma.bibleBook.findMany({
      orderBy: { orderIndex: 'asc' },
    });
  }

  async getChapter(bookIdOrCode: string, chapterNumber: number) {
    const book = await this.prisma.bibleBook.findFirst({
      where: {
        OR: [{ id: bookIdOrCode }, { bookId: bookIdOrCode.toUpperCase() }],
      },
    });

    if (!book) throw new NotFoundException('Bible book not found');

    const chapter = await this.prisma.bibleChapter.findUnique({
      where: {
        bookId_chapterNumber: {
          bookId: book.id,
          chapterNumber,
        },
      },
    });

    if (!chapter) throw new NotFoundException(`Chapter ${chapterNumber} of ${book.name} not found`);

    return {
      book: { id: book.id, code: book.bookId, name: book.name, testament: book.testament },
      chapterNumber,
      verses: chapter.versesJson,
    };
  }

  // ===============================
  // READING PLANS & PROGRESS
  // ===============================

  async getReadingPlans(userId: string) {
    const plans = await this.prisma.readingPlan.findMany({
      include: {
        progress: { where: { userId } },
        _count: { select: { days: true } },
      },
    });

    return plans.map((p) => {
      const userProgress = p.progress[0];
      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        description: p.description,
        daysCount: p.daysCount,
        category: p.category,
        bannerUrl: p.bannerUrl,
        userProgress: userProgress
          ? {
              currentDay: userProgress.currentDay,
              completedDays: userProgress.completedDaysJson,
              isCompleted: userProgress.isCompleted,
            }
          : null,
      };
    });
  }

  async updatePlanProgress(planId: string, userId: string, completedDay: number) {
    const plan = await this.prisma.readingPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Reading plan not found');

    const progress = await this.prisma.readingProgress.findUnique({
      where: { planId_userId: { planId, userId } },
    });

    let completedDays: number[] = [];
    if (progress && Array.isArray(progress.completedDaysJson)) {
      completedDays = progress.completedDaysJson as number[];
    }

    if (!completedDays.includes(completedDay)) {
      completedDays.push(completedDay);
    }

    const isCompleted = completedDays.length >= plan.daysCount;
    const nextDay = Math.min(plan.daysCount, completedDay + 1);

    return await this.prisma.readingProgress.upsert({
      where: { planId_userId: { planId, userId } },
      create: {
        planId,
        userId,
        completedDaysJson: completedDays,
        currentDay: nextDay,
        isCompleted,
      },
      update: {
        completedDaysJson: completedDays,
        currentDay: nextDay,
        isCompleted,
      },
    });
  }

  // ===============================
  // PERSONAL JOURNAL (STRICTLY PRIVATE)
  // ===============================

  async listJournalEntries(userId: string) {
    return await this.prisma.journalEntry.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createJournalEntry(userId: string, dto: CreateJournalEntryDto) {
    if (!dto.title || !dto.content) {
      throw new BadRequestException('Journal title and content are required.');
    }

    return await this.prisma.journalEntry.create({
      data: {
        userId,
        title: dto.title.trim(),
        scriptureRef: dto.scriptureRef,
        content: dto.content.trim(),
        prayer: dto.prayer,
        mood: dto.mood,
        tagsJson: dto.tags || [],
        isPrivate: true, // STRICT INVARIANT: Always private
      },
    });
  }

  async getJournalEntry(entryId: string, userId: string) {
    const entry = await this.prisma.journalEntry.findUnique({ where: { id: entryId } });
    if (!entry) throw new NotFoundException('Journal entry not found');

    // STRICT RESOURCE-LEVEL CHECK: A user can never read another user's journal
    if (entry.userId !== userId) {
      throw new ForbiddenException('Access denied. Personal journals are strictly confidential.');
    }

    return entry;
  }

  async updateJournalEntry(entryId: string, userId: string, dto: Partial<CreateJournalEntryDto>) {
    const entry = await this.prisma.journalEntry.findUnique({ where: { id: entryId } });
    if (!entry) throw new NotFoundException('Journal entry not found');

    if (entry.userId !== userId) {
      throw new ForbiddenException('Access denied. You cannot modify another user’s journal.');
    }

    return await this.prisma.journalEntry.update({
      where: { id: entryId },
      data: {
        ...(dto.title ? { title: dto.title.trim() } : {}),
        ...(dto.scriptureRef !== undefined ? { scriptureRef: dto.scriptureRef } : {}),
        ...(dto.content ? { content: dto.content.trim() } : {}),
        ...(dto.prayer !== undefined ? { prayer: dto.prayer } : {}),
        ...(dto.mood !== undefined ? { mood: dto.mood } : {}),
        ...(dto.tags ? { tagsJson: dto.tags } : {}),
      },
    });
  }

  async deleteJournalEntry(entryId: string, userId: string) {
    const entry = await this.prisma.journalEntry.findUnique({ where: { id: entryId } });
    if (!entry) throw new NotFoundException('Journal entry not found');

    if (entry.userId !== userId) {
      throw new ForbiddenException('Access denied. You cannot delete another user’s journal.');
    }

    await this.prisma.journalEntry.delete({ where: { id: entryId } });
    return { message: 'Journal reflection deleted successfully' };
  }
}
