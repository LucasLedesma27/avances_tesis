/** Fechas calendario (sin hora): siempre en UTC para evitar desfase al leer @db.Date desde PostgreSQL. */

export function toDateOnly(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function parseDateOnly(iso: string): Date {
  const [y, m, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day));
}

export function formatIsoDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setUTCDate(r.getUTCDate() + n);
  return r;
}

export function daysBetween(a: Date, b: Date): number {
  const ms = toDateOnly(b).getTime() - toDateOnly(a).getTime();
  return Math.round(ms / (24 * 60 * 60 * 1000));
}

export function isSameDay(a: Date, b: Date): boolean {
  return formatIsoDate(a) === formatIsoDate(b);
}

/** Día de la semana (0=domingo) según fecha calendario UTC. */
export function getDayOfWeek(d: Date): number {
  return d.getUTCDay();
}

export const DIAS_SEMANA = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
] as const;
