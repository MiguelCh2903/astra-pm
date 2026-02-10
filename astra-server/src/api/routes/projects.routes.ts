import { Router } from "express";
import { ProjectService } from "../../services/project.service.js";
import { paginatedResponse } from "../../lib/utils.js";
import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from "../../constants.js";

const router = Router();

// GET /api/projects
router.get("/", async (req, res, next) => {
  try {
    const status = req.query.status as string | undefined;
    const priority = req.query.priority as string | undefined;
    const search = req.query.search as string | undefined;
    const tagIds = req.query.tagIds
      ? (req.query.tagIds as string).split(",")
      : undefined;
    const limit = Math.min(
      Math.max(parseInt(req.query.limit as string) || DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT
    );
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    const { items, total } = await ProjectService.list({
      status,
      priority,
      search,
      tagIds,
      limit,
      offset,
    });

    res.json(paginatedResponse(items, total, offset));
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:id
router.get("/:id", async (req, res, next) => {
  try {
    const project = await ProjectService.getById(req.params.id);
    res.json(project);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:id/summary
router.get("/:id/summary", async (req, res, next) => {
  try {
    const summary = await ProjectService.getSummary(req.params.id);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

export default router;
