import { useRef, useState } from "react";
import type { Pieza } from "../data/piezas";

interface Props {
  piezas: Pieza[];
  alCambiar: (indice: number) => void;
}

export default function VisorPiezas({ piezas, alCambiar }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);

  function irA(indice: number) {
    const el = contenedor.current;
    if (!el) return;
    const n = Math.max(0, Math.min(piezas.length - 1, indice));
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  }

  function alDeslizar() {
    const el = contenedor.current;
    if (!el) return;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== actual) {
      setActual(n);
      alCambiar(n);
    }
  }

  return (
  <section className="px-4">
    <div
      ref={contenedor}
      onScroll={alDeslizar}
      className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl bg-arena [scrollbar-width:none]"
    >
      {piezas.map((p) => (
        <figure key={p.id} className="flex w-full shrink-0 snap-center justify-center">
          <img
            src={p.foto}
            alt={p.nota}
            className="h-[50vh] w-full object-cover"
          />
        </figure>
      ))}
    </div>

    <div className="mt-3 flex items-center justify-between">
      <button
        onClick={() => irA(actual - 1)}
        aria-label="Anterior"
        className="h-11 w-11 rounded-full bg-arena text-xl text-negro-calido active:bg-dorado/40"
      >
        ‹
      </button>

      <div className="px-3 text-center">
        <p className="text-negro-calido">{piezas[actual]?.nota}</p>
        <p className="text-xs text-taupe">
          {piezas[actual]?.fecha} · {actual + 1} de {piezas.length}
        </p>
      </div>

      <button
        onClick={() => irA(actual + 1)}
        aria-label="Siguiente"
        className="h-11 w-11 rounded-full bg-arena text-xl text-negro-calido active:bg-dorado/40"
      >
        ›
      </button>
    </div>
  </section>
);
}
