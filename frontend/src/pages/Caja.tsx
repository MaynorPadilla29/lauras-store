import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  cambiarApertura,
  cerrarCaja,
  obtenerCajaHoy,
  reabrirCaja,
  SesionVencidaError,
} from "../data/api";
import type { CajaResumen } from "../data/api";
import { fechaHoraLocal, lempiras } from "../data/formato";
import { tieneRol } from "../data/sesion";

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-2xl border border-arena bg-white/60 p-4">
      <p className="text-xs text-taupe">{titulo}</p>
      <p className="font-titulo text-2xl">{valor}</p>
    </div>
  );
}

function fechaCorta(iso: string) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

export default function Caja() {
  const navigate = useNavigate();
  const esAdmin = tieneRol("Administrador");

  const [resumen, setResumen] = useState<CajaResumen | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const [apertura, setApertura] = useState("");
  const [contado, setContado] = useState("");
  const [motivo, setMotivo] = useState("");

  useEffect(() => {
    let activo = true;

    obtenerCajaHoy()
      .then((r) => {
        if (activo) setResumen(r);
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { replace: true });
        } else if (activo) {
          setError("No se pudo cargar la caja de hoy.");
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [navigate]);

  async function ejecutar(accion: () => Promise<CajaResumen>) {
    setError("");
    setEnviando(true);
    try {
      setResumen(await accion());
      setApertura("");
      setContado("");
      setMotivo("");
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        navigate("/acceso", { replace: true });
        return;
      }
      setError(e instanceof Error ? e.message : "No se pudo completar la operación.");
    } finally {
      setEnviando(false);
    }
  }

  function guardarApertura() {
    if (apertura.trim() === "" || Number(apertura) < 0) {
      setError("Escribe un monto de apertura válido.");
      return;
    }
    ejecutar(() => cambiarApertura(Number(apertura)));
  }

  function cerrar() {
    if (contado.trim() === "" || Number(contado) < 0) {
      setError("Escribe el efectivo contado.");
      return;
    }
    const ok = window.confirm(
      "¿Cerrar la caja de hoy? Ya no se podrán registrar ventas.",
    );
    if (ok) ejecutar(() => cerrarCaja(Number(contado)));
  }

  function reabrir() {
    if (motivo.trim().length < 3) {
      setError("Escribe el motivo (mínimo 3 letras).");
      return;
    }
    ejecutar(() => reabrirCaja(motivo.trim()));
  }

  if (cargando) return <p className="text-sm text-taupe">Cargando caja…</p>;
  if (!resumen)
    return (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    );

  const abierta = resumen.estado === "Abierto";
  const sinVentas = resumen.cantidadVentas + resumen.cantidadAnuladas === 0;
  const dif = resumen.diferencia;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-titulo text-3xl">Caja del {fechaCorta(resumen.fecha)}</h1>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            abierta ? "bg-dorado/40" : "bg-negro-calido text-marfil"
          }`}
        >
          {resumen.estado}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Dato titulo="Apertura" valor={lempiras(resumen.montoApertura)} />
        <Dato
          titulo="Ventas emitidas"
          valor={`${resumen.cantidadVentas}${
            resumen.cantidadAnuladas > 0 ? ` (${resumen.cantidadAnuladas} anuladas)` : ""
          }`}
        />
        <Dato titulo="Total vendido" valor={lempiras(resumen.totalVendido)} />
        <Dato titulo="Cobrado en efectivo" valor={lempiras(resumen.totalEfectivo)} />
        <Dato titulo="Cobrado por POS" valor={lempiras(resumen.totalPos)} />
        <Dato titulo="Efectivo esperado en caja" valor={lempiras(resumen.efectivoEsperado)} />
      </div>

      {!abierta && (
        <section className="mt-4 rounded-2xl border border-arena bg-white/60 p-4 text-sm">
          <p>
            Efectivo contado:{" "}
            <strong>{lempiras(resumen.efectivoContado ?? 0)}</strong>
          </p>
          {dif !== null && (
            <p className="mt-1">
              {dif === 0
                ? "Caja cuadrada."
                : dif > 0
                  ? `Sobrante de ${lempiras(dif)}.`
                  : `Faltante de ${lempiras(Math.abs(dif))}.`}
            </p>
          )}
          {resumen.cerradoEn && (
            <p className="mt-1 text-taupe">Cerrada el {fechaHoraLocal(resumen.cerradoEn)}</p>
          )}
        </section>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {abierta && (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-arena bg-white/60 p-4">
            <h2 className="font-titulo text-xl">Apertura de caja</h2>
            {sinVentas ? (
              <>
                <label htmlFor="apertura" className="mt-3 block text-sm">
                  Efectivo con el que empieza el día (L)
                </label>
                <input
                  id="apertura"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={apertura}
                  onChange={(e) => setApertura(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 outline-none focus:border-dorado"
                />
                <button
                  onClick={guardarApertura}
                  disabled={enviando}
                  className="mt-3 rounded-xl bg-negro-calido px-6 py-3 text-sm font-semibold text-marfil disabled:opacity-40"
                >
                  Guardar apertura
                </button>
              </>
            ) : (
              <p className="mt-3 text-sm text-taupe">
                Ya hay ventas hoy, la apertura no se puede cambiar.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-arena bg-white/60 p-4">
            <h2 className="font-titulo text-xl">Cerrar caja</h2>
            <label htmlFor="contado" className="mt-3 block text-sm">
              Efectivo contado (L)
            </label>
            <input
              id="contado"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={contado}
              onChange={(e) => setContado(e.target.value)}
              className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 outline-none focus:border-dorado"
            />
            <button
              onClick={cerrar}
              disabled={enviando}
              className="mt-3 rounded-xl bg-negro-calido px-6 py-3 text-sm font-semibold text-marfil disabled:opacity-40"
            >
              Cerrar caja
            </button>
          </section>
        </div>
      )}

      {!abierta && (
        <section className="mt-6 rounded-2xl border border-arena bg-white/60 p-4">
          <h2 className="font-titulo text-xl">Reabrir caja</h2>
          {esAdmin ? (
            <>
              <label htmlFor="motivo" className="mt-3 block text-sm">
                Motivo
              </label>
              <input
                id="motivo"
                type="text"
                maxLength={200}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                className="mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 outline-none focus:border-dorado"
              />
              <button
                onClick={reabrir}
                disabled={enviando}
                className="mt-3 rounded-xl bg-negro-calido px-6 py-3 text-sm font-semibold text-marfil disabled:opacity-40"
              >
                Reabrir caja
              </button>
            </>
          ) : (
            <p className="mt-3 text-sm text-taupe">
              Solo la dueña puede reabrir la caja.
            </p>
          )}
        </section>
      )}
    </>
  );
}