import { Router } from "express";
import { TaskService } from "../../services/task.service.js";
import { paginatedResponse } from "../../lib/utils.js";
import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from "../../constants.js";

const router = Router();

// GET /api/tasks
router.get("/", async (req, res, next) => {
  try {
    const projectId = req.query.projectId as string | undefined;
    const parentId = req.query.parentId as string | undefined;
    const priority = req.query.priority as string | undefined;
    const search = req.query.search as string | undefined;
    const dueDateFrom = req.query.dueDateFrom as string | undefined;
    const dueDateTo = req.query.dueDateTo as string | undefined;
    const standalone =
      req.query.standalone === "true" ? true : undefined;

    let status: string | string[] | undefined;
    if (req.query.status) {
      const raw = req.query.status as string;
      status = raw.includes(",") ? raw.split(",") : raw;
    }

    const tagIds = req.query.tagIds
      ? (req.query.tagIds as string).split(",")
      : undefined;

    const limit = Math.min(
      Math.max(parseInt(req.query.limit as string) || DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT
    );
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    const { items, total } = await TaskService.list({
      projectId,
      parentId,
      status,
      priority,
      tagIds,
      dueDateFrom,
      dueDateTo,
      search,
      standalone,
      limit,
      offset,
    });

    res.json(paginatedResponse(items, total, offset));
  } catch (error) {
    next(error);
  }
});

// GET /api/tasks/:id
router.get("/:id", async (req, res, next) => {
  try {
    const task = await TaskService.getById(req.params.id);
    res.json(task);
  } catch (error) {
    next(error);
  }
});

export default router;
