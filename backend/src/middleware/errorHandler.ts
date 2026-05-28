import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/errors.js";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: true,
      message: err.errors.map((e) => e.message).join("; "),
      timestamp: new Date().toISOString(),
    });
  }

  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: true,
      message: err.message,
      timestamp: new Date().toISOString(),
    });
  }

  console.error("[GLOBAL_ERROR]", err);

  return res.status(500).json({
    error: true,
    message: err instanceof Error ? err.message : "Internal server error",
    timestamp: new Date().toISOString(),
  });
}
