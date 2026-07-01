import type { NextFunction, Request, Response } from "express";
import { logger } from "../lib/logger.js";

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

function getClientKey(req: Request) {
  return req.ip || req.socket.remoteAddress || "unknown";
}

export function rateLimit(options?: { windowMs?: number; max?: number }) {
  const windowMs = options?.windowMs ?? Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
  const max = options?.max ?? Number(process.env.RATE_LIMIT_MAX ?? 120);

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = getClientKey(req);
    const current = buckets.get(key);

    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    current.count += 1;
    const remaining = Math.max(max - current.count, 0);
    const retryAfter = Math.ceil((current.resetAt - now) / 1000);

    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(Math.ceil(current.resetAt / 1000)));

    if (current.count > max) {
      res.setHeader("Retry-After", String(retryAfter));
      logger.warn("Rate limit excedido", {
        ip: key,
        path: req.originalUrl,
        method: req.method,
      });
      res.status(429).json({
        error: true,
        code: "RATE_LIMIT_EXCEEDED",
        message: "Demasiadas solicitudes. Intente nuevamente en unos segundos.",
        retryAfter,
      });
      return;
    }

    next();
  };
}

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}, 60_000).unref();
