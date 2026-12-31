import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import EncabezadoPagina from "../components/EncabezadoPagina";
import ErrorCampo from "../components/ErrorCampo";
import {
  obtenerVitrina,
  obtenerSecciones,
  publicarPieza,
  retirarPieza,
  SesionVencidaError,
} from "../data/api";
import type { SeccionVitrina } from "../data/api";
import type { Pieza } from "../data/piezas";
import { useNotificaciones } from "../data/notificaciones";

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-white px-4 py-3 text-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";

export default function Panel() {
  const navigate = useNavigate();
  const n = useNotificaciones();

  const [piezas, setPiezas] = useState<Pieza[]>([]);
  const [secciones, setSecciones] = useState<SeccionVitrina[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  const [archivo, setArchivo] = useState<File | null>(null);
  const [foto, setFoto] = useState("");
  const [seccionId, setSeccionId] = useState(0);
  const [nota, setNota] = useState("");
  const [publicando, setPublicando] = useState(false);
  const [errFoto, setErrFoto] = useState("");
  const [errNota, setErrNota] = useState("");

  useEffect(() => {
    let activo = true;

    Promise.all([obtenerVitrina(), obtenerSecciones()])
      .then(([p, s]) => {
        if (!activo) return;
        setPiezas(p);
        setSecciones(s);
        setSeccionId(s[0]?.id ?? 0);
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { state: { vencida: true } });
        } else if (activo) {
          setError(true);
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [navigate]);

  function elegirFoto(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const elegido = input.files?.[0];
    input.value = "";
    if (!elegido) return;

    if (foto) URL.revokeObjectURL(foto);
    setArchivo(elegido);
    setFoto(URL.createObjectURL(elegido));
    setErrFoto("");
  }

  async function publicar(e: FormEvent) {
    e.preventDefault();

    const faltaFoto = archivo ? "" : "Sube o toma la foto de la pieza.";
    const faltaNota = nota.trim() ? "" : "Escribe una nota breve.";
    setErrFoto(faltaFoto);
    setErrNota(faltaNota);
    if (faltaFoto || faltaNota || !archivo) return;

    if (!seccionId) {
      n.aviso("No hay sección elegida", "Espera a que carguen las secciones de la vitrina.");
      return;
    }

    setPublicando(true);
    try {
      await publicarPieza({ seccionId, nota: nota.trim(), foto: archivo });
      setPiezas(await obtenerVitrina());

      const nombreSeccion = secciones.find((s) => s.id === seccionId)?.nombre ?? "Vitrina";
      n.exito("Pieza publicada", `${nombreSeccion}: ${nota.trim()}`);

      if (foto) URL.revokeObjectURL(foto);
      setFoto("");
      setArchivo(null);
      setNota("");
    } catch (err) {
      if (err instanceof SesionVencidaError) {
        navigate("/acceso", { state: { vencida: true } });
        return;
      }
      n.error("No se pudo publicar la pieza", err instanceof Error ? err.message : undefined);
    } finally {
      setPublicando(false);
    }
  }

  async function retirar(p: Pieza) {
    const ok = await n.confirmar({
      titulo: "¿Retirar esta pieza de la vitrina?",
      mensaje: `«${p.nota}» dejará de verse en la vitrina pública. No se puede deshacer.`,
      textoConfirmar: "Sí, retirar",
      tono: "peligro",
    });
    if (!ok) return;

    try {
      await retirarPieza(p.id);
      setPiezas((actuales) => actuales.filter((x) => x.id !== p.id));
      n.exito("Pieza retirada", "Ya no aparece en la vitrina pública.");
    } catch (err) {
      if (err instanceof SesionVencidaError) {
        navigate("/acceso", { state: { vencida: true } });
        return;
      }
      n.error("No se pudo retirar la pieza", err instanceof Error ? err.message : undefined);
    }
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Publicador web"
        descripcion="Aquí publicas en la vitrina pública las piezas que llegan al negocio: sube una foto, elige la sección y escribe una nota corta. Cuando una pieza se venda, retírala para que deje de mostrarse."
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <form
          onSubmit={publicar}
          className="space-y-4 rounded-2xl border border-arena bg-white p-5 shadow-sm"
        >
          <h2 className="font-titulo text-xl">Publicar nueva pieza</h2>

          <div>
            <label className="group relative flex h-52 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-dorado/50 bg-marfil text-sm text-taupe transition focus-within:ring-2 focus-within:ring-dorado/30 hover:border-dorado">
              {foto ? (
                <>
                  <img src={foto} alt="Vista previa" className="h-full w-full object-cover" />
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-negro-calido/70 py-2 text-xs text-marfil">
                    <Camera size={14} />
                    Cambiar foto
                  </span>
                </>
              ) : (
                <span className="flex flex-col items-center gap-2">
                  <ImagePlus size={32} strokeWidth={1.5} className="text-dorado" />
                  Toca para tomar o subir la foto de la pieza
                </span>
              )}
              <input type="file" accept="image/*" onChange={elegirFoto} className="sr-only" />
            </label>
            <ErrorCampo texto={errFoto} />
          </div>

          <div className="text-left">
            <label htmlFor="seccion" className="block text-sm font-medium">
              Sección de la vitrina
            </label>
            <select
              id="seccion"
              value={seccionId}
              onChange={(e) => setSeccionId(Number(e.target.value))}
              className={CAMPO}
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
              onChange={(e) => {
                setNota(e.target.value);
                setErrNota("");
              }}
              placeholder="Ej. Camisa lino arena, talla M"
              className={CAMPO}
            />
            <div className="flex justify-between gap-2">
              <span className="flex-1">
                <ErrorCampo texto={errNota} />
              </span>
              <span className="mt-1 text-xs text-taupe">{nota.length}/200</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={publicando}
            className="w-full rounded-xl bg-negro-calido py-3 text-sm font-semibold text-marfil transition hover:bg-dorado disabled:opacity-40"
          >
            {publicando ? "Publicando…" : "Publicar en vitrina"}
          </button>
        </form>

        <section>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-titulo text-xl">Piezas publicadas</h2>
            <span className="rounded-full bg-dorado/20 px-3 py-1 text-xs font-semibold">
              {piezas.length} {piezas.length === 1 ? "activa" : "activas"}
            </span>
          </div>
          <p className="mt-1 text-xs text-taupe">
            Al retirar una pieza se quita de inmediato de la vitrina pública.
          </p>

          <ul className="mt-4 space-y-3">
            {piezas.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 rounded-2xl border border-arena bg-white p-3 shadow-sm"
              >
                <img src={p.foto} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{p.nota}</p>
                  <p className="mt-1">
                    <span className="rounded-full bg-arena/70 px-2 py-0.5 text-xs">
                      {p.seccion}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-taupe">{p.fecha}</p>
                </div>
                <button
                  onClick={() => retirar(p)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs text-red-700 transition hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  Retirar
                </button>
              </li>
            ))}
          </ul>

          {cargando && <p className="py-8 text-center text-sm text-taupe">Cargando piezas…</p>}
          {error && (
            <p role="alert" className="py-8 text-center text-sm text-red-700">
              No pudimos cargar las piezas.
            </p>
          )}
          {!cargando && !error && piezas.length === 0 && (
            <p className="py-8 text-center text-sm text-taupe">
              No hay piezas publicadas. Cuando publiques una aparecerá aquí.
            </p>
          )}
        </section>
      </div>
    </>
  );
}