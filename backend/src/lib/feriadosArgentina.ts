import { addDays, formatIsoDate, parseDateOnly } from "./fechas.js";

export type FeriadoCalculado = {
  fecha: string;
  nombre: string;
  tipo: "nacional" | "trasladable";
};

function dateUtc(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day));
}

/** Domingo de Pascua (algoritmo de Meeus/Jones/Butcher). */
function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return dateUtc(year, month - 1, day);
}

/**
 * Feriados trasladables (Ley 27.399 art. 6): martes/miércoles → lunes anterior;
 * jueves/viernes → lunes siguiente.
 * Solo aplica a Güemes, San Martín, Diversidad Cultural y Soberanía Nacional.
 */
function trasladar(fecha: Date): Date {
  const dow = fecha.getUTCDay();
  if (dow === 2) return addDays(fecha, -1);
  if (dow === 3) return addDays(fecha, -2);
  if (dow === 4) return addDays(fecha, 4);
  if (dow === 5) return addDays(fecha, 3);
  return fecha;
}

function feriado(fecha: Date, nombre: string, trasladable = false): FeriadoCalculado {
  const f = trasladable ? trasladar(fecha) : fecha;
  return {
    fecha: formatIsoDate(f),
    nombre,
    tipo: trasladable ? "trasladable" : "nacional",
  };
}

/**
 * Feriados nacionales de Argentina para un año calendario.
 * Inamovibles: no se corren (25 de mayo, 9 de julio, etc.).
 * Trasladables: Güemes, San Martín, 12 de octubre, Soberanía Nacional.
 */
export function feriadosNacionalesArgentina(year: number): FeriadoCalculado[] {
  const pascua = easterSunday(year);
  const list: FeriadoCalculado[] = [
    feriado(dateUtc(year, 0, 1), "Año Nuevo"),
    feriado(addDays(pascua, -48), "Carnaval"),
    feriado(addDays(pascua, -47), "Carnaval"),
    feriado(addDays(pascua, -2), "Viernes Santo"),
    feriado(dateUtc(year, 2, 24), "Día Nacional de la Memoria por la Verdad y la Justicia"),
    feriado(dateUtc(year, 3, 2), "Día del Veterano y de los Caídos en la Guerra de Malvinas"),
    feriado(dateUtc(year, 4, 1), "Día del Trabajador"),
    feriado(dateUtc(year, 4, 25), "Día de la Revolución de Mayo"),
    feriado(dateUtc(year, 5, 17), "Paso a la Inmortalidad del Gral. Güemes", true),
    feriado(dateUtc(year, 5, 20), "Paso a la Inmortalidad del Gral. Belgrano"),
    feriado(dateUtc(year, 6, 9), "Día de la Independencia"),
    feriado(dateUtc(year, 7, 17), "Paso a la Inmortalidad del Gral. San Martín", true),
    feriado(dateUtc(year, 9, 12), "Día del Respeto a la Diversidad Cultural", true),
    feriado(dateUtc(year, 10, 20), "Día de la Soberanía Nacional", true),
    feriado(dateUtc(year, 11, 8), "Inmaculada Concepción de María"),
    feriado(dateUtc(year, 11, 25), "Navidad"),
  ];

  const seen = new Set<string>();
  return list.filter((f) => {
    if (seen.has(f.fecha)) return false;
    seen.add(f.fecha);
    return true;
  });
}

export function feriadosEnRango(desde: string, hasta: string): FeriadoCalculado[] {
  const start = parseDateOnly(desde);
  const end = parseDateOnly(hasta);
  const years = new Set<number>();
  for (let y = start.getUTCFullYear(); y <= end.getUTCFullYear(); y++) years.add(y);

  const all = [...years].flatMap((y) => feriadosNacionalesArgentina(y));
  return all.filter((f) => {
    const d = parseDateOnly(f.fecha);
    return d >= start && d <= end;
  });
}
