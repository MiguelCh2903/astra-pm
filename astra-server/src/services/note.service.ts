import prisma from "../lib/prisma.js";
import { NotFoundError } from "../lib/errors.js";
import { ActivityService } from "./activity.service.js";

export class NoteService {
  static async create(data: {
    content: string;
    taskId?: string;
    projectId?: string;
  }) {
    const note = await prisma.note.create({
      data: {
        content: data.content,
        taskId: data.taskId,
        projectId: data.projectId,
      },
    });

    await ActivityService.log("NOTE", note.id, "CREATED", {
      contentPreview: note.content.slice(0, 100),
    });

    return note;
  }

  static async list(params: {
    taskId?: string;
    projectId?: string;
    search?: string;
    limit: number;
    offset: number;
  }) {
    const where: Record<string, unknown> = {};

    if (params.taskId) where.taskId = params.taskId;
    if (params.projectId) where.projectId = params.projectId;
    if (params.search) {
      where.content = { contains: params.search };
    }

    const [items, total] = await Promise.all([
      prisma.note.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: params.offset,
        take: params.limit,
      }),
      prisma.note.count({ where }),
    ]);

    return { items, total };
  }

  static async getById(id: string) {
    const note = await prisma.note.findUnique({ where: { id } });
    if (!note) throw new NotFoundError("Note", id);
    return note;
  }

  static async update(
    id: string,
    data: {
      content?: string;
      taskId?: string | null;
      projectId?: string | null;
    }
  ) {
    const existing = await prisma.note.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Note", id);

    const note = await prisma.note.update({
      where: { id },
      data: {
        content: data.content,
        taskId: data.taskId,
        projectId: data.projectId,
      },
    });

    await ActivityService.log("NOTE", note.id, "UPDATED", {
      contentPreview: note.content.slice(0, 100),
    });

    return note;
  }

  static async delete(id: string) {
    const existing = await prisma.note.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Note", id);

    await prisma.note.delete({ where: { id } });

    await ActivityService.log("NOTE", id, "DELETED", {
      contentPreview: existing.content.slice(0, 100),
    });

    return { id };
  }
}
