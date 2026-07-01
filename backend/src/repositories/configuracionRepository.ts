import { prisma } from "../lib/prisma.js";

export const configuracionRepository = {
  list: () =>
    prisma.configuracionSistema.findMany({
      orderBy: { clave: "asc" },
    }),

  upsert: (clave: string, valor: string) =>
    prisma.configuracionSistema.upsert({
      where: { clave },
      update: { valor },
      create: { clave, valor },
    }),

  findByClaves: (claves: string[]) =>
    prisma.configuracionSistema.findMany({
      where: { clave: { in: claves } },
    }),
};
