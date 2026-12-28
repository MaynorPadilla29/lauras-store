import { useState } from "react";
import type { FormEvent } from "react";

const PRECIOS = [
  10, 15, 25, 30, 35, 40, 50, 65, 80, 100, 120, 150, 180, 200, 250, 300, 350,
  400, 450, 500, 550, 600, 650, 700, 750, 800, 850,
];
type Pago = "Efectivo" | "POS" | "Mixto";

interface Linea {
  monto: number;
  cantidad: number;
}

const lempiras = (n: number) =>
  `L ${n.toLocaleString("es-HN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export default function Pos() {
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [cantidadTxt, setCantidadTxt] = useState("1");
  const cantidad = Math.max(1, Math.floor(Number(cantidadTxt)) || 1);
  const [libre, setLibre] = useState("");
  const [pago, setPago] = useState<Pago>("Efectivo");
  const [recibido, setRecibido] = useState("");
  const [aviso, setAviso] = useState("");

  const total = lineas.reduce((suma, l) => suma + l.monto * l.cantidad, 0);
  const efectivo = Number(recibido) || 0;
  const vuelto = pago === "Efectivo" ? Math.max(0, efectivo - total) : 0;
  const porPos =
    pago === "POS"
      ? total
      : pago === "Mixto"
        ? Math.max(0, total - efectivo)
        : 0;
  const faltaEfectivo = pago === "Efectivo" && efectivo < total;

  function agregar(monto: number) {
    setAviso("");
    setLineas((actuales) => {
      const existe = actuales.find((l) => l.monto === monto);
      if (existe) {
        return actuales.map((l) =>
          l.monto === monto ? { ...l, cantidad: l.cantidad + cantidad } : l,
        );
      }
      return [...actuales, { monto, cantidad }];
    });
    setCantidadTxt("1");
  }

  function agregarLibre(e: FormEvent) {
    e.preventDefault();
    const monto = Number(libre);
    if (monto > 0) {
      agregar(monto);
      setLibre("");
    }
  }

  function quitar(monto: number) {
    setLineas(lineas.filter((l) => l.monto !== monto));
  }

  function limpiar() {
    setLineas([]);
    setRecibido("");
    setPago("Efectivo");
    setCantidadTxt("1");
  }

  function cobrar() {
    setAviso(`Venta registrada por ${lempiras(total)} (${pago}).`);
    limpiar();
  }

  return (
    <>
      <h1 className="mb-6 font-titulo text-3xl">Punto de venta</h1>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <section className="flex items-center justify-between rounded-2xl border border-arena bg-white/60 p-4">
            <label htmlFor="cantidad" className="text-sm">
              Cantidad por toque
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setCantidadTxt(String(Math.max(1, cantidad - 1)))
                }
                aria-label="Menos"
                className="h-10 w-10 rounded-lg bg-arena text-lg"
              >
                −
              </button>
              <input
                id="cantidad"
                type="text"
                inputMode="numeric"
                value={cantidadTxt}
                onChange={(e) =>
                  setCantidadTxt(e.target.value.replace(/\D/g, ""))
                }
                onFocus={(e) => e.target.select()}
                className="h-10 w-16 rounded-lg border border-arena bg-marfil text-center outline-none focus:border-dorado"
              />
              <button
                type="button"
                onClick={() => setCantidadTxt(String(cantidad + 1))}
                aria-label="Más"
                className="h-10 w-10 rounded-lg bg-arena text-lg"
              >
                +
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-arena bg-white/60 p-4">
            <p className="mb-3 text-sm">Precios fijos por pieza (L)</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
              {PRECIOS.map((p) => (
                <button
                  key={p}
                  onClick={() => agregar(p)}
                  className="h-16 rounded-xl bg-arena font-titulo text-lg transition active:scale-95 active:bg-dorado/50"
                >
                  L {p}
                </button>
              ))}
            </div>
          </section>

          <form
            onSubmit={agregarLibre}
            className="flex items-end gap-3 rounded-2xl border border-arena bg-white/60 p-4"
          >
            <div className="flex-1 text-left">
              <label htmlFor="libre" className="block text-sm">
                Monto libre (L)
              </label>
              <input
                id="libre"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={libre}
                onChange={(e) => setLibre(e.target.value)}
                placeholder="Ej. 95"
                className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 outline-none focus:border-dorado"
              />
            </div>
            <button className="h-12 rounded-xl bg-negro-calido px-6 text-sm font-semibold text-marfil">
              Agregar monto
            </button>
          </form>
        </div>

        <aside className="space-y-4 rounded-2xl border border-arena bg-white/60 p-4 lg:sticky lg:top-6 lg:self-start">
          <div className="flex items-center justify-between">
            <h2 className="font-titulo text-xl">Venta actual</h2>
            <button onClick={limpiar} className="text-xs text-taupe underline">
              Limpiar todo
            </button>
          </div>

          <ul className="min-h-24 space-y-1 text-sm">
            {lineas.map((l) => (
              <li key={l.monto} className="flex items-center justify-between">
                <span>
                  {l.cantidad} × Pieza {lempiras(l.monto)}
                </span>
                <span className="flex items-center gap-2">
                  {lempiras(l.monto * l.cantidad)}
                  <button
                    onClick={() => quitar(l.monto)}
                    aria-label="Quitar"
                    className="text-taupe"
                  >
                    ✕
                  </button>
                </span>
              </li>
            ))}
            {lineas.length === 0 && (
              <li className="text-taupe">Toca un precio para empezar.</li>
            )}
          </ul>

          <div className="flex items-baseline justify-between border-t border-arena pt-3">
            <span className="text-sm">Total a cobrar</span>
            <span className="font-titulo text-4xl">{lempiras(total)}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(["Efectivo", "POS", "Mixto"] as Pago[]).map((m) => (
              <button
                key={m}
                onClick={() => setPago(m)}
                className={`rounded-lg py-2 text-sm ${
                  pago === m ? "bg-negro-calido text-marfil" : "bg-arena"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {pago !== "POS" && (
            <div className="text-left">
              <label htmlFor="recibido" className="block text-sm">
                Efectivo recibido (L)
              </label>
              <input
                id="recibido"
                type="number"
                inputMode="decimal"
                min="0"
                value={recibido}
                onChange={(e) => setRecibido(e.target.value)}
                className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 outline-none focus:border-dorado"
              />
            </div>
          )}

          <div className="space-y-1 text-sm">
            {pago === "Efectivo" && (
              <p className="flex justify-between">
                <span>Vuelto al cliente</span>
                <strong>{lempiras(vuelto)}</strong>
              </p>
            )}
            {pago !== "Efectivo" && (
              <p className="flex justify-between">
                <span>Cobrar por POS</span>
                <strong>{lempiras(porPos)}</strong>
              </p>
            )}
          </div>

          <button
            onClick={cobrar}
            disabled={total === 0 || faltaEfectivo}
            className="w-full rounded-xl bg-negro-calido py-4 font-semibold text-marfil transition hover:bg-dorado disabled:opacity-40"
          >
            Cobrar e imprimir ticket
          </button>

          {aviso && <p className="text-center text-xs text-taupe">{aviso}</p>}
          <p className="text-center text-[11px] text-taupe">
            Ticket interno · Documento sin validez fiscal
          </p>
        </aside>
      </div>
    </>
  );
}
