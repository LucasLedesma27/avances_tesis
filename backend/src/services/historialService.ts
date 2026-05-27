import { prisma } from "../lib/prisma.js";

export async function registrarEvento(
  telegramId: bigint,
  evento: string,
  detalle?: string,
) {
  return prisma.historialEvento.create({
    data: { telegramId, evento, detalle },
  });
}
