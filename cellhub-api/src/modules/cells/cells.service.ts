import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { MemberRole, AttendanceStatus } from '@prisma/client';

export interface CreateCellDto {
  name: string;
  slug: string;
  description?: string;
  zone?: string;
  locationName?: string;
  meetingDay?: string;
  meetingTime?: string;
  isAcceptingMembers?: boolean;
  avatarUrl?: string;
}

export interface CreateMeetingDto {
  title: string;
  topic?: string;
  scriptureRef?: string;
  scheduledAt: string;
  location?: string;
  notes?: string;
}

export interface RecordAttendanceDto {
  meetingId: string;
  records: Array<{
    memberId: string;
    status: AttendanceStatus;
  }>;
}

@Injectable()
export class CellsService {
  constructor(private readonly prisma: PrismaService) {}

  async listCells(currentUserId?: string) {
    const cells = await this.prisma.cell.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        leader: { select: { id: true, username: true, profile: true } },
        _count: { select: { members: true, meetings: true } },
        members: currentUserId ? { where: { userId: currentUserId } } : false,
      },
    });

    return cells.map((c) => ({
      ...c,
      isMember: (c.members?.length || 0) > 0,
      memberRole: c.members?.[0]?.role || null,
    }));
  }

  async createCell(leaderId: string, dto: CreateCellDto) {
    const slug = dto.slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-');

    const existing = await this.prisma.cell.findUnique({ where: { slug } });
    if (existing) throw new BadRequestException('A cell with this slug already exists.');

    const cell = await this.prisma.cell.create({
      data: {
        name: dto.name.trim(),
        slug,
        description: dto.description,
        zone: dto.zone,
        leaderId,
        locationName: dto.locationName,
        meetingDay: dto.meetingDay,
        meetingTime: dto.meetingTime,
        isAcceptingMembers: dto.isAcceptingMembers ?? true,
        avatarUrl: dto.avatarUrl,
        members: {
          create: {
            userId: leaderId,
            role: MemberRole.LEADER,
          },
        },
      },
    });

    return cell;
  }

  async getCellByIdOrSlug(idOrSlug: string, currentUserId?: string) {
    const cell = await this.prisma.cell.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        leader: { select: { id: true, username: true, profile: true } },
        announcements: { orderBy: { createdAt: 'desc' }, take: 5 },
        studyMaterials: { orderBy: { createdAt: 'desc' }, take: 5 },
        meetings: { orderBy: { scheduledAt: 'desc' }, take: 5 },
        _count: { select: { members: true, meetings: true } },
        members: currentUserId ? { where: { userId: currentUserId } } : false,
      },
    });

    if (!cell) throw new NotFoundException('Cell fellowship not found');

    return {
      ...cell,
      isMember: (cell.members?.length || 0) > 0,
      memberRole: cell.members?.[0]?.role || null,
    };
  }

  async joinCell(cellId: string, userId: string) {
    const cell = await this.prisma.cell.findUnique({ where: { id: cellId } });
    if (!cell) throw new NotFoundException('Cell fellowship not found');
    if (!cell.isAcceptingMembers) {
      throw new BadRequestException('This cell group is currently at capacity or not accepting new members.');
    }

    const member = await this.prisma.cellMember.upsert({
      where: { cellId_userId: { cellId, userId } },
      create: { cellId, userId, role: MemberRole.MEMBER },
      update: {},
    });

    return { message: 'Joined cell group successfully', member };
  }

  async leaveCell(cellId: string, userId: string) {
    const member = await this.prisma.cellMember.findUnique({
      where: { cellId_userId: { cellId, userId } },
    });

    if (!member) throw new BadRequestException('You are not a member of this cell.');
    if (member.role === MemberRole.LEADER) {
      throw new BadRequestException('Cell leader cannot leave without transferring leadership.');
    }

    await this.prisma.cellMember.delete({
      where: { cellId_userId: { cellId, userId } },
    });

    return { message: 'Successfully left cell group' };
  }

  async getMembers(cellId: string) {
    return await this.prisma.cellMember.findMany({
      where: { cellId },
      include: {
        user: { select: { id: true, username: true, profile: true } },
      },
      orderBy: { joinedAt: 'asc' },
    });
  }

  async createMeeting(cellId: string, userId: string, dto: CreateMeetingDto) {
    const member = await this.prisma.cellMember.findUnique({
      where: { cellId_userId: { cellId, userId } },
    });

    if (!member || member.role !== MemberRole.LEADER) {
      throw new ForbiddenException('Only cell leaders can schedule cell meetings.');
    }

    return await this.prisma.cellMeeting.create({
      data: {
        cellId,
        title: dto.title.trim(),
        topic: dto.topic,
        scriptureRef: dto.scriptureRef,
        scheduledAt: new Date(dto.scheduledAt),
        location: dto.location,
        notes: dto.notes,
      },
    });
  }

  async getMeetings(cellId: string) {
    return await this.prisma.cellMeeting.findMany({
      where: { cellId },
      orderBy: { scheduledAt: 'desc' },
      include: {
        _count: { select: { attendances: true } },
      },
    });
  }

  async recordAttendance(cellId: string, userId: string, dto: RecordAttendanceDto) {
    const member = await this.prisma.cellMember.findUnique({
      where: { cellId_userId: { cellId, userId } },
    });

    if (!member || member.role !== MemberRole.LEADER) {
      throw new ForbiddenException('Only cell leaders are authorized to record attendance.');
    }

    const results: any[] = [];
    for (const rec of dto.records) {
      const attendance = await this.prisma.cellAttendance.upsert({
        where: {
          meetingId_memberId: {
            meetingId: dto.meetingId,
            memberId: rec.memberId,
          },
        },
        create: {
          meetingId: dto.meetingId,
          memberId: rec.memberId,
          status: rec.status,
          recordedById: userId,
        },
        update: {
          status: rec.status,
          recordedById: userId,
          recordedAt: new Date(),
        },
      });
      results.push(attendance);
    }

    return { message: `Attendance recorded for ${results.length} cell members`, count: results.length };
  }

  async getAttendance(meetingId: string, cellId: string, userId: string) {
    const member = await this.prisma.cellMember.findUnique({
      where: { cellId_userId: { cellId, userId } },
    });

    if (!member) throw new ForbiddenException('Must be a member of this cell to view attendance.');

    return await this.prisma.cellAttendance.findMany({
      where: { meetingId },
      include: {
        member: {
          include: {
            user: { select: { id: true, username: true, profile: true } },
          },
        },
      },
    });
  }

  async postAnnouncement(cellId: string, userId: string, title: string, content: string) {
    const member = await this.prisma.cellMember.findUnique({
      where: { cellId_userId: { cellId, userId } },
    });

    if (!member || member.role !== MemberRole.LEADER) {
      throw new ForbiddenException('Only cell leaders can post cell announcements.');
    }

    return await this.prisma.cellAnnouncement.create({
      data: {
        cellId,
        authorId: userId,
        title: title.trim(),
        content: content.trim(),
      },
    });
  }

  async getStudyMaterials(cellId: string) {
    return await this.prisma.cellStudyMaterial.findMany({
      where: { cellId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
