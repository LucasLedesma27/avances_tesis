import fs from "node:fs";
import path from "node:path";

type LogLevel = "info" | "warn" | "error";

const logDir = process.env.LOG_DIR ?? path.join(process.cwd(), "logs");
const logFile = path.join(logDir, "backend.log");

function serializeError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
    };
  }
  return error;
}

function write(level: LogLevel, message: string, meta?: Record<string, unknown>) {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...meta,
  };

  const line = JSON.stringify(entry) + "\n";

  if (level === "error") {
    console.error(line.trim());
  } else if (level === "warn") {
    console.warn(line.trim());
  } else {
    console.log(line.trim());
  }

  try {
    fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(logFile, line, "utf8");
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "error",
        message: "No se pudo escribir el archivo de logs",
        timestamp: new Date().toISOString(),
        error: serializeError(error),
      }),
    );
  }
}

export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => write("info", message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => write("warn", message, meta),
  error: (message: string, error?: unknown, meta?: Record<string, unknown>) =>
    write("error", message, { ...meta, error: serializeError(error) }),
};
