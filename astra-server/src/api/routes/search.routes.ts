import { Router } from "express";
import { DashboardService } from "../../services/dashboard.service.js";
import { paginatedResponse } from "../../lib/utils.js";
import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from "../../constants.js";

const router = Router();

// GET /api/search?query=...
router.get("/", async (req, res, next) => {
  try {
    const query = req.query.query as string;
    if (!query) {
      res.status(400).json({ error: "query parameter is required" });
      return;
    }

    const entityTypes = req.query.entityTypes
      ? (req.query.entityTypes as string).split(",")
      : undefined;

    const limit = Math.min(
      Math.max(parseInt(req.query.limit as string) || DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT
    );
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    const { results, total } = await DashboardService.globalSearch(
      query,
      entityTypes,
      limit,
      offset
    );

    res.json(paginatedResponse(results, total, offset));
  } catch (error) {
    next(error);
  }
});

export default router;
