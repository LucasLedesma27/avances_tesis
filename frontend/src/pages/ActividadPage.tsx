import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

type RequestSample = {
  method: string;
  path: string;
  status: number;
  durationMs: number;
  timestamp: string;
};

type WorkflowEvent = {
  workflow: string;
  status: "success" | "failed";
  executionId?: string;
  message?: string;
  durationMs?: number;
  timestamp: string;
};

type ActivityItem = {
  id: number;
  type: string;
  title: string;
  detail: string | null;
  timestamp: string;
};

type LogLine = {
  level?: string;
  message?: string;
  timestamp?: string;
  status?: number;
  durationMs?: number;
  path?: string;
};

type ObservabilityData = {
  status: "ok" | "degraded";
  uptimeSeconds: number;
  database: "ok" | "error";
  requests: {
    total: number;
    errors: number;
    errorRate: number;
    avgLatencyMs: number;
    maxLatencyMs: number;
    recent: RequestSample[];
  };
  workflows: {
    total: number;
    failed: number;
    lastStatus: "success" | "failed" | "none";
    recent: WorkflowEvent[];
  };
  activity: {
    auditoria: ActivityItem[];
    historial: ActivityItem[];
  };
  logs: LogLine[];
};

export function ActividadPage() {
  const [data, setData] = useState<ObservabilityData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = () =>
      api<ObservabilityData>("/api/admin/observabilidad")
        .then((payload) => {
          setData(payload);
          setError(null);
        })
        .catch((e) => setError(e instanceof Error ? e.message : "Error al cargar"));

    load();
    const id = window.setInterval(load, 30000);
    return () => window.clearInterval(id);
  }, []);

  const combinedActivity = [
    ...(data?.activity.auditoria ?? []),
    ...(data?.activity.historial ?? []),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 12);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold mb-2">Actividad</h1>
          <p className="text-slate-500">
            Estado operativo, latencia, errores y eventos recientes del sistema.
          </p>
        </div>
        <StatusBadge status={data?.status ?? "degraded"} />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard label="Uptime" value={data ? formatUptime(data.uptimeSeconds) : "-"} />
        <StatCard label="Base de datos" value={data?.database ?? "-"} tone={data?.database === "ok" ? "ok" : "bad"} />
        <StatCard label="Requests" value={data?.requests.total ?? "-"} />
        <StatCard label="Errores" value={data?.requests.errors ?? "-"} tone={data?.requests.errors ? "bad" : "ok"} />
        <StatCard label="Latencia prom." value={data ? `${data.requests.avgLatencyMs} ms` : "-"} />
        <StatCard label="Workflows fallidos" value={data?.workflows.failed ?? "-"} tone={data?.workflows.failed ? "bad" : "ok"} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title="Requests recientes">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-slate-500 border-b">
                <tr>
                  <th className="py-2">Metodo</th>
                  <th className="py-2">Ruta</th>
                  <th className="py-2">Estado</th>
                  <th className="py-2">Latencia</th>
                </tr>
              </thead>
              <tbody>
                {(data?.requests.recent ?? []).slice(0, 10).map((req) => (
                  <tr key={`${req.timestamp}-${req.method}-${req.path}`} className="border-b border-slate-100">
                    <td className="py-2 font-medium">{req.method}</td>
                    <td className="py-2 text-slate-600 max-w-[260px] truncate">{req.path}</td>
                    <td className={`py-2 ${req.status >= 500 ? "text-red-600" : req.status >= 400 ? "text-amber-600" : "text-emerald-700"}`}>
                      {req.status}
                    </td>
                    <td className="py-2">{req.durationMs} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data?.requests.recent.length && <Empty text="Aun no hay requests registrados." />}
          </div>
        </Panel>

        <Panel title="Workflows n8n">
          <div className="space-y-3">
            {(data?.workflows.recent ?? []).slice(0, 10).map((event) => (
              <div key={`${event.timestamp}-${event.workflow}`} className="border rounded-lg p-3">
                <div className="flex justify-between gap-3">
                  <span className="font-medium">{event.workflow}</span>
                  <span className={event.status === "failed" ? "text-red-600" : "text-emerald-700"}>
                    {event.status}
                  </span>
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  {formatDate(event.timestamp)}
                  {event.durationMs !== undefined ? ` - ${event.durationMs} ms` : ""}
                  {event.executionId ? ` - ${event.executionId}` : ""}
                </p>
                {event.message && <p className="text-sm text-slate-700 mt-2">{event.message}</p>}
              </div>
            ))}
            {!data?.workflows.recent.length && <Empty text="Aun no hay eventos reportados por n8n." />}
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title="Eventos recientes">
          <div className="space-y-3">
            {combinedActivity.map((item) => (
              <div key={`${item.type}-${item.id}`} className="border rounded-lg p-3">
                <div className="flex justify-between gap-3">
                  <span className="font-medium">{item.title}</span>
                  <span className="text-xs text-slate-500">{formatDate(item.timestamp)}</span>
                </div>
                <p className="text-sm text-slate-600 mt-1">{item.detail ?? item.type}</p>
              </div>
            ))}
            {combinedActivity.length === 0 && <Empty text="Aun no hay actividad registrada." />}
          </div>
        </Panel>

        <Panel title="Logs centralizados">
          <div className="space-y-2 max-h-[520px] overflow-auto">
            {(data?.logs ?? []).slice(0, 20).map((log, index) => (
              <div key={`${log.timestamp ?? "log"}-${index}`} className="border rounded-lg p-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className={log.level === "error" ? "text-red-600 font-medium" : log.level === "warn" ? "text-amber-600 font-medium" : "text-slate-700 font-medium"}>
                    {log.level ?? "info"}
                  </span>
                  <span className="text-xs text-slate-500">{log.timestamp ? formatDate(log.timestamp) : ""}</span>
                </div>
                <p className="text-slate-700 mt-1">{log.message ?? "Log"}</p>
                {(log.path || log.status || log.durationMs) && (
                  <p className="text-xs text-slate-500 mt-1">
                    {log.path ?? ""}
                    {log.status ? ` - ${log.status}` : ""}
                    {log.durationMs ? ` - ${log.durationMs} ms` : ""}
                  </p>
                )}
              </div>
            ))}
            {!data?.logs.length && <Empty text="Aun no hay logs persistidos." />}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {children}
    </section>
  );
}

function StatCard({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  tone?: "neutral" | "ok" | "bad";
}) {
  const color = tone === "ok" ? "text-emerald-700" : tone === "bad" ? "text-red-600" : "text-slate-900";

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <p className="text-xs text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: "ok" | "degraded" }) {
  return (
    <span className={`text-sm px-3 py-1 rounded-full border ${status === "ok" ? "text-emerald-700 bg-emerald-50 border-emerald-100" : "text-amber-700 bg-amber-50 border-amber-100"}`}>
      {status === "ok" ? "Operativo" : "Degradado"}
    </span>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-slate-500 py-4">{text}</p>;
}

function formatDate(value: string | Date) {
  return new Date(value).toLocaleString();
}

function formatUptime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
