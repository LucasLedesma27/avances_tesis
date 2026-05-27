
import { prisma } from "../lib/prisma.js";

export async function registrarAuditoria(
  adminEmail: string | undefined,
  accion: string,
  entidad: string,
  detalle?: string,
) {
  return prisma.auditoria.create({
    data: {
      adminEmail,
      accion,
      entidad,
      detalle,
    },
  });
}
