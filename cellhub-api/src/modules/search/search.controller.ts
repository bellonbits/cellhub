import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Search & Discovery')
@Controller('search')
@UseGuards(SessionAuthGuard)
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: 'Global search across people, scripture posts, cells, and prayers' })
  async search(
    @Query('q') query: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.searchService.searchAll(query, userId);
  }
}
