import { useEffect, useState } from "react";
import { api } from "../lib/api";

type Turno = {
  id: number;
  fecha: string;
  hora: string;
  estado: string;
  usuario: { telegramId: string; nombre: string | null };
};

export function TurnosPage() {
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));

  async function load() {
    const data = await api<Turno[]>(`/api/admin/turnos?fecha=${fecha}`);
    setTurnos(data);
  }

  useEffect(() => {
    load().catch(console.error);
  }, [fecha]);

  async function cancelar(id: number) {
    await api(`/api/admin/turnos/${id}/cancelar`, { method: "PATCH" });
    await load();
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Turnos</h1>
      <label className="text-sm block mb-4">
        Fecha
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="ml-2 border rounded px-2 py-1"
        />
      </label>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">Hora</th>
              <th className="p-3">Usuario</th>
              <th className="p-3">Estado</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {turnos.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="p-3">{String(t.hora).slice(11, 16)}</td>
                <td className="p-3">{t.usuario.nombre ?? t.usuario.telegramId}</td>
                <td className="p-3">{t.estado}</td>
                <td className="p-3 text-right">
                  {t.estado === "reservado" && (
                    <button
                      type="button"
                      onClick={() => cancelar(t.id)}
                      className="text-red-600 hover:underline"
                    >
                      Cancelar
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {turnos.length === 0 && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-slate-500">
                  Sin turnos para esta fecha
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
