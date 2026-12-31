import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Banknote, CreditCard, Printer, Receipt, Wallet } from "lucide-react";
import EncabezadoPagina from "../components/EncabezadoPagina";
import ErrorCampo from "../components/ErrorCampo";
import TarjetasKpi from "../components/TarjetasKpi";
import Ticket from "../components/Ticket";
import { anularVenta, obtenerVentasHoy, SesionVencidaError } from "../data/api";
import type { VentaDelDia } from "../data/api";
import { fechaHoraLocal, lempiras } from "../data/formato";
import { useNotificaciones } from "../data/notificaciones";

const ETIQUETA_PAGO = { Efectivo: "Efectivo", Pos: "POS", Mixto: "Mixto" } as const;
const ICONO_PAGO = { Efectivo: Banknote, Pos: CreditCard, Mixto: Wallet } as const;

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-white px-4 py-3 outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";

function porcentaje(parte: number, total: number) {
  return total > 0 ? Math.round((parte / total) * 100) : 0;
}

export default function VentasHoy() {
  const navigate = useNavigate();
  const n = useNotificaciones();

  const [ventas, setVentas] = useState<VentaDelDia[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [ticket, setTicket] = useState<VentaDelDia | null>(null);

  const [anulandoId, setAnulandoId] = useState<number | null>(null);
  const [motivo, setMotivo] = useState("");
  const [errorAnular, setErrorAnular] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let activo = true;

    obtenerVentasHoy()
      .then((lista) => {
        if (!activo) return;
        setVentas(lista);
        setError("");
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { replace: true });
        } else if (activo) {
          setError("No se pudieron cargar las ventas de hoy.");
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [navigate, version]);

  const emitidas = ventas.filter((v) => v.estado === "Emitida");
  const anuladas = ventas.length - emitidas.length;
  const totalHoy = emitidas.reduce((suma, v) => suma + v.total, 0);
  const totalEfectivo = emitidas.reduce((suma, v) => suma + v.montoEfectivo, 0);
  const totalPos = emitidas.reduce((suma, v) => suma + v.montoPos, 0);

  function abrirAnulacion(id: number) {
    setAnulandoId(id);
    setMotivo("");
    setErrorAnular("");
  }

  async function confirmarAnulacion(v: VentaDelDia) {
    const texto = motivo.trim();
    if (texto.length < 3) {
      setErrorAnular("Escribe el motivo (mínimo 3 letras).");
      return;
    }

    const ok = await n.confirmar({
      titulo: "¿Anular esta venta?",
      mensaje: `Ticket ${v.numeroTicket} por ${lempiras(v.total)}. Dejará de contar en la caja y en los reportes, y quedará registrado el motivo.`,
      textoConfirmar: "Sí, anular venta",
      tono: "peligro",
    });
    if (!ok) return;

    setEnviando(true);
    try {
      await anularVenta(v.id, texto);
      setAnulandoId(null);
      setMotivo("");
      setVersion((x) => x + 1);
      n.exito("Venta anulada", `Ticket ${v.numeroTicket} por ${lempiras(v.total)}.`);
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        navigate("/acceso", { replace: true });
        return;
      }
      n.error("No se pudo anular la venta", e instanceof Error ? e.message : undefined);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Ventas de hoy"
        descripcion="Aquí ves las ventas realizadas hoy. Puedes abrir el ticket para reimprimirlo y anular una venta indicando el motivo. Las ventas anuladas no suman en los totales."
      />

      {!cargando && !error && (
        <TarjetasKpi
          items={[
            {
              titulo: "Total vendido",
              valor: lempiras(totalHoy),
              detalle: `${emitidas.length} ${emitidas.length === 1 ? "venta" : "ventas"}${
                anuladas > 0 ? ` · ${anuladas} anulada${anuladas === 1 ? "" : "s"}` : ""
              }`,
              icono: Receipt,
              destacado: true,
            },
            {
              titulo: "En efectivo",
              valor: lempiras(totalEfectivo),
              detalle: `${porcentaje(totalEfectivo, totalHoy)}% del total`,
              icono: Banknote,
            },
            {
              titulo: "En POS",
              valor: lempiras(totalPos),
              detalle: `${porcentaje(totalPos, totalHoy)}% del total`,
              icono: CreditCard,
            },
          ]}
        />
      )}

      {cargando && <p className="text-sm text-taupe">Cargando ventas…</p>}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {!cargando && !error && ventas.length === 0 && (
        <p className="text-sm text-taupe">
          Todavía no hay ventas hoy. Cuando registres una en el punto de venta aparecerá aquí.
        </p>
      )}

      <ul className="space-y-3">
        {ventas.map((v) => {
          const anulada = v.estado === "Anulada";
          const IconoPago = ICONO_PAGO[v.metodoPago];

          return (
            <li
              key={v.id}
              className={`relative overflow-hidden rounded-2xl border bg-white p-4 shadow-sm ${
                anulada ? "border-red-200" : "border-arena"
              }`}
            >
              <span
                className={`absolute inset-y-0 left-0 w-1 ${
                  anulada ? "bg-red-700/60" : "bg-dorado"
                }`}
              />

              <div className="flex items-start justify-between gap-3 pl-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-titulo text-lg">{v.numeroTicket}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        anulada ? "bg-red-700/10 text-red-700" : "bg-green-700/10 text-green-800"
                      }`}
                    >
                      {anulada ? "Anulada" : "Emitida"}
                    </span>
                  </div>
                  <p className="text-xs text-taupe">{fechaHoraLocal(v.fechaHora)}</p>
                  <p className={`mt-2 text-sm ${anulada ? "text-taupe" : ""}`}>
                    {v.lineas
                      .map((l) => `${l.cantidad} × ${l.tipo} ${lempiras(l.precioUnitario)}`)
                      .join(" · ")}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p
                    className={`font-titulo text-2xl leading-tight ${
                      anulada ? "text-taupe line-through" : ""
                    }`}
                  >
                    {lempiras(v.total)}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-arena/70 px-2 py-0.5 text-xs">
                    <IconoPago size={12} />
                    {ETIQUETA_PAGO[v.metodoPago]}
                  </p>
                </div>
              </div>

              {anulada && (
                <p className="mt-2 pl-2 text-xs text-red-700">Motivo: {v.motivoAnulacion}</p>
              )}

              {!anulada && anulandoId !== v.id && (
                <div className="mt-3 flex gap-2 pl-2">
                  <button
                    onClick={() => setTicket(v)}
                    className="inline-flex items-center gap-2 rounded-lg bg-arena px-4 py-2 text-sm transition hover:bg-arena/70"
                  >
                    <Printer size={15} />
                    Ver ticket
                  </button>
                  <button
                    onClick={() => abrirAnulacion(v.id)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 transition hover:bg-red-50"
                  >
                    Anular
                  </button>
                </div>
              )}

              {anulandoId === v.id && (
                <div className="mt-3 border-t border-arena pl-2 pt-3">
                  <p className="text-xs text-taupe">
                    Anular una venta la quita de la caja y de los reportes. Queda registrado quién
                    la anuló y por qué.
                  </p>
                  <label htmlFor={`motivo-${v.id}`} className="mt-3 block text-sm">
                    Motivo de la anulación
                  </label>
                  <input
                    id={`motivo-${v.id}`}
                    type="text"
                    maxLength={200}
                    value={motivo}
                    onChange={(e) => {
                      setMotivo(e.target.value);
                      setErrorAnular("");
                    }}
                    className={CAMPO}
                  />
                  <ErrorCampo texto={errorAnular} />
                  <div className="mt-1 flex gap-2">
                    <button
                      onClick={() => confirmarAnulacion(v)}
                      disabled={enviando}
                      className="rounded-lg bg-negro-calido px-4 py-2 text-sm font-semibold text-marfil disabled:opacity-40"
                    >
                      {enviando ? "Anulando…" : "Anular venta"}
                    </button>
                    <button
                      onClick={() => setAnulandoId(null)}
                      className="rounded-lg bg-arena px-4 py-2 text-sm"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {ticket && <Ticket venta={ticket} onCerrar={() => setTicket(null)} />}
    </>
  );
}