import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../lib/api";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@tesis.local");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const { token, role } = await login(email, password);
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm bg-white shadow rounded-xl p-6 space-y-4"
      >
        <h1 className="text-xl font-semibold">Panel administrativo</h1>
        <p className="text-sm text-slate-600">Gestión de turnos – Tesis</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <label className="block text-sm">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full border rounded-lg px-3 py-2"
            required
          />
        </label>
        <label className="block text-sm">
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full border rounded-lg px-3 py-2"
            required
          />
        </label>
        <button
          type="submit"
          className="w-full bg-slate-900 text-white rounded-lg py-2 hover:bg-slate-800"
        >
          Ingresar
        </button>
      <div className="text-xs text-slate-500 pt-2 border-t space-y-1"><p>Usuarios demo:</p><p>admin@tesis.local / admin123</p><p>operador@tesis.local / operador123</p><p>viewer@tesis.local / viewer123</p></div></form>
    </div>
  );
}
