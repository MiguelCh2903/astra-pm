import prisma from "../lib/prisma.js";
import { NotFoundError, ValidationError } from "../lib/errors.js";
import { dateRangeFilter } from "../lib/utils.js";
import { ActivityService } from "./activity.service.js";

export class TimeEntryService {
  static async create(data: {
    taskId: string;
    description?: string;
    startTime: string;
    endTime?: string;
    durationMinutes?: number;
  }) {
    let duration = data.durationMinutes;

    if (data.endTime) {
      duration = Math.round(
        (new Date(data.endTime).getTime() - new Date(data.startTime).getTime()) / 60000
      );
    } else if (!duration) {
      throw new ValidationError(
        "Either endTime or durationMinutes must be provided."
      );
    }

    const task = await prisma.task.findUnique({ where: { id: data.taskId } });
    if (!task) throw new NotFoundError("Task", data.taskId);

    const entry = await prisma.timeEntry.create({
      data: {
        taskId: data.taskId,
        description: data.description,
        startTime: new Date(data.startTime),
        endTime: data.endTime ? new Date(data.endTime) : undefined,
        durationMinutes: duration,
      },
    });

    await ActivityService.log("TIME_ENTRY", entry.id, "CREATED", {
      taskId: data.taskId,
      durationMinutes: duration,
    });

    return entry;
  }

  static async list(params: {
    taskId?: string;
    from?: string;
    to?: string;
    limit: number;
    offset: number;
  }) {
    const where: Record<string, unknown> = {};

    if (params.taskId) where.taskId = params.taskId;
    const startTimeFilter = dateRangeFilter(params.from, params.to);
    if (startTimeFilter) where.startTime = startTimeFilter;

    const [items, total] = await Promise.all([
      prisma.timeEntry.findMany({
        where,
        include: { task: { select: { id: true, title: true } } },
        orderBy: { startTime: "desc" },
        skip: params.offset,
        take: params.limit,
      }),
      prisma.timeEntry.count({ where }),
    ]);

    return { items, total };
  }

  static async update(
    id: string,
    data: {
      description?: string | null;
      startTime?: string;
      endTime?: string | null;
      durationMinutes?: number;
    }
  ) {
    const existing = await prisma.timeEntry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("TimeEntry", id);

    const mergedStart = data.startTime
      ? new Date(data.startTime)
      : existing.startTime;
    const mergedEnd =
      data.endTime !== undefined
        ? data.endTime
          ? new Date(data.endTime)
          : null
        : existing.endTime;

    let duration = data.durationMinutes;
    if (mergedStart && mergedEnd) {
      duration = Math.round(
        (mergedEnd.getTime() - mergedStart.getTime()) / 60000
      );
    }

    const entry = await prisma.timeEntry.update({
      where: { id },
      data: {
        description: data.description,
        startTime: data.startTime ? new Date(data.startTime) : undefined,
        endTime:
          data.endTime !== undefined
            ? data.endTime
              ? new Date(data.endTime)
              : null
            : undefined,
        durationMinutes: duration,
      },
    });

    await ActivityService.log("TIME_ENTRY", entry.id, "UPDATED", {
      taskId: entry.taskId,
      durationMinutes: entry.durationMinutes,
    });

    return entry;
  }

  static async delete(id: string) {
    const existing = await prisma.timeEntry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("TimeEntry", id);

    await prisma.timeEntry.delete({ where: { id } });

    await ActivityService.log("TIME_ENTRY", id, "DELETED", {
      taskId: existing.taskId,
    });

    return { id };
  }
}
