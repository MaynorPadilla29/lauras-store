import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { piezas as piezasIniciales } from "../data/piezas";
import type { Pieza } from "../data/piezas";

const SECCIONES: Pieza["seccion"][] = [
  "Surtido nuevo",
  "Accesorios",
  "Gorras y destacados",
];

export default function Panel() {
  const [piezas, setPiezas] = useState<Pieza[]>(piezasIniciales);
  const [foto, setFoto] = useState("");
  const [seccion, setSeccion] = useState<Pieza["seccion"]>(SECCIONES[0]);
  const [nota, setNota] = useState("");

  function elegirFoto(e: ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (archivo) setFoto(URL.createObjectURL(archivo));
  }

  function publicar(e: FormEvent) {
    e.preventDefault();
    if (!foto || !nota.trim()) return;

    const nueva: Pieza = {
      id: Date.now(),
      foto,
      nota: nota.trim(),
      seccion,
      fecha: new Date().toLocaleDateString("es-HN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    };
    setPiezas([nueva, ...piezas]);
    setFoto("");
    setNota("");
  }

  function marcarVendida(id: number) {
    setPiezas(piezas.filter((p) => p.id !== id));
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
              value={seccion}
              onChange={(e) => setSeccion(e.target.value as Pieza["seccion"])}
              className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 text-sm outline-none focus:border-dorado"
            >
              {SECCIONES.map((s) => (
                <option key={s}>{s}</option>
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
              onChange={(e) => setNota(e.target.value)}
              placeholder="Ej. Camisa lino arena, talla M"
              className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 text-sm outline-none focus:border-dorado"
            />
          </div>

          <button
            type="submit"
            disabled={!foto || !nota.trim()}
            className="w-full rounded-xl bg-negro-calido py-3 text-sm font-semibold text-marfil transition hover:bg-dorado disabled:opacity-40"
          >
            Publicar en vitrina
          </button>
        </form>

        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="font-titulo text-xl">Piezas publicadas</h2>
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
                  onClick={() => marcarVendida(p.id)}
                  className="shrink-0 rounded-full bg-arena px-4 py-2 text-xs transition hover:bg-dorado/40"
                >
                  Marcar vendido
                </button>
              </li>
            ))}
          </ul>

          {piezas.length === 0 && (
            <p className="py-8 text-center text-sm text-taupe">
              No hay piezas publicadas.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
