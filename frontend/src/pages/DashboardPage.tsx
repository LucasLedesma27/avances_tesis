import { useEffect, useState } from "react";
import { api } from "../lib/api";
import {
  ActividadMensualChart,
  CancelacionesChart,
  HorariosPicoChart,
  TurnosPorDiaChart,
} from "../components/dashboard/DashboardCharts";

type Charts = {
  usuariosNuevosSemana: number;
  tasaCancelacion: number;
  turnosPorDia: { label: string; cantidad: number }[];
  cancelacionesPorDia: { label: string; cantidad: number }[];
  horariosPico: { hora: string; cantidad: number }[];
  actividadMensual: { label: string; turnos: number; cancelaciones: number }[];
};

type ProximoTurno = {
  id: number;
  fecha: string;
  hora: string;
  usuario: { nombre: string | null; telegramId: string };
};

type DashboardData = {
  turnosHoy: number;
  turnosTotal: number;
  turnosSemana: number;
  usuariosTotal: number;
  cancelados: number;
  horariosActivos: number;
  charts: Charts;
  proximosTurnos: ProximoTurno[];
};

type Auditoria = {
  id: number;
  accion: string;
  entidad: string;
  detalle: string | null;
  createdAt: string;
};

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [logs, setLogs] = useState<Auditoria[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<DashboardData>("/api/admin/dashboard")
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Error al cargar"));
    api<Auditoria[]>("/api/admin/auditoria").then(setLogs).catch(console.error);
  }, []);

  const charts = data?.charts;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold mb-2">Dashboard</h1>
        <p className="text-slate-500">
          Métricas y analítica del sistema de turnos.
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Turnos hoy" value={data?.turnosHoy} accent="indigo" />
        <StatCard label="Esta semana" value={data?.turnosSemana} accent="indigo" />
        <StatCard label="Turnos activos" value={data?.turnosTotal} accent="slate" />
        <StatCard label="Usuarios Telegram" value={data?.usuariosTotal} accent="slate" />
        <StatCard
          label="Nuevos (7 días)"
          value={charts?.usuariosNuevosSemana}
          accent="teal"
        />
        <StatCard label="Cancelados" value={data?.cancelados} accent="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {charts && <TurnosPorDiaChart data={charts.turnosPorDia} />}
        {charts &&
          (charts.horariosPico.length > 0 ? (
            <HorariosPicoChart data={charts.horariosPico} />
          ) : (
            <div className="bg-white rounded-xl shadow p-6 flex items-center justify-center min-h-[320px] text-sm text-slate-500">
              Aún no hay datos de horarios más usados.
            </div>
          ))}
        {charts && <CancelacionesChart data={charts.cancelacionesPorDia} />}
        {charts && <ActividadMensualChart data={charts.actividadMensual} />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-1">Próximos turnos</h2>
          <p className="text-sm text-slate-500 mb-4">Reservas desde hoy</p>
          <ul className="space-y-2">
            {(data?.proximosTurnos ?? []).map((t) => (
              <li
                key={t.id}
                className="flex justify-between items-center border rounded-lg px-3 py-2 text-sm"
              >
                <span>
                  {formatFecha(t.fecha)} · {formatHora(t.hora)}
                  <span className="text-slate-500 block text-xs">
                    {t.usuario.nombre ?? `TG ${t.usuario.telegramId}`}
                  </span>
                </span>
                <span className="text-xs font-medium text-indigo-600">reservado</span>
              </li>
            ))}
            {!data?.proximosTurnos?.length && (
              <p className="text-sm text-slate-500">No hay turnos próximos.</p>
            )}
          </ul>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-1">Resumen operativo</h2>
          <p className="text-sm text-slate-500 mb-4">Indicadores rápidos</p>
          <dl className="space-y-3 text-sm">
            <Row label="Horarios activos" value={data?.horariosActivos} />
            <Row
              label="Tasa de cancelación"
              value={charts ? `${charts.tasaCancelacion}%` : "—"}
            />
            <Row label="Franjas en uso" value={charts?.horariosPico.length} />
          </dl>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Auditoría reciente</h2>
        <div className="space-y-3">
          {logs.map((log) => (
            <div key={log.id} className="border rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">{log.accion}</span>
                <span className="text-xs text-slate-500">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                {log.entidad}
                {log.detalle ? ` — ${log.detalle}` : ""}
              </p>
            </div>
          ))}
          {logs.length === 0 && (
            <p className="text-sm text-slate-500">No hay registros de auditoría.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent = "slate",
}: {
  label: string;
  value?: number;
  accent?: "indigo" | "teal" | "red" | "slate";
}) {
  const colors = {
    indigo: "text-indigo-600",
    teal: "text-teal-600",
    red: "text-red-600",
    slate: "text-slate-900",
  };

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <p className="text-xs text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${colors[accent]}`}>
        {value ?? "—"}
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | number }) {
  return (
    <div className="flex justify-between border-b border-slate-100 pb-2">
      <dt className="text-slate-600">{label}</dt>
      <dd className="font-medium">{value ?? "—"}</dd>
    </div>
  );
}

function formatFecha(iso: string) {
  return String(iso).slice(0, 10).split("-").reverse().join("/");
}

function formatHora(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 5);
  return d.toISOString().slice(11, 16);
}
