import BotonWhatsApp from "./BotonWhatsApp";
import type { Pieza } from "../data/piezas";

export default function TarjetaPieza({ pieza }: { pieza: Pieza }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-arena bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-[4/5] overflow-hidden bg-arena">
        <img
          src={pieza.foto}
          alt={pieza.nota}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <p className="text-sm font-medium">{pieza.nota}</p>
        <p className="mt-1 text-xs text-taupe">
          {pieza.seccion} · {pieza.fecha}
        </p>
        <BotonWhatsApp pieza={pieza.nota} compacto />
      </div>
    </article>
  );
}