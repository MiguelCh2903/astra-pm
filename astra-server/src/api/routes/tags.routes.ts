import { Router } from "express";
import { TagService } from "../../services/tag.service.js";
import { paginatedResponse } from "../../lib/utils.js";
import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from "../../constants.js";

const router = Router();

// GET /api/tags
router.get("/", async (req, res, next) => {
  try {
    const search = req.query.search as string | undefined;
    const includeCounts = req.query.includeCounts === "true";

    const limit = Math.min(
      Math.max(parseInt(req.query.limit as string) || DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT
    );
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    const { items, total } = await TagService.list({
      search,
      includeCounts,
      limit,
      offset,
    });

    res.json(paginatedResponse(items, total, offset));
  } catch (error) {
    next(error);
  }
});

export default router;
