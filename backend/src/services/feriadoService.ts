import { prisma } from "../lib/prisma.js";
import { feriadosNacionalesArgentina } from "../lib/feriadosArgentina.js";
import { formatIsoDate, parseDateOnly } from "../lib/fechas.js";

export async function listFeriados(year?: number) {
  const where =
    year !== undefined
      ? {
          fecha: {
            gte: parseDateOnly(`${year}-01-01`),
            lte: parseDateOnly(`${year}-12-31`),
          },
        }
      : undefined;

  return prisma.feriado.findMany({
    where,
    orderBy: { fecha: "asc" },
  });
}

export async function sincronizarFeriadosNacionales(year: number) {
  const calculados = feriadosNacionalesArgentina(year);

  await prisma.feriado.deleteMany({
    where: {
      fecha: {
        gte: parseDateOnly(`${year}-01-01`),
        lte: parseDateOnly(`${year}-12-31`),
      },
      tipo: { in: ["nacional", "trasladable"] },
    },
  });

  const results = [];

  for (const f of calculados) {
    const fecha = parseDateOnly(f.fecha);
    const row = await prisma.feriado.upsert({
      where: { fecha },
      update: { nombre: f.nombre, tipo: f.tipo, activo: true },
      create: {
        fecha,
        nombre: f.nombre,
        tipo: f.tipo,
        activo: true,
      },
    });
    results.push(row);
  }

  return results;
}

export async function esFeriado(fecha: Date): Promise<{ esFeriado: boolean; nombre?: string }> {
  const fechaOnly = parseDateOnly(formatIsoDate(fecha));
  const row = await prisma.feriado.findFirst({
    where: { fecha: fechaOnly, activo: true },
  });
  if (!row) return { esFeriado: false };
  return { esFeriado: true, nombre: row.nombre };
}

export async function feriadosActivosEntre(desde: Date, hasta: Date) {
  return prisma.feriado.findMany({
    where: {
      fecha: { gte: desde, lte: hasta },
      activo: true,
    },
    orderBy: { fecha: "asc" },
  });
}

export function mapFeriado(f: { id: number; fecha: Date; nombre: string; tipo: string; activo: boolean }) {
  return {
    id: f.id,
    fecha: formatIsoDate(f.fecha),
    nombre: f.nombre,
    tipo: f.tipo,
    activo: f.activo,
  };
}
