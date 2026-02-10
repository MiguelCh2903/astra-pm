import { Router } from "express";
import { DashboardService } from "../../services/dashboard.service.js";
import { ActivityService } from "../../services/activity.service.js";
import { parseJsonField } from "../../lib/utils.js";
import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from "../../constants.js";

const router = Router();

// GET /api/dashboard
router.get("/dashboard", async (req, res, next) => {
  try {
    const upcomingDays = Math.min(
      Math.max(parseInt(req.query.upcomingDays as string) || 7, 1),
      30
    );
    const recentActivityCount = Math.min(
      Math.max(parseInt(req.query.recentActivityCount as string) || 10, 1),
      50
    );

    const summary = await DashboardService.getSummary(
      upcomingDays,
      recentActivityCount
    );
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

// GET /api/activity
router.get("/activity", async (req, res, next) => {
  try {
    const entityType = req.query.entityType as string | undefined;
    const entityId = req.query.entityId as string | undefined;
    const limit = Math.min(
      Math.max(parseInt(req.query.limit as string) || DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT
    );
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    const { entries, total } = await ActivityService.list({
      entityType,
      entityId,
      limit,
      offset,
    });

    const mapped = entries.map((e) => ({
      id: e.id,
      entityType: e.entityType,
      entityId: e.entityId,
      action: e.action,
      details: parseJsonField(e.details),
      timestamp: e.timestamp.toISOString(),
    }));

    res.json({
      data: mapped,
      total,
      count: mapped.length,
      offset,
      has_more: total > offset + mapped.length,
      next_offset: total > offset + mapped.length ? offset + mapped.length : null,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
