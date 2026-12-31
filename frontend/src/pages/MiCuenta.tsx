import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Megaphone, ShieldCheck, Store } from "lucide-react";
import CampoClave from "../components/CampoClave";
import EncabezadoPagina from "../components/EncabezadoPagina";
import { cambiarMiPassword, SesionVencidaError } from "../data/api";
import { useNotificaciones } from "../data/notificaciones";
import { obtenerSesion } from "../data/sesion";

const ICONO_ROL: Record<string, typeof ShieldCheck> = {
  Administrador: ShieldCheck,
  Cajera: Store,
  Publicador: Megaphone,
};

const ERRORES_VACIOS = { actual: "", nueva: "", repetir: "" };

export default function MiCuenta() {
  const navigate = useNavigate();
  const n = useNotificaciones();
  const sesion = obtenerSesion();

  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetir, setRepetir] = useState("");
  const [errores, setErrores] = useState(ERRORES_VACIOS);
  const [enviando, setEnviando] = useState(false);

  async function guardar(e: FormEvent) {
    e.preventDefault();

    const nuevos = {
      actual: actual ? "" : "Escribe tu contraseña actual.",
      nueva: nueva.length >= 8 ? "" : "Mínimo 8 caracteres.",
      repetir: nueva === repetir ? "" : "Las contraseñas nuevas no coinciden.",
    };
    setErrores(nuevos);
    if (Object.values(nuevos).some(Boolean)) return;

    setEnviando(true);
    try {
      await cambiarMiPassword(actual, nueva);
      setActual("");
      setNueva("");
      setRepetir("");
      n.exito("Contraseña cambiada", "Úsala la próxima vez que inicies sesión.");
    } catch (err) {
      if (err instanceof SesionVencidaError) {
        navigate("/acceso", { replace: true });
        return;
      }
      n.error("No se pudo cambiar la contraseña", err instanceof Error ? err.message : undefined);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Mi cuenta"
        descripcion="Aquí ves los datos de tu sesión y puedes cambiar tu contraseña. Cámbiala si crees que alguien más la conoce."
      />

      <div className="grid gap-4 lg:grid-cols-[320px_1fr] lg:items-start">
        <section className="relative overflow-hidden rounded-2xl bg-negro-calido p-5 text-marfil shadow-lg shadow-negro-calido/20">
          <span className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-dorado/20" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-dorado font-titulo text-2xl text-negro-calido">
            {sesion?.nombre.trim().charAt(0).toUpperCase()}
          </span>
          <p className="relative mt-3 font-titulo text-2xl">{sesion?.nombre}</p>
          <div className="relative mt-3 flex flex-wrap gap-2">
            {sesion?.roles.map((rol) => {
              const Icono = ICONO_ROL[rol] ?? ShieldCheck;
              return (
                <span
                  key={rol}
                  className="inline-flex items-center gap-1 rounded-full bg-marfil/15 px-2 py-0.5 text-xs"
                >
                  <Icono size={12} />
                  {rol}
                </span>
              );
            })}
          </div>
        </section>

        <form
          onSubmit={guardar}
          className="max-w-lg rounded-2xl border border-arena bg-white p-4 shadow-sm"
        >
          <h2 className="font-titulo text-xl">Cambiar contraseña</h2>
          <p className="mt-1 text-xs text-taupe">
            Usa al menos 8 caracteres. Mejor si mezclas letras y números.
          </p>

          <label htmlFor="actual" className="mt-3 block text-sm">
            Contraseña actual
          </label>
          <CampoClave
            id="actual"
            autoComplete="current-password"
            valor={actual}
            onCambio={(v) => {
              setActual(v);
              setErrores({ ...errores, actual: "" });
            }}
            error={errores.actual}
          />

          <label htmlFor="nueva" className="block text-sm">
            Nueva contraseña
          </label>
          <CampoClave
            id="nueva"
            valor={nueva}
            onCambio={(v) => {
              setNueva(v);
              setErrores({ ...errores, nueva: "" });
            }}
            error={errores.nueva}
          />

          <label htmlFor="repetir" className="block text-sm">
            Repite la nueva contraseña
          </label>
          <CampoClave
            id="repetir"
            valor={repetir}
            onCambio={(v) => {
              setRepetir(v);
              setErrores({ ...errores, repetir: "" });
            }}
            error={errores.repetir}
          />

          <button
            type="submit"
            disabled={enviando}
            className="mt-1 rounded-xl bg-negro-calido px-6 py-3 text-sm font-semibold text-marfil disabled:opacity-40"
          >
            {enviando ? "Guardando…" : "Cambiar contraseña"}
          </button>
        </form>
      </div>
    </>
  );
}