import express from "express";
import cors from "cors";
import { healthRouter } from "./routes/health.js";
import { authRouter } from "./routes/auth.js";
import { adminRouter } from "./routes/admin.js";
import { botRouter } from "./routes/bot.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { rateLimit } from "./middleware/rateLimit.js";
import { requestLogger } from "./middleware/requestLogger.js";

function resolveCorsOrigin() {
  const configuredOrigins = process.env.CORS_ORIGIN ?? "http://localhost:5173";
  const origins = configuredOrigins.split(",").map((origin) => origin.trim()).filter(Boolean);

  return (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => {
    if (!origin || origins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origen CORS no permitido: ${origin}`));
  };
}

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.set("json replacer", (_key: string, value: unknown) =>
    typeof value === "bigint" ? value.toString() : value,
  );

  app.use(cors({ origin: resolveCorsOrigin() }));
  app.use(express.json({ limit: process.env.JSON_BODY_LIMIT ?? "1mb" }));
  app.use(requestLogger);
  app.use(rateLimit());

  app.use(healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/bot", botRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
