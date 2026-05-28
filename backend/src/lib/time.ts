/** Hora de negocio (TIME en Postgres) siempre en UTC 1970-01-01 para evitar desfases locales. */

export function parseTimeString(hhmm: string): Date {
  const parts = hhmm.trim().slice(0, 5).split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1] ?? 0);
  return new Date(Date.UTC(1970, 0, 1, h, m, 0));
}

export function formatTimeUtc(d: Date): string {
  const h = d.getUTCHours().toString().padStart(2, "0");
  const m = d.getUTCMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}
