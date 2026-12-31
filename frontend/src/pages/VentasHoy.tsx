import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Ticket from "../components/Ticket";
import { anularVenta, obtenerVentasHoy, SesionVencidaError } from "../data/api";
import type { VentaDelDia } from "../data/api";
import { fechaHoraLocal, lempiras } from "../data/formato";

const ETIQUETA_PAGO = { Efectivo: "Efectivo", Pos: "POS", Mixto: "Mixto" } as const;

export default function VentasHoy() {
  const navigate = useNavigate();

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
  const totalHoy = emitidas.reduce((suma, v) => suma + v.total, 0);

  function abrirAnulacion(id: number) {
    setAnulandoId(id);
    setMotivo("");
    setErrorAnular("");
  }

  async function confirmarAnulacion(id: number) {
    const texto = motivo.trim();
    if (texto.length < 3) {
      setErrorAnular("Escribe el motivo (mínimo 3 letras).");
      return;
    }

    setEnviando(true);
    setErrorAnular("");
    try {
      await anularVenta(id, texto);
      setAnulandoId(null);
      setMotivo("");
      setVersion((v) => v + 1);
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        navigate("/acceso", { replace: true });
        return;
      }
      setErrorAnular(
        e instanceof Error ? e.message : "No se pudo anular la venta.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h1 className="mb-2 font-titulo text-3xl">Ventas de hoy</h1>
      <p className="mb-6 text-sm text-taupe">
        {emitidas.length} {emitidas.length === 1 ? "venta" : "ventas"} · Total{" "}
        {lempiras(totalHoy)}
      </p>

      {cargando && <p className="text-sm text-taupe">Cargando ventas…</p>}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {!cargando && !error && ventas.length === 0 && (
        <p className="text-sm text-taupe">Todavía no hay ventas hoy.</p>
      )}

      <ul className="space-y-3">
        {ventas.map((v) => {
          const anulada = v.estado === "Anulada";
          return (
            <li
              key={v.id}
              className={`rounded-2xl border border-arena bg-white/60 p-4 ${
                anulada ? "opacity-60" : ""
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-titulo text-lg">{v.numeroTicket}</p>
                <p className="text-sm text-taupe">{fechaHoraLocal(v.fechaHora)}</p>
              </div>

              <p className="mt-1 text-sm">
                {v.lineas
                  .map((l) => `${l.cantidad} × ${l.tipo} ${lempiras(l.precioUnitario)}`)
                  .join(" · ")}
              </p>

              <div className="mt-2 flex items-center justify-between">
                <span className="font-titulo text-2xl">{lempiras(v.total)}</span>
                <span className="text-xs">
                  {ETIQUETA_PAGO[v.metodoPago]} · {v.estado}
                </span>
              </div>

              {anulada && (
                <p className="mt-1 text-xs text-taupe">Motivo: {v.motivoAnulacion}</p>
              )}

              {!anulada && anulandoId !== v.id && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => setTicket(v)}
                    className="rounded-lg bg-arena px-4 py-2 text-sm"
                  >
                    Ver ticket
                  </button>
                  <button
                    onClick={() => abrirAnulacion(v.id)}
                    className="rounded-lg px-4 py-2 text-sm text-red-700 underline"
                  >
                    Anular
                  </button>
                </div>
              )}

              {anulandoId === v.id && (
                <div className="mt-3 space-y-2">
                  <label htmlFor={`motivo-${v.id}`} className="block text-sm">
                    Motivo de la anulación
                  </label>
                  <input
                    id={`motivo-${v.id}`}
                    type="text"
                    maxLength={200}
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    className="w-full rounded-xl border border-arena bg-marfil px-4 py-3 outline-none focus:border-dorado"
                  />
                  {errorAnular && (
                    <p role="alert" className="text-sm text-red-700">
                      {errorAnular}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => confirmarAnulacion(v.id)}
                      disabled={enviando}
                      className="rounded-lg bg-negro-calido px-4 py-2 text-sm font-semibold text-marfil disabled:opacity-40"
                    >
                      {enviando ? "Anulando…" : "Confirmar anulación"}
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