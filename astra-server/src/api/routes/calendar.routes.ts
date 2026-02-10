import { Router } from "express";
import { CalendarService } from "../../services/calendar.service.js";
import { paginatedResponse } from "../../lib/utils.js";
import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT } from "../../constants.js";

const router = Router();

// GET /api/events
router.get("/", async (req, res, next) => {
  try {
    const from = req.query.from as string | undefined;
    const to = req.query.to as string | undefined;
    const projectId = req.query.projectId as string | undefined;
    const allDay =
      req.query.allDay === "true"
        ? true
        : req.query.allDay === "false"
          ? false
          : undefined;

    const limit = Math.min(
      Math.max(parseInt(req.query.limit as string) || DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT
    );
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    const { items, total } = await CalendarService.list({
      from,
      to,
      projectId,
      allDay,
      limit,
      offset,
    });

    res.json(paginatedResponse(items, total, offset));
  } catch (error) {
    next(error);
  }
});

// GET /api/events/:id
router.get("/:id", async (req, res, next) => {
  try {
    const event = await CalendarService.getById(req.params.id);
    res.json(event);
  } catch (error) {
    next(error);
  }
});

export default router;
