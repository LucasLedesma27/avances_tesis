import { prisma } from "../lib/prisma.js";

export const auditoriaRepository = {
  create: (data: {
    adminEmail?: string;
    accion: string;
    entidad: string;
    detalle?: string;
  }) => prisma.auditoria.create({ data }),

  list: (take = 100) =>
    prisma.auditoria.findMany({
      orderBy: { createdAt: "desc" },
      take,
    }),
};
