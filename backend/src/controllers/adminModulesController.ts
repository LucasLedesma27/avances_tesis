import type { Request, Response } from "express";
import { z } from "zod";
import * as turnoService from "../services/turnoService.js";
import * as horarioService from "../services/horarioService.js";
import * as auditoriaService from "../services/auditoriaService.js";
import { usuarioRepository } from "../repositories/usuarioRepository.js";
import { historialRepository } from "../repositories/historialRepository.js";
import { configuracionRepository } from "../repositories/configuracionRepository.js";
import { parseTimeString } from "../lib/time.js";

export async function getTurnos(req: Request, res: Response) {
  const fecha = req.query.fecha ? new Date(String(req.query.fecha)) : new Date();
  res.json(await turnoService.listTurnosDelDia(fecha));
}

export async function cancelarTurno(req: Request, res: Response) {
  const id = z.coerce.number().parse(req.params.id);
  const turno = await turnoService.cancelarTurno(id);

  await auditoriaService.registrarAuditoria(
    req.user?.email,
    "cancelar_turno",
    "turno",
    `Turno ${id} cancelado`,
  );

  res.json(turno);
}

export async function getHorarios(req: Request, res: Response) {
  const activoOnly = req.query.activo === "true";
  res.json(await horarioService.listHorarios(activoOnly));
}

export async function createHorario(req: Request, res: Response) {
  const { hora, activo } = z
    .object({ hora: z.string(), activo: z.boolean().optional() })
    .parse(req.body);

  const horario = await horarioService.createHorario(
    parseTimeString(hora),
    activo ?? true,
  );

  await auditoriaService.registrarAuditoria(
    req.user?.email,
    "crear_horario",
    "horario",
    `Horario ${hora}`,
  );

  res.status(201).json(horario);
}

export async function toggleHorario(req: Request, res: Response) {
  const id = z.coerce.number().parse(req.params.id);
  const activo = z.boolean().parse(req.body.activo);
  res.json(await horarioService.toggleHorario(id, activo));
}

export async function getUsuarios(_req: Request, res: Response) {
  res.json(await usuarioRepository.listAll());
}

export async function getHistorial(req: Request, res: Response) {
  const limit = z.coerce.number().min(1).max(200).default(50).parse(req.query.limit ?? 50);
  res.json(await historialRepository.list(limit));
}

export async function getConfiguracion(_req: Request, res: Response) {
  res.json(await configuracionRepository.list());
}

export async function updateConfiguracion(req: Request, res: Response) {
  const clave = z.string().parse(req.params.clave);
  const valor = z.string().parse(req.body.valor);

  const config = await configuracionRepository.upsert(clave, valor);

  await auditoriaService.registrarAuditoria(
    req.user?.email,
    "actualizar_configuracion",
    "configuracion",
    `${clave} actualizado`,
  );

  res.json(config);
}

export async function getAuditoria(_req: Request, res: Response) {
  res.json(await auditoriaService.listAuditoria(100));
}
