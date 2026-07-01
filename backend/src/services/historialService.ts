import { historialRepository } from "../repositories/historialRepository.js";

export async function registrarEvento(
  telegramId: bigint,
  evento: string,
  detalle?: string,
) {
  return historialRepository.create(telegramId, evento, detalle);
}
