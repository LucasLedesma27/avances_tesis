import fs from "node:fs";
import path from "node:path";
import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";

type RequestSample = {
  method: string;
  path: string;
  status: number;
  durationMs: number;
  timestamp: string;
};

type WorkflowEvent = {
  workflow: string;
  status: "success" | "failed";
  executionId?: string;
  message?: string;
  durationMs?: number;
  timestamp: string;
};

const startedAt = new Date();
const recentRequests: RequestSample[] = [];
const workflowEvents: WorkflowEvent[] = [];

const metrics = {
  totalRequests: 0,
  totalErrors: 0,
  totalLatencyMs: 0,
  maxLatencyMs: 0,
};

function trim<T>(items: T[], max: number) {
  while (items.length > max) {
    items.shift();
  }
}

export function recordRequest(sample: Omit<RequestSample, "timestamp">) {
  metrics.totalRequests += 1;
  metrics.totalLatencyMs += sample.durationMs;
  metrics.maxLatencyMs = Math.max(metrics.maxLatencyMs, sample.durationMs);

  if (sample.status >= 500) {
    metrics.totalErrors += 1;
  }

  recentRequests.push({
    ...sample,
    timestamp: new Date().toISOString(),
  });
  trim(recentRequests, 100);
}

export async function recordWorkflowEvent(event: Omit<WorkflowEvent, "timestamp">) {
  const row: WorkflowEvent = {
    ...event,
    timestamp: new Date().toISOString(),
  };

  workflowEvents.push(row);
  trim(workflowEvents, 100);

  if (event.status === "failed") {
    logger.error("Evento de workflow n8n", undefined, row);
  } else {
    logger.info("Evento de workflow n8n", row);
  }

  await prisma.auditoria.create({
    data: {
      accion: event.status === "failed" ? "workflow_fallido" : "workflow_ejecutado",
      entidad: "n8n",
      detalle: `${event.workflow}${event.executionId ? ` #${event.executionId}` : ""}${
        event.message ? ` - ${event.message}` : ""
      }`,
    },
  });

  return row;
}

export async function getObservabilitySnapshot() {
  const now = Date.now();
  const uptimeSeconds = Math.floor((now - startedAt.getTime()) / 1000);
  const totalRequests = metrics.totalRequests;
  const failedWorkflows = workflowEvents.filter((event) => event.status === "failed").length;
  const avgLatencyMs =
    totalRequests === 0 ? 0 : Math.round(metrics.totalLatencyMs / totalRequests);

  const [dbOk, auditoria, historial] = await Promise.all([
    checkDatabase(),
    prisma.auditoria.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.historialEvento.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return {
    status: dbOk ? "ok" : "degraded",
    startedAt: startedAt.toISOString(),
    uptimeSeconds,
    database: dbOk ? "ok" : "error",
    requests: {
      total: totalRequests,
      errors: metrics.totalErrors,
      errorRate:
        totalRequests === 0 ? 0 : Number(((metrics.totalErrors / totalRequests) * 100).toFixed(2)),
      avgLatencyMs,
      maxLatencyMs: metrics.maxLatencyMs,
      recent: [...recentRequests].reverse(),
    },
    workflows: {
      total: workflowEvents.length,
      failed: failedWorkflows,
      lastStatus: workflowEvents.at(-1)?.status ?? "none",
      recent: [...workflowEvents].reverse(),
    },
    activity: {
      auditoria: auditoria.map((item) => ({
        id: item.id,
        type: "auditoria",
        title: item.accion,
        detail: item.detalle,
        timestamp: item.createdAt,
      })),
      historial: historial.map((item) => ({
        id: item.id,
        type: "historial",
        title: item.evento,
        detail: item.detalle,
        timestamp: item.createdAt,
      })),
    },
    logs: readRecentLogs(50),
  };
}

async function checkDatabase() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error("Healthcheck de base de datos fallido", error);
    return false;
  }
}

function readRecentLogs(limit: number) {
  const logDir = process.env.LOG_DIR ?? path.join(process.cwd(), "logs");
  const logFile = path.join(logDir, "backend.log");

  if (!fs.existsSync(logFile)) {
    return [];
  }

  const lines = fs.readFileSync(logFile, "utf8").trim().split(/\r?\n/).filter(Boolean);

  return lines.slice(-limit).reverse().map((line) => {
    try {
      return JSON.parse(line);
    } catch {
      return { level: "info", message: line };
    }
  });
}
