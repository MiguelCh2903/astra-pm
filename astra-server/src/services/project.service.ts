import type { ProjectStatus, Priority } from "@prisma/client";
import prisma from "../lib/prisma.js";
import { NotFoundError } from "../lib/errors.js";
import { ActivityService } from "./activity.service.js";

export class ProjectService {
  static async create(data: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    startDate?: string;
    dueDate?: string;
    tagIds?: string[];
  }) {
    const { tagIds, startDate, dueDate, status, priority, ...rest } = data;

    const project = await prisma.project.create({
      data: {
        ...rest,
        status: (status as ProjectStatus) ?? undefined,
        priority: (priority as Priority) ?? undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        ...(tagIds?.length && {
          tags: { connect: tagIds.map((id) => ({ id })) },
        }),
      },
      include: { tags: true },
    });

    await ActivityService.log("PROJECT", project.id, "CREATED");
    return project;
  }

  static async list(params: {
    status?: string;
    priority?: string;
    search?: string;
    tagIds?: string[];
    limit: number;
    offset: number;
  }) {
    const where: Record<string, unknown> = {};

    if (params.status) where.status = params.status;
    if (params.priority) where.priority = params.priority;
    if (params.search) {
      where.title = { contains: params.search };
    }
    if (params.tagIds?.length) {
      where.tags = { some: { id: { in: params.tagIds } } };
    }

    const [items, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: { tags: true },
        orderBy: { updatedAt: "desc" },
        skip: params.offset,
        take: params.limit,
      }),
      prisma.project.count({ where }),
    ]);

    return { items, total };
  }

  static async getById(id: string) {
    const project = await prisma.project.findUnique({
      where: { id },
      include: { tags: true },
    });

    if (!project) throw new NotFoundError("Project", id);
    return project;
  }

  static async update(
    id: string,
    data: {
      title?: string;
      description?: string | null;
      status?: string;
      priority?: string;
      startDate?: string | null;
      dueDate?: string | null;
      tagIds?: string[];
    }
  ) {
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Project", id);

    const { tagIds, startDate, dueDate, status, priority, ...rest } = data;

    const updateData: Record<string, unknown> = { ...rest };

    if (status !== undefined) {
      updateData.status = status;
      if (status === "COMPLETED" && existing.status !== "COMPLETED") {
        updateData.completedAt = new Date();
      } else if (status !== "COMPLETED" && existing.status === "COMPLETED") {
        updateData.completedAt = null;
      }
    }
    if (priority !== undefined) updateData.priority = priority;
    if (startDate !== undefined) {
      updateData.startDate = startDate ? new Date(startDate) : null;
    }
    if (dueDate !== undefined) {
      updateData.dueDate = dueDate ? new Date(dueDate) : null;
    }
    if (tagIds !== undefined) {
      updateData.tags = { set: tagIds.map((tid) => ({ id: tid })) };
    }

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
      include: { tags: true },
    });

    const changedFields = Object.keys(data);
    await ActivityService.log("PROJECT", id, "UPDATED", { changedFields });
    return project;
  }

  static async delete(id: string) {
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Project", id);

    await prisma.project.delete({ where: { id } });
    await ActivityService.log("PROJECT", id, "DELETED");
    return { id, deleted: true };
  }

  static async getSummary(id: string) {
    const project = await prisma.project.findUnique({
      where: { id },
      include: { tags: true },
    });
    if (!project) throw new NotFoundError("Project", id);

    const tasks = await prisma.task.findMany({
      where: { projectId: id },
      select: { status: true, priority: true },
    });

    const tasksByStatus: Record<string, number> = {};
    const tasksByPriority: Record<string, number> = {};
    for (const task of tasks) {
      tasksByStatus[task.status] = (tasksByStatus[task.status] || 0) + 1;
      tasksByPriority[task.priority] = (tasksByPriority[task.priority] || 0) + 1;
    }

    const timeResult = await prisma.timeEntry.aggregate({
      where: { task: { projectId: id } },
      _sum: { durationMinutes: true },
    });
    const totalTimeLogged = timeResult._sum.durationMinutes || 0;

    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const upcomingEvents = await prisma.calendarEvent.findMany({
      where: {
        projectId: id,
        startTime: { gte: now, lte: sevenDaysFromNow },
      },
      orderBy: { startTime: "asc" },
    });

    const taskIds = await prisma.task.findMany({
      where: { projectId: id },
      select: { id: true },
    });
    const entityIds = [id, ...taskIds.map((t) => t.id)];

    const recentActivity = await prisma.activityLog.findMany({
      where: { entityId: { in: entityIds } },
      orderBy: { timestamp: "desc" },
      take: 10,
    });

    return {
      project,
      tasks_by_status: tasksByStatus,
      tasks_by_priority: tasksByPriority,
      total_time_logged_minutes: totalTimeLogged,
      upcoming_events: upcomingEvents,
      recent_activity: recentActivity,
    };
  }
}
