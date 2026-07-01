import { useEffect, useState } from "react";
import { api } from "../lib/api";

type Config = {
  horaInicio: string;
  horaFin: string;
  duracionTurnoMin: number;
  trabajaSabado: boolean;
  trabajaDomingo: boolean;
  frecuenciaAgenda: string;
  mesesPlanificacion: number;
};

type Feriado = {
  id: number;
  fecha: string;
  nombre: string;
  tipo: string;
  activo: boolean;
};

type DiaPlan = {
  fecha: string;
  diaSemana: string;
  laborable: boolean;
  motivoExclusion?: string;
  slots: { hora: string; disponible: boolean; motivo?: string }[];
};

type Preview = {
  config: Config;
  desde: string;
  hasta: string;
  franjasHorarias: string[];
  dias: DiaPlan[];
  resumen: {
    diasTotales: number;
    diasLaborables: number;
    diasExcluidos: number;
    totalSlots: number;
    slotsDisponibles: number;
    feriadosEnPeriodo: number;
  };
};

export function PlanificacionPage() {
  const [config, setConfig] = useState<Config | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [feriados, setFeriados] = useState<Feriado[]>([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const role = localStorage.getItem("role");

  async function load() {
    const [cfg, fer] = await Promise.all([
      api<Config>("/api/admin/planificacion/config"),
      api<Feriado[]>(`/api/admin/feriados?year=${new Date().getFullYear()}`),
    ]);
    setConfig(cfg);
    setFeriados(fer);
  }

  useEffect(() => {
    load().catch(console.error);
  }, []);

  async function generarPreview() {
    setLoading(true);
    setMensaje(null);
    try {
      const data = await api<Preview>("/api/admin/planificacion/preview");
      setPreview(data);
    } finally {
      setLoading(false);
    }
  }

  async function aplicar() {
    if (!confirm("¿Aplicar franjas horarias generadas a la tabla horarios?")) return;
    setLoading(true);
    setMensaje(null);
    try {
      const r = await api<{ franjasCreadas: number; franjasActualizadas: number; feriadosSincronizados: number }>(
        "/api/admin/planificacion/aplicar",
        { method: "POST" },
      );
      setMensaje(
        `Aplicado: ${r.franjasCreadas} franjas nuevas, ${r.franjasActualizadas} reactivadas, ${r.feriadosSincronizados} feriados sincronizados.`,
      );
      await load();
    } finally {
      setLoading(false);
    }
  }

  async function sincronizarFeriados() {
    setLoading(true);
    try {
      const r = await api<{ sincronizados: number }>("/api/admin/feriados/sincronizar", {
        method: "POST",
        body: JSON.stringify({ year: new Date().getFullYear() }),
      });
      setMensaje(`${r.sincronizados} feriados nacionales cargados para ${new Date().getFullYear()}.`);
      await load();
    } finally {
      setLoading(false);
    }
  }

  const diasPreview = preview?.dias.filter((d) => d.laborable).slice(0, 14) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Planificación automática de turnos</h1>
        <p className="text-sm text-slate-600 mt-1">
          Algoritmo que genera franjas horarias y calendario laboral considerando feriados
          nacionales (Argentina), sábados, domingos y frecuencia configurada.
        </p>
      </div>

      {mensaje && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-lg px-4 py-3">
          {mensaje}
        </div>
      )}

      {config && (
        <div className="bg-white rounded-xl shadow p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <div>
            <span className="text-slate-500">Horario</span>
            <p className="font-medium">
              {config.horaInicio} – {config.horaFin}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Duración turno</span>
            <p className="font-medium">{config.duracionTurnoMin} min</p>
          </div>
          <div>
            <span className="text-slate-500">Fines de semana</span>
            <p className="font-medium">
              Sáb: {config.trabajaSabado ? "sí" : "no"} · Dom: {config.trabajaDomingo ? "sí" : "no"}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Frecuencia / horizonte</span>
            <p className="font-medium">
              {config.frecuenciaAgenda} · {config.mesesPlanificacion} meses
            </p>
          </div>
          <p className="sm:col-span-2 lg:col-span-4 text-xs text-slate-500">
            Parámetros editables en Configuración (<code>hora_inicio</code>, <code>frecuencia_agenda</code>, etc.).
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={generarPreview}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50"
        >
          Generar vista previa
        </button>
        {role === "admin" && (
          <>
            <button
              type="button"
              disabled={loading}
              onClick={aplicar}
              className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50"
            >
              Aplicar franjas a horarios
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={sincronizarFeriados}
              className="border border-slate-300 px-4 py-2 rounded-lg text-sm disabled:opacity-50"
            >
              Sincronizar feriados {new Date().getFullYear()}
            </button>
          </>
        )}
      </div>

      {preview && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              ["Días laborables", preview.resumen.diasLaborables],
              ["Días excluidos", preview.resumen.diasExcluidos],
              ["Slots totales", preview.resumen.totalSlots],
              ["Slots libres", preview.resumen.slotsDisponibles],
              ["Feriados", preview.resumen.feriadosEnPeriodo],
              ["Franjas/día", preview.franjasHorarias.length],
            ].map(([label, val]) => (
              <div key={String(label)} className="bg-white rounded-xl shadow p-3 text-center">
                <p className="text-2xl font-semibold text-indigo-600">{val}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500">
            Período: {preview.desde} → {preview.hasta}. Franjas:{" "}
            {preview.franjasHorarias.join(", ")}
          </p>

          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left">
                <tr>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Día</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3">Turnos del día</th>
                </tr>
              </thead>
              <tbody>
                {preview.dias
                  .filter((d) => !d.laborable)
                  .slice(0, 8)
                  .map((d) => (
                    <tr key={d.fecha} className="border-t text-slate-500">
                      <td className="p-3">{d.fecha}</td>
                      <td className="p-3 capitalize">{d.diaSemana}</td>
                      <td className="p-3 text-amber-700">{d.motivoExclusion}</td>
                      <td className="p-3">—</td>
                    </tr>
                  ))}
                {diasPreview.map((d) => (
                  <tr key={d.fecha} className="border-t">
                    <td className="p-3">{d.fecha}</td>
                    <td className="p-3 capitalize">{d.diaSemana}</td>
                    <td className="p-3 text-green-700">Laborable</td>
                    <td className="p-3">
                      {d.slots.filter((s) => s.disponible).length} / {d.slots.length} libres
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-lg font-medium mb-2">Feriados nacionales ({new Date().getFullYear()})</h2>
        <ul className="bg-white rounded-xl shadow divide-y max-h-64 overflow-y-auto text-sm">
          {feriados.map((f) => (
            <li key={f.id} className="p-3 flex justify-between">
              <span>{f.fecha}</span>
              <span className="text-slate-600">{f.nombre}</span>
            </li>
          ))}
          {feriados.length === 0 && (
            <li className="p-4 text-slate-500">Sin feriados cargados. Usá sincronizar.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
