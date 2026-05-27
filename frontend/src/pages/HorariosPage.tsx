import { FormEvent, useEffect, useState } from "react";
import { api } from "../lib/api";

type Horario = {
  id: number;
  hora: string;
  activo: boolean;
};

export function HorariosPage() {
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [hora, setHora] = useState("09:00");

  async function load() {
    setHorarios(await api<Horario[]>("/api/admin/horarios"));
  }

  useEffect(() => {
    load().catch(console.error);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await api("/api/admin/horarios", {
      method: "POST",
      body: JSON.stringify({ hora, activo: true }),
    });
    await load();
  }

  async function toggle(id: number, activo: boolean) {
    await api(`/api/admin/horarios/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ activo: !activo }),
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Horarios disponibles</h1>
      <p className="text-sm text-slate-600">
        Mismas franjas que valida el bot en n8n (tabla <code>horarios</code>).
      </p>
      <form onSubmit={onSubmit} className="bg-white rounded-xl shadow p-4 flex gap-3 items-end">
        <label className="text-sm">
          Hora
          <input
            type="time"
            value={hora}
            onChange={(e) => setHora(e.target.value)}
            className="block mt-1 border rounded px-2 py-1"
            required
          />
        </label>
        <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm">
          Agregar
        </button>
      </form>
      <ul className="bg-white rounded-xl shadow divide-y">
        {horarios.map((h) => (
          <li key={h.id} className="p-4 flex justify-between items-center text-sm">
            <span>{String(h.hora).slice(11, 16)}</span>
            <button
              type="button"
              onClick={() => toggle(h.id, h.activo)}
              className={h.activo ? "text-amber-600" : "text-green-600"}
            >
              {h.activo ? "Desactivar" : "Activar"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
