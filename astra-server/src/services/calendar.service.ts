import prisma from "../lib/prisma.js";
import { NotFoundError, ValidationError } from "../lib/errors.js";
import { dateRangeFilter } from "../lib/utils.js";
import { ActivityService } from "./activity.service.js";

export class CalendarService {
  static async create(data: {
    title: string;
    description?: string;
    location?: string;
    startTime: string;
    endTime?: string;
    allDay?: boolean;
    recurrenceRule?: string;
    projectId?: string;
  }) {
    if (data.endTime && new Date(data.endTime) <= new Date(data.startTime)) {
      throw new ValidationError("endTime must be after startTime.");
    }

    const event = await prisma.calendarEvent.create({
      data: {
        title: data.title,
        description: data.description,
        location: data.location,
        startTime: new Date(data.startTime),
        endTime: data.endTime ? new Date(data.endTime) : undefined,
        allDay: data.allDay ?? false,
        recurrenceRule: data.recurrenceRule,
        projectId: data.projectId,
      },
    });

    await ActivityService.log("CALENDAR_EVENT", event.id, "CREATED", {
      title: event.title,
    });

    return event;
  }

  static async list(params: {
    from?: string;
    to?: string;
    projectId?: string;
    allDay?: boolean;
    limit: number;
    offset: number;
  }) {
    const where: Record<string, unknown> = {};

    const startTimeFilter = dateRangeFilter(params.from, params.to);
    if (startTimeFilter) where.startTime = startTimeFilter;
    if (params.projectId) where.projectId = params.projectId;
    if (params.allDay !== undefined) where.allDay = params.allDay;

    const [items, total] = await Promise.all([
      prisma.calendarEvent.findMany({
        where,
        orderBy: { startTime: "asc" },
        skip: params.offset,
        take: params.limit,
      }),
      prisma.calendarEvent.count({ where }),
    ]);

    return { items, total };
  }

  static async getById(id: string) {
    const event = await prisma.calendarEvent.findUnique({ where: { id } });
    if (!event) throw new NotFoundError("CalendarEvent", id);
    return event;
  }

  static async update(
    id: string,
    data: {
      title?: string;
      description?: string | null;
      location?: string | null;
      startTime?: string;
      endTime?: string | null;
      allDay?: boolean;
      recurrenceRule?: string | null;
      projectId?: string | null;
    }
  ) {
    const existing = await prisma.calendarEvent.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("CalendarEvent", id);

    const mergedStart = data.startTime
      ? new Date(data.startTime)
      : existing.startTime;
    const mergedEnd =
      data.endTime !== undefined
        ? data.endTime
          ? new Date(data.endTime)
          : null
        : existing.endTime;

    if (mergedEnd && mergedEnd <= mergedStart) {
      throw new ValidationError("endTime must be after startTime.");
    }

    const event = await prisma.calendarEvent.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        location: data.location,
        startTime: data.startTime ? new Date(data.startTime) : undefined,
        endTime: data.endTime !== undefined ? (data.endTime ? new Date(data.endTime) : null) : undefined,
        allDay: data.allDay,
        recurrenceRule: data.recurrenceRule,
        projectId: data.projectId,
      },
    });

    await ActivityService.log("CALENDAR_EVENT", event.id, "UPDATED", {
      title: event.title,
    });

    return event;
  }

  static async delete(id: string) {
    const existing = await prisma.calendarEvent.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("CalendarEvent", id);

    await prisma.calendarEvent.delete({ where: { id } });

    await ActivityService.log("CALENDAR_EVENT", id, "DELETED", {
      title: existing.title,
    });

    return { id };
  }
}
