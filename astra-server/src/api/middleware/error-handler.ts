import type { Request, Response, NextFunction } from "express";
import {
  AstraError,
  NotFoundError,
  ValidationError,
  ConflictError,
} from "../../lib/errors.js";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof NotFoundError) {
    res.status(404).json({ error: err.message });
    return;
  }

  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }

  if (err instanceof ConflictError) {
    res.status(409).json({ error: err.message });
    return;
  }

  if (err instanceof AstraError) {
    res.status(500).json({ error: err.message });
    return;
  }

  const message =
    err instanceof Error ? err.message : "An unexpected error occurred";
  res.status(500).json({ error: message });
}
