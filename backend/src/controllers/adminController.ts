import type { Request, Response } from "express";
import * as turnoService from "../services/turnoService.js";
import * as analyticsService from "../services/analyticsService.js";
import { horarioRepository } from "../repositories/horarioRepository.js";

export async function getDashboard(_req: Request, res: Response) {
  const [stats, charts, horariosActivos] = await Promise.all([
    turnoService.dashboardStats(),
    analyticsService.getDashboardAnalytics(),
    horarioRepository.countActivos(),
  ]);

  res.json({
    ...stats,
    cancelados: stats.cancelaciones,
    horariosActivos,
    charts,
  });
}
