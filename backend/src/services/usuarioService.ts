import { usuarioRepository } from "../repositories/usuarioRepository.js";

export async function upsertUsuario(telegramId: bigint, nombre?: string) {
  return usuarioRepository.upsert(telegramId, nombre);
}

export async function getUsuarioByTelegram(telegramId: bigint) {
  return usuarioRepository.findByTelegramId(telegramId);
}

export async function iniciarFlujoTurno(telegramId: bigint) {
  return usuarioRepository.updateEstado(telegramId, {
    estado: "esperando_fecha",
    fechaTemp: null,
    horaTemp: null,
  });
}

export async function guardarFechaTemp(telegramId: bigint, fecha: Date) {
  return usuarioRepository.updateEstado(telegramId, {
    fechaTemp: fecha,
    estado: "esperando_hora",
  });
}

export async function guardarHoraTemp(telegramId: bigint, hora: Date) {
  return usuarioRepository.updateEstado(telegramId, { horaTemp: hora });
}

export async function resetearUsuario(telegramId: bigint) {
  return usuarioRepository.updateEstado(telegramId, {
    estado: "idle",
    fechaTemp: null,
    horaTemp: null,
  });
}
