import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CellsService, CreateCellDto, CreateMeetingDto, RecordAttendanceDto } from './cells.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Cells (Youth Small Groups)')
@Controller('cells')
@UseGuards(SessionAuthGuard)
export class CellsController {
  constructor(private readonly cellsService: CellsService) {}

  @Get()
  @ApiOperation({ summary: 'List all cell fellowships' })
  async listCells(@CurrentUser('id') userId: string) {
    return await this.cellsService.listCells(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new cell fellowship' })
  async createCell(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateCellDto,
  ) {
    return await this.cellsService.createCell(userId, dto);
  }

  @Get(':cellId')
  @ApiOperation({ summary: 'Get cell details by ID or slug' })
  async getCell(
    @Param('cellId') cellId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.cellsService.getCellByIdOrSlug(cellId, userId);
  }

  @Post(':cellId/join')
  @ApiOperation({ summary: 'Join cell group' })
  async joinCell(
    @Param('cellId') cellId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.cellsService.joinCell(cellId, userId);
  }

  @Post(':cellId/leave')
  @ApiOperation({ summary: 'Leave cell group' })
  async leaveCell(
    @Param('cellId') cellId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.cellsService.leaveCell(cellId, userId);
  }

  @Get(':cellId/members')
  @ApiOperation({ summary: 'Get members of cell group' })
  async getMembers(@Param('cellId') cellId: string) {
    return await this.cellsService.getMembers(cellId);
  }

  @Get(':cellId/meetings')
  @ApiOperation({ summary: 'Get cell meetings schedule' })
  async getMeetings(@Param('cellId') cellId: string) {
    return await this.cellsService.getMeetings(cellId);
  }

  @Post(':cellId/meetings')
  @ApiOperation({ summary: 'Schedule a cell meeting (Leader only)' })
  async createMeeting(
    @Param('cellId') cellId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateMeetingDto,
  ) {
    return await this.cellsService.createMeeting(cellId, userId, dto);
  }

  @Post(':cellId/attendance')
  @ApiOperation({ summary: 'Record cell attendance (Leader only)' })
  async recordAttendance(
    @Param('cellId') cellId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: RecordAttendanceDto,
  ) {
    return await this.cellsService.recordAttendance(cellId, userId, dto);
  }

  @Get(':cellId/study')
  @ApiOperation({ summary: 'Get study materials and guides for this cell' })
  async getStudyMaterials(@Param('cellId') cellId: string) {
    return await this.cellsService.getStudyMaterials(cellId);
  }

  @Post(':cellId/announcements')
  @ApiOperation({ summary: 'Publish cell announcement (Leader only)' })
  async postAnnouncement(
    @Param('cellId') cellId: string,
    @CurrentUser('id') userId: string,
    @Body('title') title: string,
    @Body('content') content: string,
  ) {
    return await this.cellsService.postAnnouncement(cellId, userId, title, content);
  }
}
