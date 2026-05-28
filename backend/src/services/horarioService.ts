import { horarioRepository } from "../repositories/horarioRepository.js";

export async function validarHorarioActivo(hora: Date) {
  return horarioRepository.validarActivo(hora);
}

export async function listHorarios(activoOnly = false) {
  return horarioRepository.list(activoOnly);
}

export async function createHorario(hora: Date, activo = true) {
  return horarioRepository.create(hora, activo);
}

export async function toggleHorario(id: number, activo: boolean) {
  return horarioRepository.toggle(id, activo);
}
