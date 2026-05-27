
import { useEffect, useState } from "react";
import { api } from "../lib/api";

type Configuracion = {
  id: number;
  clave: string;
  valor: string;
};

export function ConfiguracionPage() {
  const [items, setItems] = useState<Configuracion[]>([]);

  async function load() {
    setItems(await api<Configuracion[]>("/api/admin/configuracion"));
  }

  useEffect(() => {
    load().catch(console.error);
  }, []);

  async function guardar(clave: string, valor: string) {
    await api(`/api/admin/configuracion/${clave}`, {
      method: "PATCH",
      body: JSON.stringify({ valor }),
    });

    await load();
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Configuración dinámica</h1>
        <p className="text-sm text-slate-500">
          Parámetros administrativos persistidos en base de datos.
        </p>
      </div>

      {items.map((item) => (
        <div key={item.id} className="bg-white rounded-xl shadow p-4">
          <label className="block text-sm font-medium mb-2">{item.clave}</label>

          <div className="flex gap-3">
            <input
              value={item.valor}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((x) =>
                    x.id === item.id ? { ...x, valor: e.target.value } : x,
                  ),
                )
              }
              className="border rounded-lg px-3 py-2 flex-1"
            />

            <button
              onClick={() => guardar(item.clave, item.valor)}
              className="bg-slate-900 text-white px-4 py-2 rounded-lg"
            >
              Guardar
            </button>
          </div>
        </div>
      ))}

      {items.length === 0 && (
        <div className="bg-white rounded-xl shadow p-4 text-sm text-slate-500">
          No hay configuraciones cargadas.
        </div>
      )}
    </div>
  );
}
