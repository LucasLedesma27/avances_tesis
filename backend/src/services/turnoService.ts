import { TurnoNoDisponibleError } from "../lib/errors.js";
import { turnoRepository } from "../repositories/turnoRepository.js";
import { usuarioRepository } from "../repositories/usuarioRepository.js";
import * as planificacionService from "./planificacionService.js";

export { TurnoNoDisponibleError };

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
