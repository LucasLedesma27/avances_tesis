import { prisma } from "../lib/prisma.js";
import { formatTimeUtc } from "../lib/time.js";

export const horarioRepository = {
  validarActivo: async (hora: Date) => {
    const target = formatTimeUtc(hora);
    const activos = await prisma.horario.findMany({
      where: { activo: true },
      select: { id: true, hora: true, activo: true },
    });
    return activos.find((h) => formatTimeUtc(h.hora) === target) ?? null;
  },

  list: (activoOnly = false) =>
    prisma.horario.findMany({
      where: activoOnly ? { activo: true } : undefined,
      orderBy: { hora: "asc" },
    }),

  create: (hora: Date, activo = true) =>
    prisma.horario.create({ data: { hora, activo } }),

  toggle: (id: number, activo: boolean) =>
    prisma.horario.update({
      where: { id },
      data: { activo },
    }),

  countActivos: () => prisma.horario.count({ where: { activo: true } }),

  findByHora: (hora: Date) => prisma.horario.findFirst({ where: { hora } }),
};
