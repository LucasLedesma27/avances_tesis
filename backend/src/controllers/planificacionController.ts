import type { Request, Response } from "express";
import { z } from "zod";
import * as planificacionService from "../services/planificacionService.js";
import * as feriadoService from "../services/feriadoService.js";
import * as auditoriaService from "../services/auditoriaService.js";

export async function getConfig(_req: Request, res: Response) {
  res.json(await planificacionService.getPlanificacionConfig());
}

export async function getPreview(req: Request, res: Response) {
  const desde = req.query.desde ? String(req.query.desde) : undefined;
  const hasta = req.query.hasta ? String(req.query.hasta) : undefined;
  res.json(await planificacionService.generarPlanificacion(desde, hasta));
}

export async function aplicar(req: Request, res: Response) {
  const resultado = await planificacionService.aplicarPlanificacionHorarios();

  await auditoriaService.registrarAuditoria(
    req.user?.email,
    "aplicar_planificacion",
    "planificacion",
    `Franjas creadas: ${resultado.franjasCreadas}, actualizadas: ${resultado.franjasActualizadas}`,
  );

  res.json(resultado);
}

export async function getFeriados(req: Request, res: Response) {
  const year = req.query.year
    ? z.coerce.number().parse(req.query.year)
    : new Date().getFullYear();
  const rows = await feriadoService.listFeriados(year);
  res.json(rows.map(feriadoService.mapFeriado));
}

export async function sincronizarFeriados(req: Request, res: Response) {
  const year = z.coerce.number().default(new Date().getFullYear()).parse(req.body?.year);
  const rows = await feriadoService.sincronizarFeriadosNacionales(year);

  await auditoriaService.registrarAuditoria(
    req.user?.email,
    "sincronizar_feriados",
    "feriado",
    `Año ${year}: ${rows.length} feriados`,
  );

  res.json({
    sincronizados: rows.length,
    feriados: rows.map(feriadoService.mapFeriado),
  });
}
