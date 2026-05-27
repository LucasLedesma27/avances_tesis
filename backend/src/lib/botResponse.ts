import type { HistorialEvento, Horario, Turno, Usuario } from "@prisma/client";

/** Respuestas snake_case para compatibilidad con el workflow n8n (ex Postgres). */

export function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function formatTime(d: Date): string {
  const h = d.getUTCHours().toString().padStart(2, "0");
  const m = d.getUTCMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

export function mapUsuario(u: Usuario) {
  return {
    id: u.id,
    telegram_id: u.telegramId.toString(),
    nombre: u.nombre,
    estado: u.estado,
    fecha_temp: u.fechaTemp ? formatDate(u.fechaTemp) : null,
    hora_temp: u.horaTemp ? formatTime(u.horaTemp) : null,
    created_at: u.createdAt,
    updated_at: u.updatedAt,
  };
}

export function mapHorario(h: Pick<Horario, "id" | "hora" | "activo">) {
  return {
    id: h.id,
    hora: formatTime(h.hora),
    activo: h.activo,
  };
}

export function mapTurno(t: Turno) {
  return {
    id: t.id,
    usuario_id: t.usuarioId,
    fecha: formatDate(t.fecha),
    hora: formatTime(t.hora),
    estado: t.estado,
    observaciones: t.observaciones,
    created_at: t.createdAt,
  };
}

export function mapTurnoListItem(
  t: Pick<Turno, "id" | "fecha" | "hora" | "estado" | "observaciones" | "createdAt">,
) {
  return {
    id: t.id,
    fecha: formatDate(t.fecha),
    hora: formatTime(t.hora),
    estado: t.estado,
    observaciones: t.observaciones,
    created_at: t.createdAt,
  };
}

export function mapHistorial(h: HistorialEvento) {
  return {
    id: h.id,
    telegram_id: h.telegramId.toString(),
    evento: h.evento,
    detalle: h.detalle,
    created_at: h.createdAt,
  };
}
