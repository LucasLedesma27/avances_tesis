import { prisma } from "../lib/prisma.js";

export const turnoRepository = {
  findDuplicado: (fecha: Date, hora: Date) =>
    prisma.turno.findFirst({
      where: { fecha, hora, estado: "reservado" },
    }),

  create: (data: {
    usuarioId: number;
    fecha: Date;
    hora: Date;
    estado: string;
    observaciones: string | null;
  }) => prisma.turno.create({ data }),

  listByTelegramId: (telegramId: bigint) =>
    prisma.turno.findMany({
      where: { usuario: { telegramId } },
      orderBy: [{ fecha: "asc" }, { hora: "asc" }],
      select: {
        id: true,
        fecha: true,
        hora: true,
        estado: true,
        observaciones: true,
        createdAt: true,
      },
    }),

  listDelDia: (start: Date, end: Date) =>
    prisma.turno.findMany({
      where: { fecha: { gte: start, lte: end } },
      include: { usuario: true },
      orderBy: { hora: "asc" },
    }),

  cancelar: (id: number) =>
    prisma.turno.update({
      where: { id },
      data: { estado: "cancelado" },
    }),

  countReservadosEnRango: (gte: Date, lt: Date) =>
    prisma.turno.count({
      where: { fecha: { gte, lt }, estado: "reservado" },
    }),

  countReservados: () => prisma.turno.count({ where: { estado: "reservado" } }),

  countCancelados: () => prisma.turno.count({ where: { estado: "cancelado" } }),

  listProximosReservados: (desde: Date, take: number) =>
    prisma.turno.findMany({
      where: { fecha: { gte: desde }, estado: "reservado" },
      include: { usuario: true },
      orderBy: [{ fecha: "asc" }, { hora: "asc" }],
      take,
    }),

  listReservadosFuturosByTelegram: (telegramId: bigint) =>
    prisma.turno.findMany({
      where: {
        usuario: { telegramId },
        estado: "reservado",
      },
      include: { usuario: true },
      orderBy: [{ fecha: "asc" }, { hora: "asc" }],
    }),

  findReservadoByIdForTelegram: (id: number, telegramId: bigint) =>
    prisma.turno.findFirst({
      where: {
        id,
        estado: "reservado",
        usuario: { telegramId },
      },
      include: { usuario: true },
    }),

  listReservadosEnVentana: (desde: Date, hasta: Date) =>
    prisma.turno.findMany({
      where: {
        estado: "reservado",
        fecha: { gte: desde, lte: hasta },
      },
      include: { usuario: true },
      orderBy: [{ fecha: "asc" }, { hora: "asc" }],
    }),
};
