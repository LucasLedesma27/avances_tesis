import type { Request, Response } from "express";
import { z } from "zod";
import {
  getObservabilitySnapshot,
  recordWorkflowEvent,
} from "../services/observabilityService.js";

const workflowEventSchema = z.object({
  workflow: z.string().trim().min(1).max(120),
  status: z.enum(["success", "failed"]),
  executionId: z.string().trim().max(120).optional(),
  message: z.string().trim().max(500).optional(),
  durationMs: z.coerce.number().int().nonnegative().optional(),
});

export async function getObservability(_req: Request, res: Response) {
  res.json(await getObservabilitySnapshot());
}

export async function createWorkflowEvent(req: Request, res: Response) {
  const body = workflowEventSchema.parse(req.body);
  const event = await recordWorkflowEvent(body);
  res.status(201).json(event);
}
