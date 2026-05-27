import { useEffect, useState } from "react";
import { api } from "../lib/api";

type Usuario = {
  id: string;
  telegramId: string;
  nombre: string | null;
  estado: string;
  _count: { turnos: number };
};

export function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    api<Usuario[]>("/api/admin/usuarios").then(setUsuarios).catch(console.error);
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Usuarios Telegram</h1>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">Telegram ID</th>
              <th className="p-3">Nombre</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Turnos</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-3">{u.telegramId}</td>
                <td className="p-3">{u.nombre ?? "—"}</td>
                <td className="p-3">{u.estado}</td>
                <td className="p-3">{u._count.turnos}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
