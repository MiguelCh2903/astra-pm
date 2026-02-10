import { Prisma } from "@prisma/client";
import prisma from "../lib/prisma.js";
import { NotFoundError, ConflictError } from "../lib/errors.js";
import { ActivityService } from "./activity.service.js";

export class TagService {
  static async create(data: { name: string; color?: string }) {
    try {
      const tag = await prisma.tag.create({
        data: {
          name: data.name,
          color: data.color,
        },
      });

      await ActivityService.log("TAG", tag.id, "CREATED", {
        name: tag.name,
      });

      return tag;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError(
          `A tag with the name '${data.name}' already exists.`
        );
      }
      throw error;
    }
  }

  static async list(params: {
    search?: string;
    includeCounts?: boolean;
    limit: number;
    offset: number;
  }) {
    const where: Record<string, unknown> = {};

    if (params.search) {
      where.name = { contains: params.search };
    }

    const include = params.includeCounts
      ? { _count: { select: { tasks: true, projects: true } } }
      : undefined;

    const [items, total] = await Promise.all([
      prisma.tag.findMany({
        where,
        include,
        orderBy: { name: "asc" },
        skip: params.offset,
        take: params.limit,
      }),
      prisma.tag.count({ where }),
    ]);

    return { items, total };
  }

  static async getById(id: string) {
    const tag = await prisma.tag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundError("Tag", id);
    return tag;
  }

  static async update(id: string, data: { name?: string; color?: string | null }) {
    const existing = await prisma.tag.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Tag", id);

    try {
      const tag = await prisma.tag.update({
        where: { id },
        data: {
          name: data.name,
          color: data.color,
        },
      });

      await ActivityService.log("TAG", tag.id, "UPDATED", {
        name: tag.name,
      });

      return tag;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError(
          `A tag with the name '${data.name}' already exists.`
        );
      }
      throw error;
    }
  }

  static async delete(id: string) {
    const existing = await prisma.tag.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Tag", id);

    await prisma.tag.delete({ where: { id } });

    await ActivityService.log("TAG", id, "DELETED", {
      name: existing.name,
    });

    return { id };
  }
}
