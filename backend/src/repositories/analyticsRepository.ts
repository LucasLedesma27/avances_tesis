import { prisma } from "../lib/prisma.js";

export async function getDashboardBaseData(desde6Meses: Date, desde7: Date) {
  const [turnos, usuariosNuevosSemana] = await Promise.all([
    prisma.turno.findMany({
      where: { fecha: { gte: desde6Meses } },
      select: { fecha: true, hora: true, estado: true, createdAt: true },
    }),
    prisma.usuario.count({
      where: { createdAt: { gte: desde7 } },
    }),
  ]);

  return { turnos, usuariosNuevosSemana };
}
