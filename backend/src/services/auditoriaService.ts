import { auditoriaRepository } from "../repositories/auditoriaRepository.js";

export async function registrarAuditoria(
  adminEmail: string | undefined,
  accion: string,
  entidad: string,
  detalle?: string,
) {
  return auditoriaRepository.create({
    adminEmail,
    accion,
    entidad,
    detalle,
  });
}

export async function listAuditoria(take = 100) {
  return auditoriaRepository.list(take);
}
