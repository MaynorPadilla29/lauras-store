import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { cambiarMiPassword, SesionVencidaError } from "../data/api";
import { obtenerSesion } from "../data/sesion";

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 text-sm outline-none focus:border-dorado";

export default function MiCuenta() {
  const navigate = useNavigate();
  const sesion = obtenerSesion();

  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetir, setRepetir] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setError("");
    setAviso("");

    if (nueva.length < 8) {
      setError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (nueva !== repetir) {
      setError("Las contraseñas nuevas no coinciden.");
      return;
    }

    setEnviando(true);
    try {
      await cambiarMiPassword(actual, nueva);
      setActual("");
      setNueva("");
      setRepetir("");
      setAviso("Contraseña cambiada.");
    } catch (err) {
      if (err instanceof SesionVencidaError) {
        navigate("/acceso", { replace: true });
        return;
      }
      setError(err instanceof Error ? err.message : "No se pudo cambiar la contraseña.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h1 className="mb-2 font-titulo text-3xl">Mi cuenta</h1>
      <p className="mb-6 text-sm text-taupe">
        {sesion?.nombre} · {sesion?.roles.join(", ")}
      </p>

      <form
        onSubmit={guardar}
        className="max-w-sm rounded-2xl border border-arena bg-white/60 p-4"
      >
        <h2 className="font-titulo text-xl">Cambiar contraseña</h2>

        <label htmlFor="actual" className="mt-3 block text-sm">
          Contraseña actual
        </label>
        <input
          id="actual"
          type="password"
          autoComplete="current-password"
          value={actual}
          onChange={(e) => setActual(e.target.value)}
          className={CAMPO}
        />

        <label htmlFor="nueva" className="mt-3 block text-sm">
          Nueva contraseña
        </label>
        <input
          id="nueva"
          type="password"
          autoComplete="new-password"
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
          className={CAMPO}
        />

        <label htmlFor="repetir" className="mt-3 block text-sm">
          Repite la nueva contraseña
        </label>
        <input
          id="repetir"
          type="password"
          autoComplete="new-password"
          value={repetir}
          onChange={(e) => setRepetir(e.target.value)}
          className={CAMPO}
        />

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {aviso && <p className="mt-3 text-sm text-taupe">{aviso}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="mt-4 rounded-xl bg-negro-calido px-6 py-3 text-sm font-semibold text-marfil disabled:opacity-40"
        >
          {enviando ? "Guardando…" : "Cambiar contraseña"}
        </button>
      </form>
    </>
  );
}