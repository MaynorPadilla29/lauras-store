import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PaginaReporte from "../components/PaginaReporte";
import TarjetasResumen from "../components/TarjetasResumen";
import { obtenerVentasMes, SesionVencidaError } from "../data/api";
import type { VentasMes } from "../data/api";
import { TD, TD_TOTAL, TDN, TH, THN } from "../data/estiloReporte";
import { fechaHoraLocal, lempiras, mesActual } from "../data/formato";

const ETIQUETA_PAGO = { Efectivo: "Efectivo", Pos: "POS", Mixto: "Mixto" } as const;

export default function ReporteVentasMes() {
  const navigate = useNavigate();
  const [mes, setMes] = useState(mesActual);
  const [datos, setDatos] = useState<VentasMes | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  function cambiarMes(nuevo: string) {
    setCargando(true);
    setError("");
    setMes(nuevo);
  }

  useEffect(() => {
    let vigente = true;

    obtenerVentasMes(mes)
      .then((d) => {
        if (vigente) setDatos(d);
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { replace: true });
        } else if (vigente) {
          setError("No se pudo cargar el detalle de ventas.");
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [mes, navigate]);

  return (
    <PaginaReporte
      titulo="Detalle de ventas"
      descripcion="Todas las ventas del mes, una por una, con su forma de pago."
      mes={mes}
      onCambioMes={cambiarMes}
      cargando={cargando}
      error={error}
    >
      {datos &&
        (() => {
          const filas = datos.ventas;

          return (
            <>
              <TarjetasResumen
                items={[
                  { titulo: "Total vendido", valor: lempiras(datos.totalVendido) },
                  { titulo: "En efectivo", valor: lempiras(datos.totalEfectivo) },
                  { titulo: "En POS", valor: lempiras(datos.totalPos) },
                  {
                    titulo: "Ventas",
                    valor: `${datos.cantidadEmitidas}${
                      datos.cantidadAnuladas > 0 ? ` (+${datos.cantidadAnuladas} anuladas)` : ""
                    }`,
                  },
                ]}
              />

              {filas.length === 0 ? (
                <p className="text-sm text-taupe">No hay ventas registradas en este mes.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className={TH}>Ticket</th>
                        <th className={TH}>Fecha y hora</th>
                        <th className={TH}>Cajero</th>
                        <th className={TH}>Pago</th>
                        <th className={THN}>Efectivo</th>
                        <th className={THN}>POS</th>
                        <th className={THN}>Total</th>
                        <th className={TH}>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filas.map((v, i) => {
                        const anulada = v.estado === "Anulada";
                        const tono = anulada ? "text-taupe line-through" : "";
                        return (
                          <tr key={`${v.id}-${i}`}>
                            <td className={`${TD} font-medium ${tono}`}>{v.numeroTicket ?? "—"}</td>
                            <td className={`${TD} ${tono}`}>{fechaHoraLocal(v.fechaHora)}</td>
                            <td className={`${TD} ${tono}`}>{v.cajero}</td>
                            <td className={`${TD} ${tono}`}>{ETIQUETA_PAGO[v.metodoPago]}</td>
                            <td className={`${TDN} ${tono}`}>{lempiras(v.montoEfectivo)}</td>
                            <td className={`${TDN} ${tono}`}>{lempiras(v.montoPos)}</td>
                            <td className={`${TDN} font-semibold ${tono}`}>{lempiras(v.total)}</td>
                            <td className={`${TD} ${anulada ? "font-semibold text-red-700" : ""}`}>
                              {anulada ? "Anulada" : "Emitida"}
                            </td>
                          </tr>
                        );
                      })}
                      <tr>
                        <td className={TD_TOTAL} colSpan={4}>
                          Totales ({datos.cantidadEmitidas} ventas emitidas)
                        </td>
                        <td className={`${TD_TOTAL} text-right`}>{lempiras(datos.totalEfectivo)}</td>
                        <td className={`${TD_TOTAL} text-right`}>{lempiras(datos.totalPos)}</td>
                        <td className={`${TD_TOTAL} text-right`}>{lempiras(datos.totalVendido)}</td>
                        <td className={TD_TOTAL} />
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </>
          );
        })()}
    </PaginaReporte>
  );
}