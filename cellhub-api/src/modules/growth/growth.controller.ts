import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GrowthService, CreateJournalEntryDto } from './growth.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Spiritual Growth & Devotionals')
@Controller('growth')
@UseGuards(SessionAuthGuard)
export class GrowthController {
  constructor(private readonly growthService: GrowthService) {}

  @Get('devotionals')
  @ApiOperation({ summary: 'List recent spiritual devotionals' })
  async listDevotionals(@Query('category') category?: string) {
    return await this.growthService.listDevotionals(category);
  }

  @Get('devotionals/today')
  @ApiOperation({ summary: 'Get current day devotional' })
  async getTodayDevotional() {
    return await this.growthService.getTodayDevotional();
  }

  @Get('devotionals/:devotionalId')
  @ApiOperation({ summary: 'Get devotional by ID' })
  async getDevotional(@Param('devotionalId') devotionalId: string) {
    return await this.growthService.getDevotionalById(devotionalId);
  }

  @Get('bible/books')
  @ApiOperation({ summary: 'List canon Bible books' })
  async getBibleBooks() {
    return await this.growthService.getBibleBooks();
  }

  @Get('bible/books/:bookId/chapters/:chapter')
  @ApiOperation({ summary: 'Get chapter verses from Bible' })
  async getChapter(
    @Param('bookId') bookId: string,
    @Param('chapter') chapter: string,
  ) {
    return await this.growthService.getChapter(bookId, parseInt(chapter, 10));
  }

  @Get('reading-plans')
  @ApiOperation({ summary: 'List guided reading plans and user progress' })
  async getReadingPlans(@CurrentUser('id') userId: string) {
    return await this.growthService.getReadingPlans(userId);
  }

  @Post('reading-plans/:planId/progress')
  @ApiOperation({ summary: 'Update day progress on reading plan' })
  async updatePlanProgress(
    @Param('planId') planId: string,
    @CurrentUser('id') userId: string,
    @Body('completedDay') completedDay: number,
  ) {
    return await this.growthService.updatePlanProgress(planId, userId, completedDay);
  }

  // ===============================
  // PERSONAL JOURNAL (CONFIDENTIAL)
  // ===============================

  @Get('journal')
  @ApiOperation({ summary: 'List private personal reflections' })
  async listJournalEntries(@CurrentUser('id') userId: string) {
    return await this.growthService.listJournalEntries(userId);
  }

  @Post('journal')
  @ApiOperation({ summary: 'Create private spiritual reflection' })
  async createJournalEntry(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateJournalEntryDto,
  ) {
    return await this.growthService.createJournalEntry(userId, dto);
  }

  @Get('journal/:entryId')
  @ApiOperation({ summary: 'Read private personal journal entry' })
  async getJournalEntry(
    @Param('entryId') entryId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.growthService.getJournalEntry(entryId, userId);
  }

  @Patch('journal/:entryId')
  @ApiOperation({ summary: 'Update private personal journal entry' })
  async updateJournalEntry(
    @Param('entryId') entryId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: Partial<CreateJournalEntryDto>,
  ) {
    return await this.growthService.updateJournalEntry(entryId, userId, dto);
  }

  @Delete('journal/:entryId')
  @ApiOperation({ summary: 'Delete private personal journal entry' })
  async deleteJournalEntry(
    @Param('entryId') entryId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.growthService.deleteJournalEntry(entryId, userId);
  }
}
