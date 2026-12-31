import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Coins,
  CreditCard,
  Lock,
  Receipt,
  RotateCcw,
  Wallet,
} from "lucide-react";
import CajasPendientes from "../components/CajasPendientes";
import EncabezadoPagina from "../components/EncabezadoPagina";
import ErrorCampo from "../components/ErrorCampo";
import TarjetasKpi from "../components/TarjetasKpi";
import {
  cambiarApertura,
  cerrarCaja,
  obtenerCajaHoy,
  reabrirCaja,
  SesionVencidaError,
} from "../data/api";
import type { CajaResumen } from "../data/api";
import { fechaCorta, fechaHoraLocal, lempiras, textoDiferencia } from "../data/formato";
import { useNotificaciones } from "../data/notificaciones";
import { tieneRol } from "../data/sesion";

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-white px-4 py-3 outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";
const BOTON =
  "rounded-xl bg-negro-calido px-6 py-3 text-sm font-semibold text-marfil disabled:opacity-40";
const SECCION = "rounded-2xl border border-arena bg-white p-4 shadow-sm";

export default function Caja() {
  const navigate = useNavigate();
  const n = useNotificaciones();
  const esAdmin = tieneRol("Administrador");

  const [resumen, setResumen] = useState<CajaResumen | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [enviando, setEnviando] = useState(false);

  const [apertura, setApertura] = useState("");
  const [contado, setContado] = useState("");
  const [motivo, setMotivo] = useState("");
  const [errApertura, setErrApertura] = useState("");
  const [errContado, setErrContado] = useState("");
  const [errMotivo, setErrMotivo] = useState("");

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
          setErrorCarga("No se pudo cargar la caja de hoy.");
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [navigate]);

  async function ejecutar(
    accion: () => Promise<CajaResumen>,
    alExito: (r: CajaResumen) => void,
    textoFallo: string,
  ) {
    setEnviando(true);
    try {
      const r = await accion();
      setResumen(r);
      setApertura("");
      setContado("");
      setMotivo("");
      alExito(r);
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        navigate("/acceso", { replace: true });
        return;
      }
      n.error(textoFallo, e instanceof Error ? e.message : undefined);
    } finally {
      setEnviando(false);
    }
  }

  function guardarApertura() {
    if (apertura.trim() === "" || Number(apertura) < 0) {
      setErrApertura("Escribe un monto de apertura válido.");
      return;
    }
    const monto = Number(apertura);
    ejecutar(
      () => cambiarApertura(monto),
      () => n.exito("Apertura guardada", `Empiezas el día con ${lempiras(monto)} en efectivo.`),
      "No se pudo guardar la apertura",
    );
  }

  async function cerrar() {
    if (contado.trim() === "" || Number(contado) < 0) {
      setErrContado("Escribe el efectivo contado.");
      return;
    }
    const monto = Number(contado);

    const ok = await n.confirmar({
      titulo: "¿Cerrar la caja de hoy?",
      mensaje: `Efectivo contado: ${lempiras(monto)}. Ya no se podrán registrar ventas hasta que la dueña la reabra.`,
      textoConfirmar: "Sí, cerrar caja",
      tono: "peligro",
    });
    if (!ok) return;

    ejecutar(
      () => cerrarCaja(monto),
      (r) => {
        const mensaje = textoDiferencia(r.diferencia);
        if ((r.diferencia ?? 0) < 0) n.aviso("Caja cerrada con faltante", mensaje);
        else n.exito("Caja cerrada", mensaje);
      },
      "No se pudo cerrar la caja",
    );
  }

  function reabrir() {
    if (motivo.trim().length < 3) {
      setErrMotivo("Escribe el motivo (mínimo 3 letras).");
      return;
    }
    ejecutar(
      () => reabrirCaja(motivo.trim()),
      () => n.exito("Caja reabierta", "Ya se pueden registrar ventas de nuevo."),
      "No se pudo reabrir la caja",
    );
  }

  if (cargando) return <p className="text-sm text-taupe">Cargando caja…</p>;
  if (!resumen)
    return (
      <p role="alert" className="text-sm text-red-700">
        {errorCarga}
      </p>
    );

  const abierta = resumen.estado === "Abierto";
  const sinVentas = resumen.cantidadVentas + resumen.cantidadAnuladas === 0;
  const cuadra = resumen.diferencia === 0;

  return (
    <>
      <CajasPendientes />

      <EncabezadoPagina
        titulo={`Caja del ${fechaCorta(resumen.fecha)}`}
        descripcion="Aquí controlas el dinero del día: con cuánto abriste, lo cobrado en efectivo y por POS y, al final, el efectivo contado para cuadrar la caja."
        derecha={
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
              abierta ? "bg-green-700/10 text-green-800" : "bg-negro-calido text-marfil"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${abierta ? "bg-green-700" : "bg-dorado"}`}
            />
            {abierta ? "Abierta" : "Cerrada"}
          </span>
        }
      />

      <TarjetasKpi
        items={[
          {
            titulo: "Efectivo esperado en caja",
            valor: lempiras(resumen.efectivoEsperado),
            detalle: `Apertura ${lempiras(resumen.montoApertura)} + efectivo cobrado ${lempiras(resumen.totalEfectivo)}`,
            icono: Wallet,
            destacado: true,
          },
          {
            titulo: "Total vendido",
            valor: lempiras(resumen.totalVendido),
            detalle: `${resumen.cantidadVentas} ${resumen.cantidadVentas === 1 ? "venta" : "ventas"}${
              resumen.cantidadAnuladas > 0 ? ` · ${resumen.cantidadAnuladas} anuladas` : ""
            }`,
            icono: Receipt,
          },
          {
            titulo: "Cobrado en efectivo",
            valor: lempiras(resumen.totalEfectivo),
            detalle: "Entra a la gaveta",
            icono: Banknote,
          },
          {
            titulo: "Cobrado por POS",
            valor: lempiras(resumen.totalPos),
            detalle: "No entra a la gaveta",
            icono: CreditCard,
          },
        ]}
      />

      {!abierta && (
        <section
          className={`rounded-2xl border p-4 shadow-sm ${
            cuadra
              ? "border-green-700/30 bg-green-700/5"
              : "border-red-700/30 bg-red-700/5"
          }`}
        >
          <div className="flex items-start gap-3">
            {cuadra ? (
              <CheckCircle2 className="mt-0.5 shrink-0 text-green-800" size={22} />
            ) : (
              <AlertTriangle className="mt-0.5 shrink-0 text-red-700" size={22} />
            )}
            <div className="text-sm">
              <p>
                Efectivo contado: <strong>{lempiras(resumen.efectivoContado ?? 0)}</strong>
              </p>
              {resumen.diferencia !== null && (
                <p className="mt-1 font-semibold">{textoDiferencia(resumen.diferencia)}</p>
              )}
              {resumen.cerradoEn && (
                <p className="mt-1 text-taupe">Cerrada el {fechaHoraLocal(resumen.cerradoEn)}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {abierta && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className={SECCION}>
            <h2 className="flex items-center gap-2 font-titulo text-xl">
              <Coins size={20} className="text-dorado" />
              Apertura de caja
            </h2>
            <p className="mt-1 text-sm text-taupe">
              El efectivo con el que empieza la gaveta. Solo se puede cambiar antes de la primera
              venta del día.
            </p>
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
                  onChange={(e) => {
                    setApertura(e.target.value);
                    setErrApertura("");
                  }}
                  className={CAMPO}
                />
                <ErrorCampo texto={errApertura} />
                <button onClick={guardarApertura} disabled={enviando} className={BOTON}>
                  {enviando ? "Guardando…" : "Guardar apertura"}
                </button>
              </>
            ) : (
              <p className="mt-3 rounded-xl bg-marfil p-3 text-sm text-taupe">
                Ya hay ventas hoy, la apertura no se puede cambiar.
              </p>
            )}
          </section>

          <section className={SECCION}>
            <h2 className="flex items-center gap-2 font-titulo text-xl">
              <Lock size={20} className="text-dorado" />
              Cerrar caja
            </h2>
            <p className="mt-1 text-sm text-taupe">
              Al terminar el día, cuenta el efectivo de la gaveta y escríbelo aquí. El sistema lo
              compara con lo esperado y te dice si sobra o falta.
            </p>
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
              onChange={(e) => {
                setContado(e.target.value);
                setErrContado("");
              }}
              className={CAMPO}
            />
            <ErrorCampo texto={errContado} />
            <button onClick={cerrar} disabled={enviando} className={BOTON}>
              {enviando ? "Cerrando…" : "Cerrar caja"}
            </button>
          </section>
        </div>
      )}

      {!abierta && (
        <section className={`mt-4 ${SECCION}`}>
          <h2 className="flex items-center gap-2 font-titulo text-xl">
            <RotateCcw size={20} className="text-dorado" />
            Reabrir caja
          </h2>
          <p className="mt-1 text-sm text-taupe">
            Si hubo un error en el cierre, la dueña puede reabrirla. Queda registrado el motivo.
          </p>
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
                onChange={(e) => {
                  setMotivo(e.target.value);
                  setErrMotivo("");
                }}
                className={CAMPO}
              />
              <ErrorCampo texto={errMotivo} />
              <button onClick={reabrir} disabled={enviando} className={BOTON}>
                {enviando ? "Reabriendo…" : "Reabrir caja"}
              </button>
            </>
          ) : (
            <p className="mt-3 rounded-xl bg-marfil p-3 text-sm text-taupe">
              Solo la dueña puede reabrir la caja.
            </p>
          )}
        </section>
      )}
    </>
  );
}