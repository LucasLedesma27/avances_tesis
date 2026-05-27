import { prisma } from "../lib/prisma.js";

export async function validarDuplicado(fecha: Date, hora: Date) {
  return prisma.turno.findFirst({
    where: { fecha, hora, estado: "reservado" },
  });
}

export async function crearTurno(
  usuarioId: number,
  fecha: Date,
  hora: Date,
  observaciones?: string | null,
) {
  return prisma.turno.create({
    data: {
      usuarioId,
      fecha,
      hora,
      estado: "reservado",
      observaciones: observaciones ?? null,
    },
  });
}

export async function listMisTurnos(telegramId: bigint) {
  return prisma.turno.findMany({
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
  });
}

export async function listTurnosDelDia(fecha: Date) {
  const start = new Date(fecha);
  start.setHours(0, 0, 0, 0);
  const end = new Date(fecha);
  end.setHours(23, 59, 59, 999);

  return prisma.turno.findMany({
    where: { fecha: { gte: start, lte: end } },
    include: { usuario: true },
    orderBy: { hora: "asc" },
  });
}

export async function cancelarTurno(id: number) {
  return prisma.turno.update({
    where: { id },
    data: { estado: "cancelado" },
  });
}

export async function dashboardStats() {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const manana = new Date(hoy);
  manana.setDate(manana.getDate() + 1);

  const proximaSemana = new Date(hoy);
  proximaSemana.setDate(proximaSemana.getDate() + 7);

  const [
    turnosHoy,
    turnosTotal,
    usuariosTotal,
    turnosSemana,
    cancelaciones,
    proximosTurnos,
  ] = await Promise.all([
    prisma.turno.count({
      where: { fecha: { gte: hoy, lt: manana }, estado: "reservado" },
    }),
    prisma.turno.count({ where: { estado: "reservado" } }),
    prisma.usuario.count(),
    prisma.turno.count({
      where: {
        fecha: { gte: hoy, lt: proximaSemana },
        estado: "reservado",
      },
    }),
    prisma.turno.count({ where: { estado: "cancelado" } }),
    prisma.turno.findMany({
      where: {
        fecha: { gte: hoy },
        estado: "reservado",
      },
      include: { usuario: true },
      orderBy: [{ fecha: "asc" }, { hora: "asc" }],
      take: 5,
    }),
  ]);

  return {
    turnosHoy,
    turnosTotal,
    usuariosTotal,
    turnosSemana,
    cancelaciones,
    proximosTurnos,
  };
}
