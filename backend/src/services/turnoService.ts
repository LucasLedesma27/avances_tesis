import { TurnoNoDisponibleError, notFoundError } from "../lib/errors.js";
import { formatIsoDate } from "../lib/fechas.js";
import { formatTimeUtc } from "../lib/time.js";
import { turnoRepository } from "../repositories/turnoRepository.js";
import { usuarioRepository } from "../repositories/usuarioRepository.js";
import * as planificacionService from "./planificacionService.js";

export { TurnoNoDisponibleError };

function turnoDateTime(fecha: Date, hora: Date): number {
  return new Date(`${formatIsoDate(fecha)}T${formatTimeUtc(hora)}:00`).getTime();
}

export async function validarDuplicado(fecha: Date, hora: Date) {
  return turnoRepository.findDuplicado(fecha, hora);
}

export async function crearTurno(
  usuarioId: number,
  fecha: Date,
  hora: Date,
  observaciones?: string | null,
) {
  const slot = await planificacionService.validarSlotParaTurno(fecha, hora);
  if (!slot.valida) {
    throw new TurnoNoDisponibleError(slot.motivo ?? "Turno no disponible");
  }

  const duplicado = await validarDuplicado(fecha, hora);
  if (duplicado) {
    throw new TurnoNoDisponibleError("Ya existe un turno reservado en ese horario");
  }

  return turnoRepository.create({
    usuarioId,
    fecha,
    hora,
    estado: "reservado",
    observaciones: observaciones ?? null,
  });
}

export async function listMisTurnos(telegramId: bigint) {
  return turnoRepository.listByTelegramId(telegramId);
}

export async function listTurnosDelDia(fecha: Date) {
  const start = new Date(fecha);
  start.setHours(0, 0, 0, 0);
  const end = new Date(fecha);
  end.setHours(23, 59, 59, 999);
  return turnoRepository.listDelDia(start, end);
}

export async function cancelarTurno(id: number) {
  return turnoRepository.cancelar(id);
}

export async function cancelarTurnoReservado(telegramId: bigint, turnoId?: number) {
  const reservados = await turnoRepository.listReservadosFuturosByTelegram(telegramId);
  const ahora = Date.now();
  const futuros = reservados.filter((t) => turnoDateTime(t.fecha, t.hora) >= ahora);

  if (!futuros.length) {
    throw notFoundError("No tenés turnos reservados para cancelar");
  }

  const objetivo = turnoId ? futuros.find((t) => t.id === turnoId) : futuros[0];
  if (!objetivo) {
    throw notFoundError("Turno no encontrado o no te pertenece");
  }

  return turnoRepository.cancelar(objetivo.id);
}

export async function listTurnosParaRecordatorio(horasAntes = 24) {
  const ahora = new Date();
  const limite = ahora.getTime() + horasAntes * 60 * 60 * 1000;

  const desde = new Date(ahora);
  desde.setHours(0, 0, 0, 0);
  const hasta = new Date(limite);
  hasta.setDate(hasta.getDate() + 2);

  const candidatos = await turnoRepository.listReservadosEnVentana(desde, hasta);

  return candidatos.filter((t) => {
    const ms = turnoDateTime(t.fecha, t.hora);
    return ms >= ahora.getTime() && ms <= limite;
  });
}

export async function dashboardStats() {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const manana = new Date(hoy);
  manana.setDate(manana.getDate() + 1);

  const proximaSemana = new Date(hoy);
  proximaSemana.setDate(proximaSemana.getDate() + 7);

  const [
    turnosHoy,
    turnosTotal,
    usuariosTotal,
    turnosSemana,
    cancelaciones,
    proximosTurnos,
  ] = await Promise.all([
    turnoRepository.countReservadosEnRango(hoy, manana),
    turnoRepository.countReservados(),
    usuarioRepository.count(),
    turnoRepository.countReservadosEnRango(hoy, proximaSemana),
    turnoRepository.countCancelados(),
    turnoRepository.listProximosReservados(hoy, 5),
  ]);

  return {
    turnosHoy,
    turnosTotal,
    usuariosTotal,
    turnosSemana,
    cancelaciones,
    proximosTurnos,
  };
}
