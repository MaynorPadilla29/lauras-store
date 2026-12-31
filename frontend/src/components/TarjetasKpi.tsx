import type { LucideIcon } from "lucide-react";

interface Item {
  titulo: string;
  valor: string;
  detalle?: string;
  icono: LucideIcon;
  destacado?: boolean;
}

export default function TarjetasKpi({ items }: { items: Item[] }) {
  const normales = items.filter((x) => !x.destacado).length;
  return (
    <div
      className={`mb-6 grid grid-cols-2 gap-3 ${
        items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
      }`}
    >
      {items.map((i, idx) => {
        const Icono = i.icono;

        return i.destacado ? (
          <div
            key={i.titulo}
            className="relative col-span-2 overflow-hidden rounded-2xl bg-negro-calido p-5 text-marfil shadow-lg shadow-negro-calido/20 lg:col-span-1"
          >
            <span className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-dorado/20" />
            <span className="absolute -bottom-10 right-6 h-20 w-20 rounded-full bg-dorado/10" />
            <div className="relative flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-dorado/25 text-dorado">
                <Icono size={16} strokeWidth={2} />
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-marfil/70">
                {i.titulo}
              </p>
            </div>
            <p className="relative mt-3 font-titulo text-4xl leading-none">
              {i.valor}
            </p>
            {i.detalle && (
              <p className="relative mt-2 text-xs text-marfil/70">
                {i.detalle}
              </p>
            )}
          </div>
        ) : (
          <div
            key={i.titulo}
            className={`relative overflow-hidden rounded-2xl border border-arena bg-white p-4 shadow-sm ${
              idx === items.length - 1 && normales % 2 === 1
                ? "col-span-2 lg:col-span-1"
                : ""
            }`}
          >
            <span className="absolute inset-x-0 top-0 h-1 bg-dorado/70" />
            <div className="mt-1 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-dorado/15 text-dorado">
                <Icono size={16} strokeWidth={2} />
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-taupe">
                {i.titulo}
              </p>
            </div>
            <p className="mt-3 font-titulo text-3xl leading-none">{i.valor}</p>
            {i.detalle && (
              <p className="mt-2 text-xs text-taupe">{i.detalle}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
