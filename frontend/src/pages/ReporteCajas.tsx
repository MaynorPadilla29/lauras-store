import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PaginaReporte from "../components/PaginaReporte";
import TarjetasResumen from "../components/TarjetasResumen";
import { obtenerHistorialCajas, SesionVencidaError } from "../data/api";
import type { CajaDia, HistorialCajas } from "../data/api";
import { TD, TD_TOTAL, TDN, TH, THN } from "../data/estiloReporte";
import { fechaCorta, lempiras, mesActual } from "../data/formato";

function diaSemana(fecha: string) {
  return new Date(`${fecha}T12:00:00`).toLocaleDateString("es-HN", { weekday: "short" });
}

function textoDiferencia(c: CajaDia) {
  if (c.diferencia === null) return { texto: "Abierta", clase: "text-taupe" };
  if (c.diferencia === 0) return { texto: "Cuadrada", clase: "text-green-800" };
  if (c.diferencia > 0) return { texto: `Sobra ${lempiras(c.diferencia)}`, clase: "text-green-800" };
  return { texto: `Falta ${lempiras(-c.diferencia)}`, clase: "text-red-700" };
}

export default function ReporteCajas() {
  const navigate = useNavigate();
  const [mes, setMes] = useState(mesActual);
  const [datos, setDatos] = useState<HistorialCajas | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  function cambiarMes(nuevo: string) {
    setCargando(true);
    setError("");
    setMes(nuevo);
  }

  useEffect(() => {
    let vigente = true;

    obtenerHistorialCajas(mes)
      .then((d) => {
        if (vigente) setDatos(d);
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { replace: true });
        } else if (vigente) {
          setError("No se pudo cargar el historial de cajas.");
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [mes, navigate]);

  const neto = datos ? datos.totalSobrante - datos.totalFaltante : 0;

  return (
    <PaginaReporte
      titulo="Historial de cajas"
      descripcion="Apertura, efectivo esperado, efectivo contado y diferencia de cada día."
      mes={mes}
      onCambioMes={cambiarMes}
      cargando={cargando}
      error={error}
    >
      {datos && (
        <>
          <TarjetasResumen
            items={[
              { titulo: "Días con caja", valor: String(datos.totalDias) },
              { titulo: "Cajas abiertas", valor: String(datos.diasAbiertos) },
              { titulo: "Sobrante", valor: lempiras(datos.totalSobrante), tono: "bueno" },
              {
                titulo: "Faltante",
                valor: lempiras(datos.totalFaltante),
                tono: datos.totalFaltante > 0 ? "malo" : undefined,
              },
            ]}
          />

          {datos.cajas.length === 0 ? (
            <p className="text-sm text-taupe">No hay cajas registradas en este mes.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className={TH}>Fecha</th>
                    <th className={THN}>Ventas</th>
                    <th className={THN}>Apertura</th>
                    <th className={THN}>Efectivo cobrado</th>
                    <th className={THN}>Esperado</th>
                    <th className={THN}>Contado</th>
                    <th className={TH}>Diferencia</th>
                    <th className={TH}>Cerró</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.cajas.map((c) => {
                    const dif = textoDiferencia(c);
                    return (
                      <tr key={c.fecha}>
                        <td className={TD}>
                          <span className="capitalize">{diaSemana(c.fecha)}</span>{" "}
                          {fechaCorta(c.fecha)}
                        </td>
                        <td className={TDN}>{c.ventasEmitidas}</td>
                        <td className={TDN}>{lempiras(c.montoApertura)}</td>
                        <td className={TDN}>{lempiras(c.efectivoCobrado)}</td>
                        <td className={TDN}>{lempiras(c.efectivoEsperado)}</td>
                        <td className={TDN}>
                          {c.efectivoContado === null ? "—" : lempiras(c.efectivoContado)}
                        </td>
                        <td className={`${TD} font-semibold ${dif.clase}`}>{dif.texto}</td>
                        <td className={TD}>{c.cerradoPor ?? "—"}</td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td className={TD_TOTAL}>Totales del mes</td>
                    <td className={`${TD_TOTAL} text-right`}>
                      {datos.cajas.reduce((s, c) => s + c.ventasEmitidas, 0)}
                    </td>
                    <td className={TD_TOTAL} />
                    <td className={`${TD_TOTAL} text-right`}>
                      {lempiras(datos.cajas.reduce((s, c) => s + c.efectivoCobrado, 0))}
                    </td>
                    <td className={TD_TOTAL} />
                    <td className={TD_TOTAL} />
                    <td className={TD_TOTAL} colSpan={2}>
                      Diferencia neta: {neto === 0 ? "L 0" : neto > 0 ? `Sobra ${lempiras(neto)}` : `Falta ${lempiras(-neto)}`}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </PaginaReporte>
  );
}