import { prisma } from "../lib/prisma.js";
import { configuracionRepository } from "../repositories/configuracionRepository.js";
import { horarioRepository } from "../repositories/horarioRepository.js";
import { formatTimeUtc, parseTimeString } from "../lib/time.js";
import {
  addDays,
  DIAS_SEMANA,
  formatIsoDate,
  getDayOfWeek,
  parseDateOnly,
  toDateOnly,
  daysBetween,
} from "../lib/fechas.js";
import * as feriadoService from "./feriadoService.js";

export type FrecuenciaAgenda = "diaria" | "semanal" | "quincenal";

export type PlanificacionConfig = {
  horaInicio: string;
  horaFin: string;
  duracionTurnoMin: number;
  trabajaSabado: boolean;
  trabajaDomingo: boolean;
  frecuenciaAgenda: FrecuenciaAgenda;
  mesesPlanificacion: number;
};

export type SlotPlanificado = {
  hora: string;
  disponible: boolean;
  motivo?: string;
};

export type DiaPlanificado = {
  fecha: string;
  diaSemana: string;
  laborable: boolean;
  motivoExclusion?: string;
  slots: SlotPlanificado[];
};

export type ResultadoPlanificacion = {
  config: PlanificacionConfig;
  desde: string;
  hasta: string;
  franjasHorarias: string[];
  dias: DiaPlanificado[];
  resumen: {
    diasTotales: number;
    diasLaborables: number;
    diasExcluidos: number;
    totalSlots: number;
    slotsDisponibles: number;
    feriadosEnPeriodo: number;
  };
};

const DEFAULTS: PlanificacionConfig = {
  horaInicio: "09:00",
  horaFin: "18:00",
  duracionTurnoMin: 30,
  trabajaSabado: false,
  trabajaDomingo: false,
  frecuenciaAgenda: "diaria",
  mesesPlanificacion: 3,
};

function parseHhMm(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + (m ?? 0);
}

function formatMinutos(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Genera franjas horarias entre inicio y fin según duración (minutos). */
export function generarFranjasHorarias(
  horaInicio: string,
  horaFin: string,
  duracionMin: number,
): string[] {
  const start = parseHhMm(horaInicio);
  const end = parseHhMm(horaFin);
  const franjas: string[] = [];

  for (let t = start; t + duracionMin <= end; t += duracionMin) {
    franjas.push(formatMinutos(t));
  }

  return franjas;
}

export async function getPlanificacionConfig(): Promise<PlanificacionConfig> {
  const rows = await configuracionRepository.findByClaves([
    "hora_inicio",
    "hora_fin",
    "duracion_turno",
    "trabaja_sabado",
    "trabaja_domingo",
    "frecuencia_agenda",
    "meses_planificacion",
  ]);

  const map = new Map(rows.map((r) => [r.clave, r.valor]));

  return {
    horaInicio: String(map.get("hora_inicio") ?? DEFAULTS.horaInicio),
    horaFin: String(map.get("hora_fin") ?? DEFAULTS.horaFin),
    duracionTurnoMin: Number(map.get("duracion_turno") ?? DEFAULTS.duracionTurnoMin),
    trabajaSabado: map.get("trabaja_sabado") === "true",
    trabajaDomingo: map.get("trabaja_domingo") === "true",
    frecuenciaAgenda: (map.get("frecuencia_agenda") as FrecuenciaAgenda) ?? DEFAULTS.frecuenciaAgenda,
    mesesPlanificacion: Number(map.get("meses_planificacion") ?? DEFAULTS.mesesPlanificacion),
  };
}

function esDiaSemanaPermitido(fecha: Date, config: PlanificacionConfig): string | null {
  const dow = getDayOfWeek(fecha);
  if (dow === 0 && !config.trabajaDomingo) return "Domingo (no laborable)";
  if (dow === 6 && !config.trabajaSabado) return "Sábado (no laborable)";
  return null;
}

/**
 * Según frecuencia_agenda decide si ese día recibe turnos en la planificación masiva.
 * - diaria: todos los días laborables del rango
 * - semanal: solo el mismo día de la semana que la fecha de inicio
 * - quincenal: cada 14 días desde el inicio del período
 */
function cumpleFrecuencia(fecha: Date, inicioPeriodo: Date, config: PlanificacionConfig): string | null {
  if (config.frecuenciaAgenda === "diaria") return null;

  if (config.frecuenciaAgenda === "semanal") {
    if (getDayOfWeek(fecha) !== getDayOfWeek(inicioPeriodo)) {
      return `Fuera de frecuencia semanal (solo ${DIAS_SEMANA[getDayOfWeek(inicioPeriodo)]})`;
    }
    return null;
  }

  const diff = daysBetween(inicioPeriodo, fecha);
  if (diff % 14 !== 0) {
    return "Fuera de frecuencia quincenal (cada 14 días)";
  }
  return null;
}

function horaToDate(hora: string): Date {
  return parseTimeString(hora);
}

export async function generarPlanificacion(
  desdeInput?: string,
  hastaInput?: string,
): Promise<ResultadoPlanificacion> {
  const config = await getPlanificacionConfig();
  const hoy = toDateOnly(new Date());

  const desde = desdeInput ? parseDateOnly(desdeInput) : hoy;
  let hasta: Date;

  if (hastaInput) {
    hasta = parseDateOnly(hastaInput);
  } else {
    hasta = new Date(desde);
    hasta.setUTCMonth(hasta.getUTCMonth() + config.mesesPlanificacion);
  }

  await feriadoService.sincronizarFeriadosNacionales(desde.getFullYear());
  if (hasta.getFullYear() !== desde.getFullYear()) {
    await feriadoService.sincronizarFeriadosNacionales(hasta.getFullYear());
  }

  const feriados = await feriadoService.feriadosActivosEntre(desde, hasta);
  const feriadosSet = new Map(feriados.map((f) => [formatIsoDate(f.fecha), f.nombre]));

  const franjasHorarias = generarFranjasHorarias(
    config.horaInicio,
    config.horaFin,
    config.duracionTurnoMin,
  );

  const turnosReservados = await prisma.turno.findMany({
    where: {
      fecha: { gte: desde, lte: hasta },
      estado: "reservado",
    },
    select: { fecha: true, hora: true },
  });

  const ocupadosFixed = new Set(
    turnosReservados.map(
      (t) => `${formatIsoDate(t.fecha)}|${formatTimeUtc(t.hora)}`,
    ),
  );

  const dias: DiaPlanificado[] = [];
  let diasLaborables = 0;
  let diasExcluidos = 0;
  let totalSlots = 0;
  let slotsDisponibles = 0;

  for (let cursor = new Date(desde); cursor <= hasta; cursor = addDays(cursor, 1)) {
    const fechaStr = formatIsoDate(cursor);
    const diaSemana = DIAS_SEMANA[getDayOfWeek(cursor)];

    let motivoExclusion =
      esDiaSemanaPermitido(cursor, config) ??
      cumpleFrecuencia(cursor, desde, config) ??
      undefined;

    const nombreFeriado = feriadosSet.get(fechaStr);
    if (nombreFeriado) {
      motivoExclusion = `Feriado: ${nombreFeriado}`;
    }

    const laborable = !motivoExclusion;
    const slots: SlotPlanificado[] = [];

    if (laborable) {
      diasLaborables += 1;
      for (const hora of franjasHorarias) {
        const key = `${fechaStr}|${hora}`;
        const reservado = ocupadosFixed.has(key);
        slots.push({
          hora,
          disponible: !reservado,
          motivo: reservado ? "Ya reservado" : undefined,
        });
        totalSlots += 1;
        if (!reservado) slotsDisponibles += 1;
      }
    } else {
      diasExcluidos += 1;
    }

    dias.push({
      fecha: fechaStr,
      diaSemana,
      laborable,
      motivoExclusion,
      slots,
    });
  }

  return {
    config,
    desde: formatIsoDate(desde),
    hasta: formatIsoDate(hasta),
    franjasHorarias,
    dias,
    resumen: {
      diasTotales: dias.length,
      diasLaborables,
      diasExcluidos,
      totalSlots,
      slotsDisponibles,
      feriadosEnPeriodo: feriados.length,
    },
  };
}

export type ValidacionFecha = {
  valida: boolean;
  motivo?: string;
};

export async function validarFechaParaTurno(fecha: Date): Promise<ValidacionFecha> {
  const config = await getPlanificacionConfig();
  const fechaOnly = toDateOnly(fecha);
  const hoy = toDateOnly(new Date());

  if (fechaOnly < hoy) {
    return { valida: false, motivo: "No se pueden reservar turnos en fechas pasadas" };
  }

  const exclusionSemana = esDiaSemanaPermitido(fechaOnly, config);
  if (exclusionSemana) return { valida: false, motivo: exclusionSemana };

  const feriado = await feriadoService.esFeriado(fechaOnly);
  if (feriado.esFeriado) {
    return { valida: false, motivo: `Feriado: ${feriado.nombre}` };
  }

  return { valida: true };
}

export async function validarSlotParaTurno(fecha: Date, hora: Date): Promise<ValidacionFecha> {
  const fechaVal = await validarFechaParaTurno(fecha);
  if (!fechaVal.valida) return fechaVal;

  const config = await getPlanificacionConfig();
  const horaStr = formatTimeUtc(hora);

  const franjas = generarFranjasHorarias(
    config.horaInicio,
    config.horaFin,
    config.duracionTurnoMin,
  );

  if (!franjas.includes(horaStr)) {
    return {
      valida: false,
      motivo: `Horario fuera de franjas planificadas (${config.horaInicio}–${config.horaFin}, cada ${config.duracionTurnoMin} min)`,
    };
  }

  const activo = await horarioRepository.validarActivo(hora);

  if (!activo) {
    return { valida: false, motivo: "Horario no habilitado en el sistema" };
  }

  return { valida: true };
}

/** Persiste franjas generadas en tabla horarios y sincroniza feriados del período. */
export async function aplicarPlanificacionHorarios(): Promise<{
  franjasCreadas: number;
  franjasActualizadas: number;
  feriadosSincronizados: number;
}> {
  const config = await getPlanificacionConfig();
  const franjas = generarFranjasHorarias(
    config.horaInicio,
    config.horaFin,
    config.duracionTurnoMin,
  );

  let franjasCreadas = 0;
  let franjasActualizadas = 0;

  for (const hora of franjas) {
    const horaDate = horaToDate(hora);
    const existing = await horarioRepository.findByHora(horaDate);
    if (existing) {
      if (!existing.activo) {
        await horarioRepository.toggle(existing.id, true);
        franjasActualizadas += 1;
      }
    } else {
      await horarioRepository.create(horaDate, true);
      franjasCreadas += 1;
    }
  }

  const year = new Date().getFullYear();
  const sync = await feriadoService.sincronizarFeriadosNacionales(year);
  await feriadoService.sincronizarFeriadosNacionales(year + 1);

  return {
    franjasCreadas,
    franjasActualizadas,
    feriadosSincronizados: sync.length,
  };
}

export async function listSlotsDisponibles(fecha: Date): Promise<string[]> {
  const validacion = await validarFechaParaTurno(fecha);
  if (!validacion.valida) return [];

  const config = await getPlanificacionConfig();
  const franjas = generarFranjasHorarias(
    config.horaInicio,
    config.horaFin,
    config.duracionTurnoMin,
  );

  const horariosActivos = await horarioRepository.list(true);

  const activosSet = new Set(horariosActivos.map((h) => formatTimeUtc(h.hora)));

  const reservados = await prisma.turno.findMany({
    where: { fecha: toDateOnly(fecha), estado: "reservado" },
    select: { hora: true },
  });

  const ocupados = new Set(reservados.map((t) => formatTimeUtc(t.hora)));

  return franjas.filter((h) => activosSet.has(h) && !ocupados.has(h));
}
