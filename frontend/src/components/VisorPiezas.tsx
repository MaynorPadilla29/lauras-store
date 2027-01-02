import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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

  const BOTON =
    "flex h-11 w-11 items-center justify-center rounded-full border border-arena bg-white text-negro-calido shadow-sm transition active:bg-dorado/40";

  return (
    <section className="px-4">
      <div className="relative">
        <div
          ref={contenedor}
          onScroll={alDeslizar}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl bg-arena shadow-md [scrollbar-width:none]"
        >
          {piezas.map((p) => (
            <figure key={p.id} className="flex w-full shrink-0 snap-center justify-center">
              <img src={p.foto} alt={p.nota} className="h-[50vh] w-full object-cover" />
            </figure>
          ))}
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-negro-calido/70 px-3 py-1 text-xs text-marfil">
          {actual + 1} / {piezas.length}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <button onClick={() => irA(actual - 1)} aria-label="Anterior" className={BOTON}>
          <ChevronLeft size={22} />
        </button>

        <div className="px-3 text-center">
          <p className="text-negro-calido">{piezas[actual]?.nota}</p>
          <p className="text-xs text-taupe">{piezas[actual]?.fecha}</p>
        </div>

        <button onClick={() => irA(actual + 1)} aria-label="Siguiente" className={BOTON}>
          <ChevronRight size={22} />
        </button>
      </div>
    </section>
  );
}