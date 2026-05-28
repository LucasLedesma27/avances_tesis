import { prisma } from "../lib/prisma.js";

export const usuarioRepository = {
  upsert: (telegramId: bigint, nombre?: string) =>
    prisma.usuario.upsert({
      where: { telegramId },
      update: { nombre: nombre ?? undefined },
      create: { telegramId, nombre, estado: "idle" },
    }),

  findByTelegramId: (telegramId: bigint) =>
    prisma.usuario.findUnique({ where: { telegramId } }),

  updateEstado: (
    telegramId: bigint,
    data: {
      estado?: string;
      fechaTemp?: Date | null;
      horaTemp?: Date | null;
    },
  ) =>
    prisma.usuario.update({
      where: { telegramId },
      data,
    }),

  listAll: () =>
    prisma.usuario.findMany({
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { turnos: true } } },
    }),

  count: () => prisma.usuario.count(),
};
