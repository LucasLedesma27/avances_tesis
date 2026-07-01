import { Router } from "express";
import { z } from "zod";
import { requireN8nKey } from "../middleware/auth.js";
import {
  mapHistorial,
  mapHorario,
  mapTurno,
  mapTurnoListItem,
  mapUsuario,
} from "../lib/botResponse.js";
import * as usuarioService from "../services/usuarioService.js";
import * as horarioService from "../services/horarioService.js";
import * as historialService from "../services/historialService.js";
import * as planificacionService from "../services/planificacionService.js";
import { AppError } from "../lib/errors.js";
import { parseTimeString } from "../lib/time.js";
import { formatIsoDate } from "../lib/fechas.js";
import { formatTimeUtc } from "../lib/time.js";
import * as turnoService from "../services/turnoService.js";
import { createWorkflowEvent } from "../controllers/observabilityController.js";

/**
 * API 1:1 con los nodos Postgres del workflow TurnoBot - Base SQL.
 * n8n puede migrar cada nodo PG por un HTTP Request equivalente.
 */
export const botRouter = Router();
botRouter.use(requireN8nKey);

botRouter.post("/observability/workflow-event", createWorkflowEvent);

const telegramIdParam = z.coerce.bigint();

function parseDate(s: string) {
  return new Date(`${s}T12:00:00`);
}

function parseTime(s: string) {
  return parseTimeString(s);
}

// PG - Crear o Actualizar Usuario
botRouter.post("/usuarios/upsert", async (req, res) => {
  const body = z
    .object({
      telegramId: z.union([z.string(), z.number()]),
      nombre: z.string().optional(),
    })
    .parse(req.body);

  const usuario = await usuarioService.upsertUsuario(
    BigInt(body.telegramId),
    body.nombre,
  );
  res.json(mapUsuario(usuario));
});

// PG - Leer Usuario (por telegram_id)
botRouter.get("/usuarios/:telegramId", async (req, res) => {
  const telegramId = telegramIdParam.parse(req.params.telegramId);
  const usuario = await usuarioService.getUsuarioByTelegram(telegramId);
  res.json(usuario ? mapUsuario(usuario) : null);
});

// PG - Iniciar Flujo Turno
botRouter.patch("/usuarios/:telegramId/iniciar-turno", async (req, res) => {
  const telegramId = telegramIdParam.parse(req.params.telegramId);
  const usuario = await usuarioService.iniciarFlujoTurno(telegramId);
  res.json(mapUsuario(usuario));
});

// PG - Guardar Fecha Temp
botRouter.patch("/usuarios/:telegramId/fecha-temp", async (req, res) => {
  const telegramId = telegramIdParam.parse(req.params.telegramId);
  const { fecha } = z.object({ fecha: z.string() }).parse(req.body);
  const fechaDate = parseDate(fecha);
  const validacion = await planificacionService.validarFechaParaTurno(fechaDate);
  if (!validacion.valida) {
    throw new AppError(validacion.motivo ?? "Fecha no válida", 400);
  }

  const usuario = await usuarioService.guardarFechaTemp(telegramId, fechaDate);
  res.json(mapUsuario(usuario));
});

// PG - Guardar Hora Temp
botRouter.patch("/usuarios/:telegramId/hora-temp", async (req, res) => {
  const telegramId = telegramIdParam.parse(req.params.telegramId);
  const { hora } = z.object({ hora: z.string() }).parse(req.body);
  const usuario = await usuarioService.guardarHoraTemp(
    telegramId,
    parseTime(hora),
  );
  res.json(mapUsuario(usuario));
});

// PG - Resetear Usuario / PG - Cancelar Flujo
botRouter.patch("/usuarios/:telegramId/reset", async (req, res) => {
  const telegramId = telegramIdParam.parse(req.params.telegramId);
  const usuario = await usuarioService.resetearUsuario(telegramId);
  res.json(mapUsuario(usuario));
});

// Validar fecha (día laborable, sin feriado, no pasado)
botRouter.get("/fechas/validar", async (req, res) => {
  const fecha = z.string().parse(req.query.fecha);
  const resultado = await planificacionService.validarFechaParaTurno(parseDate(fecha));
  res.json({
    valida: resultado.valida,
    motivo: resultado.motivo ?? null,
  });
});

// Horarios disponibles para una fecha (algoritmo de planificación)
botRouter.get("/turnos/disponibles", async (req, res) => {
  const fecha = z.string().parse(req.query.fecha);
  const slots = await planificacionService.listSlotsDisponibles(parseDate(fecha));
  res.json({ fecha, horarios: slots });
});

// PG - Validar Horario
botRouter.get("/horarios/validar", async (req, res) => {
  const hora = z.string().parse(req.query.hora);
  const slot = await horarioService.validarHorarioActivo(parseTime(hora));
  res.json(slot ? mapHorario(slot) : {});
});

// PG - Validar Duplicado
botRouter.get("/turnos/duplicado", async (req, res) => {
  const q = z.object({ fecha: z.string(), hora: z.string() }).parse(req.query);
  const turno = await turnoService.validarDuplicado(
    parseDate(q.fecha),
    parseTime(q.hora),
  );
  res.json(turno ? mapTurno(turno) : {});
});

// PG - Crear Turno
botRouter.post("/turnos", async (req, res) => {
  const body = z
    .object({
      usuarioId: z.number().int(),
      fecha: z.string(),
      hora: z.string(),
      observaciones: z.string().nullable().optional(),
    })
    .parse(req.body);

  const turno = await turnoService.crearTurno(
    body.usuarioId,
    parseDate(body.fecha),
    parseTime(body.hora),
    body.observaciones,
  );
  res.status(201).json(mapTurno(turno));
});

// PG - Mis turnos
botRouter.get("/turnos/mis-turnos/:telegramId", async (req, res) => {
  const telegramId = telegramIdParam.parse(req.params.telegramId);
  const turnos = await turnoService.listMisTurnos(telegramId);
  res.json(turnos.map(mapTurnoListItem));
});

// Cancelar turno reservado (próximo o por id)
botRouter.post("/turnos/cancelar-reserva", async (req, res) => {
  const body = z
    .object({
      telegramId: z.union([z.string(), z.number()]),
      turnoId: z.coerce.number().int().positive().optional(),
    })
    .parse(req.body);

  const turno = await turnoService.cancelarTurnoReservado(
    BigInt(body.telegramId),
    body.turnoId,
  );
  res.json(mapTurno(turno));
});

// Recordatorios: turnos en las próximas N horas
botRouter.get("/recordatorios/pendientes", async (req, res) => {
  const horas = z.coerce.number().int().min(1).max(72).parse(req.query.horas ?? 24);
  const turnos = await turnoService.listTurnosParaRecordatorio(horas);
  res.json(
    turnos.map((t) => ({
      id: t.id,
      telegramId: t.usuario.telegramId.toString(),
      nombre: t.usuario.nombre,
      fecha: formatIsoDate(t.fecha),
      hora: formatTimeUtc(t.hora),
    })),
  );
});

// PG - Historial *
botRouter.post("/historial", async (req, res) => {
  const body = z
    .object({
      telegramId: z.union([z.string(), z.number()]),
      evento: z.string(),
      detalle: z.string().optional(),
    })
    .parse(req.body);

  const row = await historialService.registrarEvento(
    BigInt(body.telegramId),
    body.evento,
    body.detalle,
  );
  res.status(201).json(mapHistorial(row));
});
