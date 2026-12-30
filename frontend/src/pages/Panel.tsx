import { useEffect, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import {
  obtenerVitrina,
  obtenerSecciones,
  publicarPieza,
  retirarPieza,
} from "../data/api";
import type { SeccionVitrina } from "../data/api";
import type { Pieza } from "../data/piezas";
import { useNavigate } from "react-router-dom";
import { SesionVencidaError } from "../data/api";

export default function Panel() {
  const [piezas, setPiezas] = useState<Pieza[]>([]);
  const [secciones, setSecciones] = useState<SeccionVitrina[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  const [archivo, setArchivo] = useState<File | null>(null);
  const [foto, setFoto] = useState("");
  const [seccionId, setSeccionId] = useState(0);
  const [nota, setNota] = useState("");
  const [publicando, setPublicando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [mensajeLista, setMensajeLista] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([obtenerVitrina(), obtenerSecciones()])
      .then(([p, s]) => {
        setPiezas(p);
        setSecciones(s);
        setSeccionId(s[0]?.id ?? 0);
      })
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  }, []);

  function elegirFoto(e: ChangeEvent<HTMLInputElement>) {
    const elegido = e.target.files?.[0];
    if (elegido) {
      setArchivo(elegido);
      setFoto(URL.createObjectURL(elegido));
    }
  }

  async function publicar(e: FormEvent) {
    e.preventDefault();
    if (!archivo || !nota.trim() || !seccionId) return;
    setPublicando(true);
    setMensaje("");
    try {
      await publicarPieza({ seccionId, nota: nota.trim(), foto: archivo });
      setPiezas(await obtenerVitrina());
      setFoto("");
      setArchivo(null);
      setNota("");
    } catch (err) {
      if (err instanceof SesionVencidaError) {
        navigate("/acceso", { state: { vencida: true } });
        return;
      }
      setMensaje(
        err instanceof Error ? err.message : "No se pudo publicar la pieza.",
      );
    } finally {
      setPublicando(false);
    }
  }

  async function retirar(id: number) {
    if (
      !window.confirm(
        "¿Retirar esta pieza de la vitrina? No se puede deshacer.",
      )
    )
      return;
    setMensajeLista("");
    try {
      await retirarPieza(id);
      setPiezas((actuales) => actuales.filter((p) => p.id !== id));
    } catch (err) {
      if (err instanceof SesionVencidaError) {
        navigate("/acceso", { state: { vencida: true } });
        return;
      }
      setMensajeLista(
        err instanceof Error ? err.message : "No se pudo retirar la pieza.",
      );
    }
  }

  return (
    <>
      <h1 className="mb-6 font-titulo text-3xl">Publicador web</h1>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <form
          onSubmit={publicar}
          className="space-y-4 rounded-2xl border border-arena bg-white/60 p-5"
        >
          <h2 className="font-titulo text-xl">Publicar nueva pieza</h2>

          <label className="flex h-48 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-taupe/50 bg-arena/30 text-sm text-taupe">
            {foto ? (
              <img
                src={foto}
                alt="Vista previa"
                className="h-full w-full object-cover"
              />
            ) : (
              <span>Tomar o subir foto de la pieza</span>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={elegirFoto}
              className="hidden"
            />
          </label>

          <div className="text-left">
            <label htmlFor="seccion" className="block text-sm font-medium">
              Sección de la vitrina
            </label>
            <select
              id="seccion"
              value={seccionId}
              onChange={(e) => setSeccionId(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 text-sm outline-none focus:border-dorado"
            >
              {secciones.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="text-left">
            <label htmlFor="nota" className="block text-sm font-medium">
              Nota breve
            </label>
            <input
              id="nota"
              value={nota}
              maxLength={200}
              onChange={(e) => setNota(e.target.value)}
              placeholder="Ej. Camisa lino arena, talla M"
              className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 text-sm outline-none focus:border-dorado"
            />
          </div>

          <button
            type="submit"
            disabled={!archivo || !nota.trim() || publicando}
            className="w-full rounded-xl bg-negro-calido py-3 text-sm font-semibold text-marfil transition hover:bg-dorado disabled:opacity-40"
          >
            {publicando ? "Publicando..." : "Publicar en vitrina"}
          </button>
          {mensaje && (
            <p className="text-center text-xs text-red-700">{mensaje}</p>
          )}
        </form>

        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="font-titulo text-xl">Piezas publicadas</h2>
            {mensajeLista && (
              <p className="mt-2 text-xs text-red-700">{mensajeLista}</p>
            )}
            <span className="text-xs text-taupe">{piezas.length} activas</span>
          </div>
          <p className="mt-1 text-xs text-taupe">
            Al marcar una pieza como vendida se elimina de inmediato de la
            vitrina pública.
          </p>

          <ul className="mt-4 space-y-3">
            {piezas.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 rounded-2xl border border-arena bg-white/60 p-3"
              >
                <img
                  src={p.foto}
                  alt=""
                  className="h-16 w-16 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.nota}</p>
                  <p className="text-xs text-taupe">
                    {p.seccion} · {p.fecha}
                  </p>
                </div>
                <button
                  onClick={() => retirar(p.id)}
                  className="shrink-0 rounded-full bg-arena px-4 py-2 text-xs transition hover:bg-dorado/40"
                >
                  Retirar
                </button>
              </li>
            ))}
          </ul>

          {cargando && (
            <p className="py-8 text-center text-sm text-taupe">
              Cargando piezas...
            </p>
          )}
          {error && (
            <p className="py-8 text-center text-sm text-taupe">
              No pudimos cargar las piezas.
            </p>
          )}
          {!cargando && !error && piezas.length === 0 && (
            <p className="py-8 text-center text-sm text-taupe">
              No hay piezas publicadas.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
