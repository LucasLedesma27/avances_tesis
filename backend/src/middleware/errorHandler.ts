import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/errors.js";
import { logger } from "../lib/logger.js";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: true,
      code: "VALIDATION_ERROR",
      message: "Datos inválidos",
      details: err.flatten(),
      timestamp: new Date().toISOString(),
    });
  }

  if (err instanceof AppError) {
    if (err.status >= 500) {
      logger.error("Error controlado", err, { status: err.status, code: err.code });
    }

    return res.status(err.status).json({
      error: true,
      code: err.code,
      message: err.message,
      details: err.details,
      timestamp: new Date().toISOString(),
    });
  }

  logger.error("Error global no controlado", err);

  return res.status(500).json({
    error: true,
    code: "INTERNAL_SERVER_ERROR",
    message: "Internal server error",
    timestamp: new Date().toISOString(),
  });
}
