import { prisma } from "../lib/prisma.js";

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function formatDateKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

function formatTimeLabel(d: Date) {
  const h = d.getUTCHours().toString().padStart(2, "0");
  const m = d.getUTCMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string) {
  const [y, m] = key.split("-");
  const names = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
  ];
  return `${names[Number(m) - 1]} ${y}`;
}

export async function getDashboardAnalytics() {
  const hoy = startOfDay(new Date());
  const desde7 = addDays(hoy, -6);
  const desde6Meses = new Date(hoy);
  desde6Meses.setMonth(desde6Meses.getMonth() - 5);
  desde6Meses.setDate(1);

  const [turnos, usuariosNuevosSemana] = await Promise.all([
    prisma.turno.findMany({
      where: { fecha: { gte: desde6Meses } },
      select: { fecha: true, hora: true, estado: true, createdAt: true },
    }),
    prisma.usuario.count({
      where: { createdAt: { gte: desde7 } },
    }),
  ]);

  const porDia = new Map<string, number>();
  const cancelPorDia = new Map<string, number>();
  const porHora = new Map<string, number>();
  const porMes = new Map<string, { turnos: number; cancelaciones: number }>();

  for (let i = 0; i < 7; i++) {
    const k = formatDateKey(addDays(desde7, i));
    porDia.set(k, 0);
    cancelPorDia.set(k, 0);
  }

  for (let i = 0; i < 6; i++) {
    const d = new Date(desde6Meses);
    d.setMonth(desde6Meses.getMonth() + i);
    porMes.set(monthKey(d), { turnos: 0, cancelaciones: 0 });
  }

  for (const t of turnos) {
    const fechaKey = formatDateKey(t.fecha);
    const horaKey = formatTimeLabel(t.hora);
    const mes = monthKey(t.fecha);

    if (t.estado === "reservado") {
      if (porDia.has(fechaKey)) {
        porDia.set(fechaKey, (porDia.get(fechaKey) ?? 0) + 1);
      }
      porHora.set(horaKey, (porHora.get(horaKey) ?? 0) + 1);

      const bucket = porMes.get(mes);
      if (bucket) bucket.turnos += 1;
    }

    if (t.estado === "cancelado") {
      if (cancelPorDia.has(fechaKey)) {
        cancelPorDia.set(fechaKey, (cancelPorDia.get(fechaKey) ?? 0) + 1);
      }
      const bucket = porMes.get(mes);
      if (bucket) bucket.cancelaciones += 1;
    }
  }

  const turnosPorDia = [...porDia.entries()].map(([fecha, cantidad]) => ({
    fecha,
    label: fecha.slice(8, 10) + "/" + fecha.slice(5, 7),
    cantidad,
  }));

  const cancelacionesPorDia = [...cancelPorDia.entries()].map(([fecha, cantidad]) => ({
    fecha,
    label: fecha.slice(8, 10) + "/" + fecha.slice(5, 7),
    cantidad,
  }));

  const horariosPico = [...porHora.entries()]
    .map(([hora, cantidad]) => ({ hora, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 8);

  const actividadMensual = [...porMes.entries()].map(([mes, v]) => ({
    mes,
    label: monthLabel(mes),
    turnos: v.turnos,
    cancelaciones: v.cancelaciones,
  }));

  const reservados = turnos.filter((t) => t.estado === "reservado").length;
  const cancelados = turnos.filter((t) => t.estado === "cancelado").length;
  const tasaCancelacion =
    reservados + cancelados > 0
      ? Math.round((cancelados / (reservados + cancelados)) * 100)
      : 0;

  return {
    usuariosNuevosSemana,
    tasaCancelacion,
    turnosPorDia,
    cancelacionesPorDia,
    horariosPico,
    actividadMensual,
  };
}
