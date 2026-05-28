import { prisma } from "../lib/prisma.js";

export const historialRepository = {
  create: (telegramId: bigint, evento: string, detalle?: string) =>
    prisma.historialEvento.create({
      data: { telegramId, evento, detalle },
    }),

  list: (limit: number) =>
    prisma.historialEvento.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
};
