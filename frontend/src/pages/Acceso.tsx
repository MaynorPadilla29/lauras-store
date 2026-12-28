import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo-isotipo.png";
import { NEGOCIO } from "../data/negocio";

export default function Acceso() {
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");

  function ingresar(e: FormEvent) {
    e.preventDefault();
    setMensaje(
      "El inicio de sesión se conectará al servidor en el siguiente paso.",
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-arena/60 via-marfil to-marfil px-5 py-12">
      <div className="mx-auto flex max-w-sm flex-col items-center">
        <div className="flex h-28 w-28 items-center justify-center rounded-full border border-arena bg-arena/40">
          <img src={logo} alt="" className="h-16 w-16 object-contain" />
        </div>

        <h1 className="mt-6 text-center font-titulo text-4xl font-semibold tracking-wide text-negro-calido">
          {NEGOCIO.nombre}
        </h1>
        <div className="mt-3 h-px w-14 " />
        <p className="mt-3 text-center text-sm text-taupe">
          Acceso exclusivo para el personal de Laura's Store
        </p>

        <form
          onSubmit={ingresar}
          className="mt-8 w-full space-y-4 rounded-2xl border border-arena bg-white/60 p-5"
        >
          <div className="text-left">
            <label htmlFor="usuario" className="text-sm font-medium">
              Usuario
            </label>
            <input
              id="usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder="Ej. laura"
              autoComplete="username"
              className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 text-sm placeholder:text-taupe/60 outline-none focus:border-dorado"
            />
          </div>

          <div className="text-left">
            <label htmlFor="clave" className="text-sm font-medium">
              Contraseña
            </label>
            <input
              id="clave"
              type="password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 text-sm placeholder:text-taupe/60 outline-none focus:border-dorado"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-negro-calido py-3 text-sm font-semibold text-marfil transition hover:bg-dorado"
          >
            Ingresar
          </button>

          {mensaje && (
            <p className="text-center text-xs text-taupe">{mensaje}</p>
          )}
        </form>

        <Link
          to="/"
          className="mt-8 text-sm text-taupe hover:text-negro-calido"
        >
          Volver a la vitrina
        </Link>
      </div>
    </main>
  );
}
