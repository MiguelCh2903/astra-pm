import prisma from "../lib/prisma.js";

export class ActivityService {
  static async log(
    entityType: string,
    entityId: string,
    action: string,
    details?: Record<string, unknown>
  ): Promise<void> {
    await prisma.activityLog.create({
      data: {
        entityType,
        entityId,
        action,
        details: details ? JSON.stringify(details) : null,
      },
    });
  }

  static async list(params: {
    entityType?: string;
    entityId?: string;
    limit: number;
    offset: number;
  }): Promise<{
    entries: Array<{
      id: string;
      entityType: string;
      entityId: string;
      action: string;
      details: string | null;
      timestamp: Date;
    }>;
    total: number;
  }> {
    const where: Record<string, unknown> = {};
    if (params.entityType) where.entityType = params.entityType;
    if (params.entityId) where.entityId = params.entityId;

    const [entries, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        orderBy: { timestamp: "desc" },
        skip: params.offset,
        take: params.limit,
      }),
      prisma.activityLog.count({ where }),
    ]);

    return { entries, total };
  }
}
