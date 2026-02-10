import { Router } from "express";
import { TimeEntryService } from "../../services/time-entry.service.js";
import { paginatedResponse } from "../../lib/utils.js";
import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from "../../constants.js";

const router = Router();

// GET /api/time-entries
router.get("/", async (req, res, next) => {
  try {
    const taskId = req.query.taskId as string | undefined;
    const from = req.query.from as string | undefined;
    const to = req.query.to as string | undefined;

    const limit = Math.min(
      Math.max(parseInt(req.query.limit as string) || DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT
    );
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    const { items, total } = await TimeEntryService.list({
      taskId,
      from,
      to,
      limit,
      offset,
    });

    res.json(paginatedResponse(items, total, offset));
  } catch (error) {
    next(error);
  }
});

export default router;
