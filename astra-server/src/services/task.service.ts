import type { TaskStatus, Priority } from "@prisma/client";
import prisma from "../lib/prisma.js";
import { NotFoundError, ValidationError } from "../lib/errors.js";
import { ActivityService } from "./activity.service.js";
import { dateRangeFilter } from "../lib/utils.js";

export class TaskService {
  static async create(data: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    dueDate?: string;
    startDate?: string;
    estimatedMinutes?: number;
    sortOrder?: number;
    projectId?: string;
    parentId?: string;
    tagIds?: string[];
  }) {
    const {
      tagIds,
      dueDate,
      startDate,
      status,
      priority,
      projectId,
      parentId,
      ...rest
    } = data;

    const task = await prisma.task.create({
      data: {
        ...rest,
        status: (status as TaskStatus) ?? undefined,
        priority: (priority as Priority) ?? undefined,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        ...(projectId && { project: { connect: { id: projectId } } }),
        ...(parentId && { parent: { connect: { id: parentId } } }),
        ...(tagIds?.length && {
          tags: { connect: tagIds.map((id) => ({ id })) },
        }),
      },
      include: { tags: true },
    });

    await ActivityService.log("TASK", task.id, "CREATED");
    return task;
  }

  static async list(params: {
    projectId?: string;
    parentId?: string | null;
    status?: string | string[];
    priority?: string;
    tagIds?: string[];
    dueDateFrom?: string;
    dueDateTo?: string;
    search?: string;
    standalone?: boolean;
    limit: number;
    offset: number;
  }) {
    const where: Record<string, unknown> = {};

    if (params.projectId) where.projectId = params.projectId;
    if (params.standalone) where.projectId = null;

    if (params.parentId !== undefined) {
      where.parentId = params.parentId;
    }

    if (params.status) {
      if (Array.isArray(params.status)) {
        where.status = { in: params.status };
      } else {
        where.status = params.status;
      }
    }

    if (params.priority) where.priority = params.priority;

    if (params.tagIds?.length) {
      where.tags = { some: { id: { in: params.tagIds } } };
    }

    const dueDateFilter = dateRangeFilter(params.dueDateFrom, params.dueDateTo);
    if (dueDateFilter) where.dueDate = dueDateFilter;

    if (params.search) {
      where.OR = [
        { title: { contains: params.search } },
        { description: { contains: params.search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: { tags: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        skip: params.offset,
        take: params.limit,
      }),
      prisma.task.count({ where }),
    ]);

    return { items, total };
  }

  static async getById(id: string) {
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        tags: true,
        subtasks: true,
        timeEntries: true,
        notes: true,
      },
    });

    if (!task) throw new NotFoundError("Task", id);
    return task;
  }

  static async update(
    id: string,
    data: {
      title?: string;
      description?: string | null;
      status?: string;
      priority?: string;
      dueDate?: string | null;
      startDate?: string | null;
      estimatedMinutes?: number | null;
      sortOrder?: number;
      tagIds?: string[];
    }
  ) {
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Task", id);

    const { tagIds, dueDate, startDate, status, priority, ...rest } = data;

    const updateData: Record<string, unknown> = { ...rest };

    if (status !== undefined) {
      updateData.status = status;
      if (status === "DONE" && existing.status !== "DONE") {
        updateData.completedAt = new Date();
      } else if (status !== "DONE" && existing.status === "DONE") {
        updateData.completedAt = null;
      }
    }
    if (priority !== undefined) updateData.priority = priority;
    if (dueDate !== undefined) {
      updateData.dueDate = dueDate ? new Date(dueDate) : null;
    }
    if (startDate !== undefined) {
      updateData.startDate = startDate ? new Date(startDate) : null;
    }
    if (tagIds !== undefined) {
      updateData.tags = { set: tagIds.map((tid) => ({ id: tid })) };
    }

    const task = await prisma.task.update({
      where: { id },
      data: updateData,
      include: { tags: true },
    });

    const changedFields = Object.keys(data);
    await ActivityService.log("TASK", id, "UPDATED", { changedFields });
    return task;
  }

  static async delete(id: string) {
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Task", id);

    await prisma.task.delete({ where: { id } });
    await ActivityService.log("TASK", id, "DELETED");
    return { id, deleted: true };
  }

  static async move(
    id: string,
    data: { projectId?: string | null; parentId?: string | null }
  ) {
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Task", id);

    const updateData: Record<string, unknown> = {};

    if (data.projectId !== undefined) {
      updateData.projectId = data.projectId;
    }

    if (data.parentId !== undefined) {
      if (data.parentId !== null) {
        if (data.parentId === id) {
          throw new ValidationError("A task cannot be its own parent.");
        }

        const parent = await prisma.task.findUnique({
          where: { id: data.parentId },
        });
        if (!parent) throw new NotFoundError("Task (parent)", data.parentId);

        let currentId: string | null = parent.parentId;
        while (currentId) {
          if (currentId === id) {
            throw new ValidationError(
              "Cannot move task: this would create a circular parent chain."
            );
          }
          const ancestor = await prisma.task.findUnique({
            where: { id: currentId },
            select: { parentId: true },
          });
          currentId = ancestor?.parentId ?? null;
        }
      }

      updateData.parentId = data.parentId;
    }

    const task = await prisma.task.update({
      where: { id },
      data: updateData,
      include: { tags: true },
    });

    await ActivityService.log("TASK", id, "MOVED", {
      projectId: data.projectId,
      parentId: data.parentId,
    });
    return task;
  }

  static async search(params: { query: string; limit: number; offset: number }) {
    const where = {
      OR: [
        { title: { contains: params.query } },
        { description: { contains: params.query } },
      ],
    };

    const [items, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: { tags: true },
        orderBy: { updatedAt: "desc" as const },
        skip: params.offset,
        take: params.limit,
      }),
      prisma.task.count({ where }),
    ]);

    return { items, total };
  }
}
