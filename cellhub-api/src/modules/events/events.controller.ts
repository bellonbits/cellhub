import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { EventsService, CreateEventDto } from './events.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RsvpStatus } from '@prisma/client';

@ApiTags('Fellowship Events & Gatherings')
@Controller('events')
@UseGuards(SessionAuthGuard)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'List upcoming fellowship events' })
  async listEvents(@CurrentUser('id') userId: string) {
    return await this.eventsService.listEvents(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a fellowship gathering or event' })
  async createEvent(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateEventDto,
  ) {
    return await this.eventsService.createEvent(userId, dto);
  }

  @Get('my-events')
  @ApiOperation({ summary: 'Get events current user is attending' })
  async getMyEvents(@CurrentUser('id') userId: string) {
    return await this.eventsService.getMyEvents(userId);
  }

  @Get(':eventId')
  @ApiOperation({ summary: 'Get event details' })
  async getEvent(
    @Param('eventId') eventId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.eventsService.getEventByIdOrSlug(eventId, userId);
  }

  @Post(':eventId/rsvp')
  @ApiOperation({ summary: 'RSVP to an event (GOING, MAYBE, DECLINED)' })
  async rsvp(
    @Param('eventId') eventId: string,
    @CurrentUser('id') userId: string,
    @Body('status') status?: RsvpStatus,
  ) {
    return await this.eventsService.rsvp(eventId, userId, status);
  }

  @Delete(':eventId/rsvp')
  @ApiOperation({ summary: 'Cancel RSVP' })
  async cancelRsvp(
    @Param('eventId') eventId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.eventsService.cancelRsvp(eventId, userId);
  }

  @Get(':eventId/attendees')
  @ApiOperation({ summary: 'Get attendee list for event' })
  async getAttendees(@Param('eventId') eventId: string) {
    return await this.eventsService.getAttendees(eventId);
  }
}
