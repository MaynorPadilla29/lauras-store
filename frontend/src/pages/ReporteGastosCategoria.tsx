import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import PaginaReporte from "../components/PaginaReporte";
import { obtenerGastosCategoria, SesionVencidaError } from "../data/api";
import type { GastosCategoria } from "../data/api";
import { COLOR_CATEGORIA, TD, TD_TOTAL, TDN, TH, THN } from "../data/estiloReporte";
import { lempiras, mesActual } from "../data/formato";
import { etiquetaCategoria } from "../data/gastos";

export default function ReporteGastosCategoria() {
  const navigate = useNavigate();
  const [mes, setMes] = useState(mesActual);
  const [datos, setDatos] = useState<GastosCategoria | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  function cambiarMes(nuevo: string) {
    setCargando(true);
    setError("");
    setMes(nuevo);
  }

  useEffect(() => {
    let vigente = true;

    obtenerGastosCategoria(mes)
      .then((d) => {
        if (vigente) setDatos(d);
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { replace: true });
        } else if (vigente) {
          setError("No se pudo cargar el reporte de gastos.");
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
      titulo="Gastos por categoría"
      descripcion="En qué se fue el dinero del mes. No incluye gastos anulados."
      mes={mes}
      onCambioMes={cambiarMes}
      cargando={cargando}
      error={error}
    >
      {datos &&
        (datos.categorias.length === 0 ? (
          <p className="text-sm text-taupe">No hay gastos registrados en este mes.</p>
        ) : (
          <div className="evitar-corte grid items-center gap-6 sm:grid-cols-2">
            <div className="relative h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={datos.categorias.map((c) => ({
                      nombre: etiquetaCategoria(c.categoria),
                      total: c.total,
                      categoria: c.categoria,
                    }))}
                    dataKey="total"
                    nameKey="nombre"
                    innerRadius="60%"
                    outerRadius="92%"
                    paddingAngle={1}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {datos.categorias.map((c) => (
                      <Cell key={c.categoria} fill={COLOR_CATEGORIA[c.categoria]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(valor) => lempiras(Number(valor))} />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[11px] uppercase tracking-wide text-taupe">Total</p>
                <p className="font-titulo text-lg">{lempiras(datos.totalGeneral)}</p>
              </div>
            </div>

            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={TH}>Categoría</th>
                  <th className={THN}>Gastos</th>
                  <th className={THN}>Monto</th>
                  <th className={THN}>%</th>
                </tr>
              </thead>
              <tbody>
                {datos.categorias.map((c) => (
                  <tr key={c.categoria}>
                    <td className={TD}>
                      <span
                        className="mr-2 inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: COLOR_CATEGORIA[c.categoria] }}
                      />
                      {etiquetaCategoria(c.categoria)}
                    </td>
                    <td className={TDN}>{c.cantidad}</td>
                    <td className={TDN}>{lempiras(c.total)}</td>
                    <td className={TDN}>{c.porcentaje}%</td>
                  </tr>
                ))}
                <tr>
                  <td className={TD_TOTAL}>Total</td>
                  <td className={`${TD_TOTAL} text-right`}>
                    {datos.categorias.reduce((s, c) => s + c.cantidad, 0)}
                  </td>
                  <td className={`${TD_TOTAL} text-right`}>{lempiras(datos.totalGeneral)}</td>
                  <td className={TD_TOTAL} />
                </tr>
              </tbody>
            </table>
          </div>
        ))}
    </PaginaReporte>
  );
}