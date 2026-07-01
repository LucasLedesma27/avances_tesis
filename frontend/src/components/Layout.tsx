import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

const nav = [
  { to: "/", label: "Dashboard" },
  { to: "/turnos", label: "Turnos" },
  { to: "/horarios", label: "Horarios", adminOnly: true },
  { to: "/planificacion", label: "Planificación" },
  { to: "/actividad", label: "Actividad", adminOnly: true },
  { to: "/usuarios", label: "Usuarios" },
  { to: "/configuracion", label: "Configuración", adminOnly: true },
];

export function Layout() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 bg-slate-900 text-white p-4 flex flex-col gap-4">
        <Link to="/" className="font-semibold text-lg">
          Turnos Admin
        </Link>
        <nav className="flex flex-col gap-1">
          {nav.filter((item) => !item.adminOnly || role === "admin").map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `rounded px-3 py-2 text-sm ${isActive ? "bg-slate-700" : "hover:bg-slate-800"}`
              }
            >
              {item.label}
            </NavLink>
          ))}</nav>
        <button
          type="button"
          onClick={logout}
          className="mt-auto text-sm text-slate-300 hover:text-white text-left px-3"
        >
          Cerrar sesión
        </button>
      </aside>
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
