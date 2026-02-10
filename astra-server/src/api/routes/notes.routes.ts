import { Router } from "express";
import { NoteService } from "../../services/note.service.js";
import { paginatedResponse } from "../../lib/utils.js";
import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from "../../constants.js";

const router = Router();

// GET /api/notes
router.get("/", async (req, res, next) => {
  try {
    const taskId = req.query.taskId as string | undefined;
    const projectId = req.query.projectId as string | undefined;
    const search = req.query.search as string | undefined;

    const limit = Math.min(
      Math.max(parseInt(req.query.limit as string) || DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT
    );
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    const { items, total } = await NoteService.list({
      taskId,
      projectId,
      search,
      limit,
      offset,
    });

    res.json(paginatedResponse(items, total, offset));
  } catch (error) {
    next(error);
  }
});

export default router;
