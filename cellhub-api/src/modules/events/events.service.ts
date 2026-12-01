import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { RsvpStatus } from '@prisma/client';

export interface CreateEventDto {
  title: string;
  slug: string;
  description: string;
  location?: string;
  isOnline?: boolean;
  meetingLink?: string;
  startsAt: string;
  endsAt?: string;
  maxAttendees?: number;
  bannerUrl?: string;
  communityId?: string;
  cellId?: string;
}

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async listEvents(currentUserId?: string) {
    const events = await this.prisma.event.findMany({
      where: { startsAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      orderBy: { startsAt: 'asc' },
      include: {
        organizer: { select: { id: true, username: true, profile: true } },
        _count: { select: { attendees: true } },
        attendees: currentUserId ? { where: { userId: currentUserId } } : false,
      },
    });

    return events.map((e) => ({
      ...e,
      myRsvp: e.attendees?.[0]?.status || null,
    }));
  }

  async createEvent(organizerId: string, dto: CreateEventDto) {
    const slug = dto.slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-');
    const existing = await this.prisma.event.findUnique({ where: { slug } });
    if (existing) throw new BadRequestException('An event with this slug already exists.');

    return await this.prisma.event.create({
      data: {
        title: dto.title.trim(),
        slug,
        description: dto.description.trim(),
        location: dto.location,
        isOnline: !!dto.isOnline,
        meetingLink: dto.meetingLink,
        startsAt: new Date(dto.startsAt),
        endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
        maxAttendees: dto.maxAttendees,
        bannerUrl: dto.bannerUrl,
        organizerId,
        communityId: dto.communityId,
        cellId: dto.cellId,
        attendees: {
          create: {
            userId: organizerId,
            status: RsvpStatus.GOING,
          },
        },
      },
    });
  }

  async getEventByIdOrSlug(idOrSlug: string, currentUserId?: string) {
    const event = await this.prisma.event.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        organizer: { select: { id: true, username: true, profile: true } },
        community: { select: { id: true, name: true, slug: true } },
        cell: { select: { id: true, name: true, slug: true } },
        _count: { select: { attendees: true } },
        attendees: currentUserId ? { where: { userId: currentUserId } } : false,
      },
    });

    if (!event) throw new NotFoundException('Event not found');

    return {
      ...event,
      myRsvp: event.attendees?.[0]?.status || null,
    };
  }

  async rsvp(eventId: string, userId: string, status: RsvpStatus = RsvpStatus.GOING) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { attendees: true } } },
    });

    if (!event) throw new NotFoundException('Event not found');

    if (event.maxAttendees && event._count.attendees >= event.maxAttendees && status === RsvpStatus.GOING) {
      throw new BadRequestException('Event has reached maximum capacity.');
    }

    return await this.prisma.eventAttendee.upsert({
      where: { eventId_userId: { eventId, userId } },
      create: { eventId, userId, status },
      update: { status, registeredAt: new Date() },
    });
  }

  async cancelRsvp(eventId: string, userId: string) {
    await this.prisma.eventAttendee.deleteMany({
      where: { eventId, userId },
    });
    return { message: 'RSVP cancelled successfully' };
  }

  async getAttendees(eventId: string) {
    return await this.prisma.eventAttendee.findMany({
      where: { eventId },
      include: {
        user: { select: { id: true, username: true, profile: true } },
      },
      orderBy: { registeredAt: 'asc' },
    });
  }

  async getMyEvents(userId: string) {
    return await this.prisma.eventAttendee.findMany({
      where: { userId, status: RsvpStatus.GOING },
      include: {
        event: {
          include: {
            organizer: { select: { id: true, username: true, profile: true } },
          },
        },
      },
      orderBy: { event: { startsAt: 'asc' } },
    });
  }
}
