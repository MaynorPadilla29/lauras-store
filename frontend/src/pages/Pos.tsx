import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  obtenerPreciosRapidos,
  crearVenta,
  SesionVencidaError,
} from "../data/api";
import type { MetodoPago, TipoArticulo, VentaCreada } from "../data/api";
import Ticket from "../components/Ticket";
import { lempiras } from "../data/formato";

type Pago = "Efectivo" | "POS" | "Mixto";

const PAGO_API: Record<Pago, MetodoPago> = {
  Efectivo: "Efectivo",
  POS: "Pos",
  Mixto: "Mixto",
};

const PRECIO_MAXIMO = 50000;

interface Linea {
  tipo: TipoArticulo;
  monto: number;
  cantidad: number;
}

const redondear = (n: number) => Math.round(n * 100) / 100;

export default function Pos() {
  const navigate = useNavigate();

  const [precios, setPrecios] = useState<number[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorPrecios, setErrorPrecios] = useState("");

  const [tipo, setTipo] = useState<TipoArticulo>("Pieza");
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [cantidadTxt, setCantidadTxt] = useState("1");
  const cantidad = Math.max(1, Math.floor(Number(cantidadTxt)) || 1);
  const [libre, setLibre] = useState("");
  const [pago, setPago] = useState<Pago>("Efectivo");
  const [recibido, setRecibido] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [ultimaVenta, setUltimaVenta] = useState<VentaCreada | null>(null);
  const [ticketAbierto, setTicketAbierto] = useState(false);

  useEffect(() => {
    let activo = true;

    obtenerPreciosRapidos()
      .then((lista) => {
        if (activo) setPrecios(lista.map((p) => p.monto));
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { replace: true });
        } else if (activo) {
          setErrorPrecios(
            "No se pudieron cargar los precios. Revisa que la API esté encendida.",
          );
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [navigate]);

  const total = redondear(
    lineas.reduce((suma, l) => suma + l.monto * l.cantidad, 0),
  );
  const efectivo = Number(recibido) || 0;
  const vuelto =
    pago === "Efectivo" ? redondear(Math.max(0, efectivo - total)) : 0;
  const porPos =
    pago === "POS"
      ? total
      : pago === "Mixto"
        ? redondear(Math.max(0, total - efectivo))
        : 0;

  const mixtoInvalido = pago === "Mixto" && !(efectivo > 0 && efectivo < total);
  const efectivoInsuficiente = pago === "Efectivo" && efectivo < total;
  const noSePuedeCobrar =
    total === 0 || enviando || efectivoInsuficiente || mixtoInvalido;

  function agregar(monto: number) {
    setError("");
    setUltimaVenta(null);
    setLineas((actuales) => {
      const existe = actuales.find((l) => l.tipo === tipo && l.monto === monto);
      if (existe) {
        return actuales.map((l) =>
          l.tipo === tipo && l.monto === monto
            ? { ...l, cantidad: l.cantidad + cantidad }
            : l,
        );
      }
      return [...actuales, { tipo, monto, cantidad }];
    });
    setCantidadTxt("1");
  }

  function agregarLibre(e: FormEvent) {
    e.preventDefault();
    const monto = redondear(Number(libre));
    if (!(monto > 0) || monto > PRECIO_MAXIMO) {
      setError(
        `El monto debe ser mayor que 0 y no pasar de ${lempiras(PRECIO_MAXIMO)}.`,
      );
      return;
    }
    agregar(monto);
    setLibre("");
  }

  function quitar(t: TipoArticulo, monto: number) {
    setLineas(lineas.filter((l) => !(l.tipo === t && l.monto === monto)));
  }

  function limpiar() {
    setLineas([]);
    setRecibido("");
    setPago("Efectivo");
    setCantidadTxt("1");
    setError("");
  }

  async function cobrar() {
    setError("");
    setEnviando(true);
    try {
      const venta = await crearVenta({
        lineas: lineas.map((l) => ({
          tipo: l.tipo,
          cantidad: l.cantidad,
          precioUnitario: l.monto,
        })),
        metodoPago: PAGO_API[pago],
        montoPos: pago === "Mixto" ? porPos : 0,
        efectivoRecibido: pago === "POS" ? 0 : efectivo,
      });
      setUltimaVenta(venta);
      setTicketAbierto(true);
      limpiar();
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        navigate("/acceso", { replace: true });
        return;
      }
      setError(
        e instanceof Error ? e.message : "No se pudo registrar la venta.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h1 className="mb-6 font-titulo text-3xl">Punto de venta</h1>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-arena bg-white/60 p-4">
            <p className="mb-3 text-sm">Tipo de artículo</p>
            <div className="grid grid-cols-2 gap-2">
              {(["Pieza", "Accesorio"] as TipoArticulo[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTipo(t)}
                  className={`rounded-lg py-3 text-sm ${
                    tipo === t ? "bg-negro-calido text-marfil" : "bg-arena"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </section>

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
            <p className="mb-3 text-sm">Precios fijos (L)</p>
            {cargando && (
              <p className="text-sm text-taupe">Cargando precios…</p>
            )}
            {errorPrecios && (
              <p className="text-sm text-red-700">{errorPrecios}</p>
            )}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
              {precios.map((p) => (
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
              <li
                key={`${l.tipo}-${l.monto}`}
                className="flex items-center justify-between"
              >
                <span>
                  {l.cantidad} × {l.tipo} {lempiras(l.monto)}
                </span>
                <span className="flex items-center gap-2">
                  {lempiras(redondear(l.monto * l.cantidad))}
                  <button
                    onClick={() => quitar(l.tipo, l.monto)}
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
            {mixtoInvalido && total > 0 && (
              <p className="text-xs text-taupe">
                En pago mixto, el efectivo debe ser mayor que 0 y menor que el
                total.
              </p>
            )}
          </div>

          <button
            onClick={cobrar}
            disabled={noSePuedeCobrar}
            className="w-full rounded-xl bg-negro-calido py-4 font-semibold text-marfil transition hover:bg-dorado disabled:opacity-40"
          >
            {enviando ? "Registrando…" : "Cobrar e imprimir ticket"}
          </button>

          {error && (
            <p role="alert" className="text-center text-sm text-red-700">
              {error}
            </p>
          )}

          {ultimaVenta && (
            <p className="text-center text-sm">
              Ultima venta registrada:{" "}
              <strong>{ultimaVenta.numeroTicket}</strong> por{" "}
              {lempiras(ultimaVenta.total)}
              {ultimaVenta.cambio > 0 &&
                ` · Vuelto ${lempiras(ultimaVenta.cambio)}`}
            </p>
          )}
          {ultimaVenta && (
            <button
              onClick={() => setTicketAbierto(true)}
              className="w-full text-center text-xs text-taupe underline"
            >
              Ver o reimprimir ticket
            </button>
          )}
          <p className="text-center text-[11px] text-taupe">
            Ticket interno · Documento sin validez fiscal
          </p>
        </aside>
      </div>
      {ultimaVenta && ticketAbierto && (
        <Ticket venta={ultimaVenta} onCerrar={() => setTicketAbierto(false)} />
      )}
    </>
  );
}
