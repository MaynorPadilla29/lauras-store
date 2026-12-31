import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  Banknote,
  CreditCard,
  Gem,
  Printer,
  Shirt,
  ShoppingBag,
  Wallet,
  X,
} from "lucide-react";
import EncabezadoPagina from "../components/EncabezadoPagina";
import ErrorCampo from "../components/ErrorCampo";
import Ticket from "../components/Ticket";
import { obtenerPreciosRapidos, crearVenta, SesionVencidaError } from "../data/api";
import type { MetodoPago, TipoArticulo, VentaCreada } from "../data/api";
import { lempiras } from "../data/formato";
import { useNotificaciones } from "../data/notificaciones";

type Pago = "Efectivo" | "POS" | "Mixto";

const PAGO_API: Record<Pago, MetodoPago> = {
  Efectivo: "Efectivo",
  POS: "Pos",
  Mixto: "Mixto",
};

const ICONO_PAGO = { Efectivo: Banknote, POS: CreditCard, Mixto: Wallet } as const;
const ICONO_TIPO = { Pieza: Shirt, Accesorio: Gem } as const;

const PRECIO_MAXIMO = 50000;

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-white px-4 py-3 outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";
const TARJETA = "rounded-2xl border border-arena bg-white p-4 shadow-sm";

interface Linea {
  tipo: TipoArticulo;
  monto: number;
  cantidad: number;
}

const redondear = (n: number) => Math.round(n * 100) / 100;

function Paso({ numero, children }: { numero: number; children: ReactNode }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-dorado/20 text-xs text-dorado">
        {numero}
      </span>
      {children}
    </h2>
  );
}

export default function Pos() {
  const navigate = useNavigate();
  const n = useNotificaciones();

  const [precios, setPrecios] = useState<number[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorPrecios, setErrorPrecios] = useState("");

  const [tipo, setTipo] = useState<TipoArticulo>("Pieza");
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [cantidadTxt, setCantidadTxt] = useState("1");
  const cantidad = Math.max(1, Math.floor(Number(cantidadTxt)) || 1);
  const [libre, setLibre] = useState("");
  const [errorLibre, setErrorLibre] = useState("");
  const [pago, setPago] = useState<Pago>("Efectivo");
  const [recibido, setRecibido] = useState("");

  const [enviando, setEnviando] = useState(false);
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

  const total = redondear(lineas.reduce((suma, l) => suma + l.monto * l.cantidad, 0));
  const articulos = lineas.reduce((suma, l) => suma + l.cantidad, 0);
  const efectivo = Number(recibido) || 0;
  const vuelto = pago === "Efectivo" ? redondear(Math.max(0, efectivo - total)) : 0;
  const porPos =
    pago === "POS" ? total : pago === "Mixto" ? redondear(Math.max(0, total - efectivo)) : 0;

  const mixtoInvalido = pago === "Mixto" && !(efectivo > 0 && efectivo < total);
  const efectivoInsuficiente = pago === "Efectivo" && efectivo < total;
  const noSePuedeCobrar = total === 0 || enviando || efectivoInsuficiente || mixtoInvalido;

  let errorRecibido = "";
  if (total > 0 && recibido !== "") {
    if (pago === "Efectivo" && efectivoInsuficiente) {
      errorRecibido = `Faltan ${lempiras(redondear(total - efectivo))} para completar el total.`;
    } else if (pago === "Mixto" && mixtoInvalido) {
      errorRecibido = "El efectivo debe ser mayor que 0 y menor que el total.";
    }
  }

  function agregar(monto: number) {
    setErrorLibre("");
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
      setErrorLibre(`Debe ser mayor que 0 y no pasar de ${lempiras(PRECIO_MAXIMO)}.`);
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
    setErrorLibre("");
  }

  async function pedirLimpiar() {
    if (lineas.length === 0) {
      limpiar();
      return;
    }
    const ok = await n.confirmar({
      titulo: "¿Limpiar la venta actual?",
      mensaje: `Se quitarán ${articulos} ${articulos === 1 ? "artículo" : "artículos"} por ${lempiras(total)}.`,
      textoConfirmar: "Sí, limpiar",
      tono: "peligro",
    });
    if (ok) limpiar();
  }

  async function cobrar() {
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
      n.error("No se pudo registrar la venta", e instanceof Error ? e.message : undefined);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Punto de venta"
        descripcion="Elige el tipo de artículo, toca el precio y cobra. Puedes sumar varios artículos en una misma venta antes de cobrar."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <section className={TARJETA}>
            <Paso numero={1}>Tipo de artículo</Paso>
            <div className="grid grid-cols-2 gap-2">
              {(["Pieza", "Accesorio"] as TipoArticulo[]).map((t) => {
                const Icono = ICONO_TIPO[t];
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTipo(t)}
                    aria-pressed={tipo === t}
                    className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition ${
                      tipo === t
                        ? "bg-negro-calido text-marfil shadow-md"
                        : "bg-arena hover:bg-arena/70"
                    }`}
                  >
                    <Icono size={18} />
                    {t}
                  </button>
                );
              })}
            </div>
          </section>

          <section className={`${TARJETA} flex items-center justify-between gap-3`}>
            <div>
              <Paso numero={2}>
                <label htmlFor="cantidad">Cantidad por toque</label>
              </Paso>
              <p className="-mt-2 text-xs text-taupe">
                Cada toque en un precio suma esta cantidad.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCantidadTxt(String(Math.max(1, cantidad - 1)))}
                aria-label="Menos"
                className="h-11 w-11 rounded-lg bg-arena text-lg transition hover:bg-arena/70"
              >
                −
              </button>
              <input
                id="cantidad"
                type="text"
                inputMode="numeric"
                value={cantidadTxt}
                onChange={(e) => setCantidadTxt(e.target.value.replace(/\D/g, ""))}
                onFocus={(e) => e.target.select()}
                className="h-11 w-16 rounded-lg border border-arena bg-white text-center outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20"
              />
              <button
                type="button"
                onClick={() => setCantidadTxt(String(cantidad + 1))}
                aria-label="Más"
                className="h-11 w-11 rounded-lg bg-arena text-lg transition hover:bg-arena/70"
              >
                +
              </button>
            </div>
          </section>

          <section className={TARJETA}>
            <Paso numero={3}>Precios fijos (L) · {tipo}</Paso>
            {cargando && <p className="text-sm text-taupe">Cargando precios…</p>}
            {errorPrecios && (
              <p role="alert" className="text-sm text-red-700">
                {errorPrecios}
              </p>
            )}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
              {precios.map((p) => (
                <button
                  key={p}
                  onClick={() => agregar(p)}
                  className="h-16 rounded-xl border border-arena bg-marfil font-titulo text-lg shadow-sm transition hover:border-dorado active:scale-95 active:bg-dorado/40"
                >
                  L {p}
                </button>
              ))}
            </div>
          </section>

          <form onSubmit={agregarLibre} className={TARJETA}>
            <label htmlFor="libre" className="block text-sm font-semibold">
              Monto libre (L)
            </label>
            <p className="text-xs text-taupe">
              Para un precio que no está en los botones. Se agrega como {tipo.toLowerCase()}.
            </p>
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <input
                  id="libre"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={libre}
                  onChange={(e) => {
                    setLibre(e.target.value);
                    setErrorLibre("");
                  }}
                  placeholder="Ej. 95"
                  className={CAMPO}
                />
                <ErrorCampo texto={errorLibre} />
              </div>
              <button className="mt-1 h-12 rounded-xl bg-negro-calido px-6 text-sm font-semibold text-marfil">
                Agregar
              </button>
            </div>
          </form>
        </div>

        <aside className="space-y-4 rounded-2xl border border-arena bg-white p-4 shadow-md lg:sticky lg:top-6 lg:self-start">
          <div className="flex items-center justify-between">
            <h2 className="font-titulo text-xl">Venta actual</h2>
            <button onClick={pedirLimpiar} className="text-xs text-taupe underline">
              Limpiar todo
            </button>
          </div>

          <ul className="min-h-24 space-y-1.5 text-sm">
            {lineas.map((l) => (
              <li
                key={`${l.tipo}-${l.monto}`}
                className="flex items-center justify-between rounded-lg bg-marfil px-3 py-1.5"
              >
                <span>
                  {l.cantidad} × {l.tipo} {lempiras(l.monto)}
                </span>
                <span className="flex items-center gap-1 font-semibold">
                  {lempiras(redondear(l.monto * l.cantidad))}
                  <button
                    onClick={() => quitar(l.tipo, l.monto)}
                    aria-label={`Quitar ${l.cantidad} ${l.tipo} de ${lempiras(l.monto)}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-taupe transition hover:bg-red-50 hover:text-red-700"
                  >
                    <X size={16} />
                  </button>
                </span>
              </li>
            ))}
            {lineas.length === 0 && (
              <li className="flex flex-col items-center gap-2 py-4 text-taupe">
                <ShoppingBag size={28} strokeWidth={1.5} />
                Toca un precio para empezar.
              </li>
            )}
          </ul>

          <div className="relative overflow-hidden rounded-xl bg-negro-calido p-4 text-marfil">
            <span className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-dorado/20" />
            <p className="relative text-xs font-semibold uppercase tracking-wider text-marfil/70">
              Total a cobrar
            </p>
            <p className="relative mt-1 font-titulo text-4xl leading-none">{lempiras(total)}</p>
            <p className="relative mt-2 text-xs text-marfil/70">
              {articulos} {articulos === 1 ? "artículo" : "artículos"}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(["Efectivo", "POS", "Mixto"] as Pago[]).map((m) => {
              const Icono = ICONO_PAGO[m];
              return (
                <button
                  key={m}
                  onClick={() => setPago(m)}
                  aria-pressed={pago === m}
                  className={`flex flex-col items-center gap-1 rounded-lg py-2 text-xs font-semibold transition ${
                    pago === m
                      ? "bg-negro-calido text-marfil shadow-md"
                      : "bg-arena hover:bg-arena/70"
                  }`}
                >
                  <Icono size={18} />
                  {m}
                </button>
              );
            })}
          </div>

          {pago !== "POS" && (
            <div className="text-left">
              <div className="flex items-end justify-between">
                <label htmlFor="recibido" className="block text-sm">
                  Efectivo recibido (L)
                </label>
                {pago === "Efectivo" && total > 0 && (
                  <button
                    type="button"
                    onClick={() => setRecibido(String(total))}
                    className="rounded-md bg-arena px-2 py-1 text-xs"
                  >
                    Monto exacto
                  </button>
                )}
              </div>
              <input
                id="recibido"
                type="number"
                inputMode="decimal"
                min="0"
                value={recibido}
                onChange={(e) => setRecibido(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !noSePuedeCobrar) cobrar();
                }}
                className={CAMPO}
              />
              {pago === "Mixto" && (
                <p className="mt-1 text-right text-xs text-taupe">
                  Escribe lo que paga en efectivo; el resto se cobra por POS.
                </p>
              )}
              <ErrorCampo texto={errorRecibido} />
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
            disabled={noSePuedeCobrar}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-negro-calido py-4 font-semibold text-marfil transition hover:bg-dorado disabled:opacity-40"
          >
            <Printer size={18} />
            {enviando ? "Registrando…" : "Cobrar e imprimir ticket"}
          </button>

          {ultimaVenta && (
            <div className="rounded-xl bg-green-700/10 p-3 text-center text-sm text-green-900">
              Última venta: <strong>{ultimaVenta.numeroTicket}</strong> por{" "}
              {lempiras(ultimaVenta.total)}
              {ultimaVenta.cambio > 0 && ` · Vuelto ${lempiras(ultimaVenta.cambio)}`}
              <button
                onClick={() => setTicketAbierto(true)}
                className="mt-1 block w-full text-xs underline"
              >
                Ver o reimprimir ticket
              </button>
            </div>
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