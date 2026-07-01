import type { NextFunction, Request, Response } from "express";
import { logger } from "../lib/logger.js";
import { recordRequest } from "../services/observabilityService.js";

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const startedAt = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - startedAt;
    const level = res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";
    const meta = {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs,
      ip: req.ip,
    };

    recordRequest(meta);

    if (level === "error") {
      logger.error("Request finalizado con error", undefined, meta);
    } else if (level === "warn") {
      logger.warn("Request finalizado con advertencia", meta);
    } else {
      logger.info("Request finalizado", meta);
    }
  });

  next();
}
