import { prisma } from "../lib/prisma.js";

export async function upsertUsuario(telegramId: bigint, nombre?: string) {
  return prisma.usuario.upsert({
    where: { telegramId },
    update: { nombre: nombre ?? undefined },
    create: { telegramId, nombre, estado: "idle" },
  });
}

export async function getUsuarioByTelegram(telegramId: bigint) {
  return prisma.usuario.findUnique({ where: { telegramId } });
}

export async function iniciarFlujoTurno(telegramId: bigint) {
  return prisma.usuario.update({
    where: { telegramId },
    data: { estado: "esperando_fecha", fechaTemp: null, horaTemp: null },
  });
}

export async function guardarFechaTemp(telegramId: bigint, fecha: Date) {
  return prisma.usuario.update({
    where: { telegramId },
    data: { fechaTemp: fecha, estado: "esperando_hora" },
  });
}

export async function guardarHoraTemp(telegramId: bigint, hora: Date) {
  return prisma.usuario.update({
    where: { telegramId },
    data: { horaTemp: hora },
  });
}

export async function resetearUsuario(telegramId: bigint) {
  return prisma.usuario.update({
    where: { telegramId },
    data: { estado: "idle", fechaTemp: null, horaTemp: null },
  });
}
