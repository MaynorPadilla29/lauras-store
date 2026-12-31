import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import PaginaReporte from "../components/PaginaReporte";
import TarjetasResumen from "../components/TarjetasResumen";
import { obtenerResumenVentas, SesionVencidaError } from "../data/api";
import type { ResumenVentas } from "../data/api";
import { fechaCorta, lempiras, mesActual } from "../data/formato";

const TICK = { fontSize: 11, fill: "#6E6355" };

function porcentaje(parte: number, total: number) {
  return total > 0 ? Math.round((parte / total) * 100) : 0;
}

export default function ReporteResumenVentas() {
  const navigate = useNavigate();
  const [mes, setMes] = useState(mesActual);
  const [datos, setDatos] = useState<ResumenVentas | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  function cambiarMes(nuevo: string) {
    setCargando(true);
    setError("");
    setMes(nuevo);
  }

  useEffect(() => {
    let vigente = true;

    obtenerResumenVentas(mes)
      .then((d) => {
        if (vigente) setDatos(d);
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { replace: true });
        } else if (vigente) {
          setError("No se pudo cargar el resumen de ventas.");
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
      titulo="Resumen de ventas"
      descripcion="Cuánto se vendió en el mes y cuánto fue en efectivo y en POS."
      mes={mes}
      onCambioMes={cambiarMes}
      cargando={cargando}
      error={error}
    >
      {datos &&
        (() => {
          const grafico = datos.dias.map((d) => ({
            dia: Number(d.fecha.slice(8)),
            Efectivo: d.efectivo,
            POS: d.pos,
          }));
          const diasConVentas = datos.dias.filter((d) => d.cantidad > 0).length;
          const mejor = datos.dias.reduce(
            (a, d) => (d.total > a.total ? d : a),
            datos.dias[0],
          );

          return (
            <>
              <TarjetasResumen
                items={[
                  { titulo: "Total vendido", valor: lempiras(datos.totalVendido) },
                  {
                    titulo: `En efectivo (${porcentaje(datos.totalEfectivo, datos.totalVendido)}%)`,
                    valor: lempiras(datos.totalEfectivo),
                  },
                  {
                    titulo: `En POS (${porcentaje(datos.totalPos, datos.totalVendido)}%)`,
                    valor: lempiras(datos.totalPos),
                  },
                  { titulo: "Ticket promedio", valor: lempiras(datos.ticketPromedio) },
                ]}
              />

              {datos.totalVendido === 0 ? (
                <p className="text-sm text-taupe">No hay ventas registradas en este mes.</p>
              ) : (
                <div className="evitar-corte">
                  <h2 className="mb-2 font-titulo text-lg">Ventas por día</h2>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={grafico} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7D9C2" vertical={false} />
                      <XAxis dataKey="dia" tick={TICK} />
                      <YAxis tick={TICK} width={60} tickFormatter={(v) => `L${v}`} />
                      <Tooltip
                        formatter={(valor) => lempiras(Number(valor))}
                        labelFormatter={(dia) => `Día ${dia}`}
                      />
                      <Legend />
                      <Bar dataKey="Efectivo" stackId="ventas" fill="#B49A5A" isAnimationActive={false} />
                      <Bar dataKey="POS" stackId="ventas" fill="#29251F" isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>

                  <p className="mt-3 text-xs text-taupe">
                    {datos.cantidadVentas} ventas en {diasConVentas} días con movimiento
                    {datos.cantidadAnuladas > 0 && ` · ${datos.cantidadAnuladas} anuladas (no cuentan)`}
                    {mejor.total > 0 &&
                      ` · Mejor día: ${fechaCorta(mejor.fecha)} con ${lempiras(mejor.total)}`}
                  </p>
                </div>
              )}
            </>
          );
        })()}
    </PaginaReporte>
  );
}