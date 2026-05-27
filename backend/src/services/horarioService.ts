import { prisma } from "../lib/prisma.js";

export async function validarHorarioActivo(hora: Date) {
  return prisma.horario.findFirst({
    where: { hora, activo: true },
    select: { id: true, hora: true, activo: true },
  });
}

export async function listHorarios(activoOnly = false) {
  return prisma.horario.findMany({
    where: activoOnly ? { activo: true } : undefined,
    orderBy: { hora: "asc" },
  });
}

export async function createHorario(hora: Date, activo = true) {
  return prisma.horario.create({ data: { hora, activo } });
}

export async function toggleHorario(id: number, activo: boolean) {
  return prisma.horario.update({ where: { id }, data: { activo } });
}
