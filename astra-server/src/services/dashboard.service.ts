import prisma from "../lib/prisma.js";
import { parseJsonField } from "../lib/utils.js";
import type { DashboardSummary, SearchResult } from "../types.js";

export class DashboardService {
  static async getSummary(
    upcomingDays: number,
    recentActivityCount: number
  ): Promise<DashboardSummary> {
    const now = new Date();
    const futureDate = new Date(
      now.getTime() + upcomingDays * 24 * 60 * 60 * 1000
    );
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

    // Week start: Monday of current week
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
    const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);

    const [
      tasksByStatus,
      tasksByPriority,
      overdueTasks,
      upcomingEvents,
      recentActivity,
      activeProjects,
      todayTimeEntries,
      weeklyActivityLogs,
      timeEntriesWithTasks,
    ] = await Promise.all([
      prisma.task.groupBy({ by: ["status"], _count: { id: true } }),
      prisma.task.groupBy({ by: ["priority"], _count: { id: true } }),
      prisma.task.count({
        where: {
          dueDate: { lt: now },
          status: { notIn: ["DONE", "CANCELLED"] },
        },
      }),
      prisma.calendarEvent.findMany({
        where: { startTime: { gte: now, lte: futureDate } },
        orderBy: { startTime: "asc" },
        take: 10,
        select: {
          id: true,
          title: true,
          startTime: true,
          endTime: true,
        },
      }),
      prisma.activityLog.findMany({
        orderBy: { timestamp: "desc" },
        take: recentActivityCount,
      }),
      prisma.project.count({ where: { status: "ACTIVE" } }),
      prisma.timeEntry.aggregate({
        where: { startTime: { gte: todayStart, lt: todayEnd } },
        _sum: { durationMinutes: true },
      }),
      prisma.activityLog.findMany({
        where: { timestamp: { gte: weekStart, lt: weekEnd } },
        select: { timestamp: true },
      }),
      prisma.timeEntry.findMany({
        where: { durationMinutes: { not: null } },
        select: {
          durationMinutes: true,
          task: { select: { projectId: true } },
        },
      }),
    ]);

    // Build weekly_activity: [Mon, Tue, Wed, Thu, Fri, Sat, Sun] (index 0=Mon, 6=Sun)
    const weekly_activity = [0, 0, 0, 0, 0, 0, 0];
    for (const entry of weeklyActivityLogs) {
      const dayIndex = (entry.timestamp.getDay() + 6) % 7;
      weekly_activity[dayIndex]++;
    }

    // Build time_by_project: projectId -> total durationMinutes
    const time_by_project: Record<string, number> = {};
    for (const entry of timeEntriesWithTasks) {
      if (entry.durationMinutes === null) continue;
      const key = entry.task?.projectId ?? "__standalone__";
      time_by_project[key] = (time_by_project[key] ?? 0) + entry.durationMinutes;
    }

    return {
      tasks_by_status: Object.fromEntries(
        tasksByStatus.map((g) => [g.status, g._count.id])
      ),
      tasks_by_priority: Object.fromEntries(
        tasksByPriority.map((g) => [g.priority, g._count.id])
      ),
      overdue_tasks: overdueTasks,
      upcoming_events: upcomingEvents.map((e) => ({
        id: e.id,
        title: e.title,
        startTime: e.startTime.toISOString(),
        endTime: e.endTime?.toISOString() ?? null,
      })),
      recent_activity: recentActivity.map((a) => ({
        id: a.id,
        entityType: a.entityType,
        action: a.action,
        timestamp: a.timestamp.toISOString(),
        details: parseJsonField(a.details),
      })),
      active_projects: activeProjects,
      total_time_logged_today_minutes:
        todayTimeEntries._sum.durationMinutes ?? 0,
      weekly_activity,
      time_by_project,
    };
  }

  static async globalSearch(
    query: string,
    entityTypes?: string[],
    limit: number = 20,
    offset: number = 0
  ): Promise<{ results: SearchResult[]; total: number }> {
    const searchTypes = entityTypes ?? [
      "PROJECT",
      "TASK",
      "CALENDAR_EVENT",
      "TAG",
      "NOTE",
    ];

    const allResults: SearchResult[] = [];
    const searchPromises: Promise<void>[] = [];

    if (searchTypes.includes("PROJECT")) {
      searchPromises.push(
        prisma.project
          .findMany({
            where: {
              OR: [
                { title: { contains: query } },
                { description: { contains: query } },
              ],
            },
            select: { id: true, title: true, description: true },
          })
          .then((projects) => {
            for (const p of projects) {
              const matchedField = p.title
                .toLowerCase()
                .includes(query.toLowerCase())
                ? "title"
                : "description";
              const content =
                matchedField === "title"
                  ? p.title
                  : (p.description ?? "");
              allResults.push({
                entity_type: "PROJECT",
                id: p.id,
                title: p.title,
                snippet: content.slice(0, 200),
                matched_field: matchedField,
              });
            }
          })
      );
    }

    if (searchTypes.includes("TASK")) {
      searchPromises.push(
        prisma.task
          .findMany({
            where: {
              OR: [
                { title: { contains: query } },
                { description: { contains: query } },
              ],
            },
            select: { id: true, title: true, description: true },
          })
          .then((tasks) => {
            for (const t of tasks) {
              const matchedField = t.title
                .toLowerCase()
                .includes(query.toLowerCase())
                ? "title"
                : "description";
              const content =
                matchedField === "title"
                  ? t.title
                  : (t.description ?? "");
              allResults.push({
                entity_type: "TASK",
                id: t.id,
                title: t.title,
                snippet: content.slice(0, 200),
                matched_field: matchedField,
              });
            }
          })
      );
    }

    if (searchTypes.includes("CALENDAR_EVENT")) {
      searchPromises.push(
        prisma.calendarEvent
          .findMany({
            where: {
              OR: [
                { title: { contains: query } },
                { description: { contains: query } },
              ],
            },
            select: { id: true, title: true, description: true },
          })
          .then((events) => {
            for (const e of events) {
              const matchedField = e.title
                .toLowerCase()
                .includes(query.toLowerCase())
                ? "title"
                : "description";
              const content =
                matchedField === "title"
                  ? e.title
                  : (e.description ?? "");
              allResults.push({
                entity_type: "CALENDAR_EVENT",
                id: e.id,
                title: e.title,
                snippet: content.slice(0, 200),
                matched_field: matchedField,
              });
            }
          })
      );
    }

    if (searchTypes.includes("TAG")) {
      searchPromises.push(
        prisma.tag
          .findMany({
            where: { name: { contains: query } },
            select: { id: true, name: true },
          })
          .then((tags) => {
            for (const t of tags) {
              allResults.push({
                entity_type: "TAG",
                id: t.id,
                title: t.name,
                snippet: t.name,
                matched_field: "name",
              });
            }
          })
      );
    }

    if (searchTypes.includes("NOTE")) {
      searchPromises.push(
        prisma.note
          .findMany({
            where: { content: { contains: query } },
            select: { id: true, content: true },
          })
          .then((notes) => {
            for (const n of notes) {
              allResults.push({
                entity_type: "NOTE",
                id: n.id,
                title: n.content.slice(0, 100),
                snippet: n.content.slice(0, 200),
                matched_field: "content",
              });
            }
          })
      );
    }

    await Promise.all(searchPromises);

    const total = allResults.length;
    const paged = allResults.slice(offset, offset + limit);

    return { results: paged, total };
  }
}
