import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PaginaReporte from "../components/PaginaReporte";
import TarjetasResumen from "../components/TarjetasResumen";
import { obtenerAnulaciones, SesionVencidaError } from "../data/api";
import type { Anulaciones } from "../data/api";
import { TD, TD_TOTAL, TDN, TH, THN } from "../data/estiloReporte";
import { fechaHoraLocal, lempiras, mesActual } from "../data/formato";

const ETIQUETA_ACCION: Record<string, string> = {
  CambiarApertura: "Cambio de apertura de caja",
  CerrarCaja: "Cierre de caja",
  CerrarCajaTardia: "Cierre tardío de caja",
  ReabrirCaja: "Reapertura de caja",
  CrearUsuario: "Usuario creado",
  ActualizarUsuario: "Usuario actualizado",
  RestablecerPassword: "Contraseña restablecida",
  CambiarPassword: "Cambio de contraseña",
  LoginFallido: "Inicio de sesión fallido",
};

function etiquetaAccion(accion: string) {
  if (ETIQUETA_ACCION[accion]) return ETIQUETA_ACCION[accion];
  const texto = accion.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const TITULO_SECCION = "mb-2 mt-6 font-titulo text-lg";

export default function ReporteAnulaciones() {
  const navigate = useNavigate();
  const [mes, setMes] = useState(mesActual);
  const [datos, setDatos] = useState<Anulaciones | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  function cambiarMes(nuevo: string) {
    setCargando(true);
    setError("");
    setMes(nuevo);
  }

  useEffect(() => {
    let vigente = true;

    obtenerAnulaciones(mes)
      .then((d) => {
        if (vigente) setDatos(d);
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { replace: true });
        } else if (vigente) {
          setError("No se pudo cargar el reporte de anulaciones.");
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
      titulo="Anulaciones y auditoría"
      descripcion="Ventas anuladas y acciones importantes registradas en el sistema."
      mes={mes}
      onCambioMes={cambiarMes}
      cargando={cargando}
      error={error}
    >
      {datos &&
        (() => {
          const montoAnulado = datos.ventasAnuladas.reduce((s, v) => s + v.total, 0);
          const loginsFallidos = datos.acciones.filter((a) => a.accion === "LoginFallido").length;

          return (
            <>
              <TarjetasResumen
                items={[
                  { titulo: "Ventas anuladas", valor: String(datos.ventasAnuladas.length) },
                  { titulo: "Monto anulado", valor: lempiras(montoAnulado) },
                  {
                    titulo: "Acciones registradas",
                    valor: String(datos.acciones.length - loginsFallidos),
                  },
                  {
                    titulo: "Inicios fallidos",
                    valor: String(loginsFallidos),
                    tono: loginsFallidos > 0 ? "malo" : undefined,
                  },
                ]}
              />

              <h2 className={TITULO_SECCION} style={{ breakAfter: "avoid" }}>
                Ventas anuladas
              </h2>
              {datos.ventasAnuladas.length === 0 ? (
                <p className="text-sm text-taupe">No hubo ventas anuladas en este mes.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className={TH}>Ticket</th>
                        <th className={TH}>Fecha de venta</th>
                        <th className={THN}>Total</th>
                        <th className={TH}>Anulada por</th>
                        <th className={TH}>Anulada el</th>
                        <th className={TH}>Motivo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {datos.ventasAnuladas.map((v, i) => (
                        <tr key={`${v.numeroTicket}-${i}`}>
                          <td className={`${TD} font-medium`}>{v.numeroTicket ?? "—"}</td>
                          <td className={TD}>{fechaHoraLocal(v.fechaVenta)}</td>
                          <td className={TDN}>{lempiras(v.total)}</td>
                          <td className={TD}>{v.anuladaPor}</td>
                          <td className={TD}>{v.anuladaEn ? fechaHoraLocal(v.anuladaEn) : "—"}</td>
                          <td className={`${TD} break-words`}>{v.motivo ?? "—"}</td>
                        </tr>
                      ))}
                      <tr>
                        <td className={TD_TOTAL}>Total anulado</td>
                        <td className={TD_TOTAL} />
                        <td className={`${TD_TOTAL} text-right`}>{lempiras(montoAnulado)}</td>
                        <td className={TD_TOTAL} colSpan={3} />
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              <h2 className={TITULO_SECCION} style={{ breakAfter: "avoid" }}>
                Registro de acciones
              </h2>
              {datos.acciones.length === 0 ? (
                <p className="text-sm text-taupe">No hay acciones registradas en este mes.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className={TH}>Fecha y hora</th>
                        <th className={TH}>Usuario</th>
                        <th className={TH}>Acción</th>
                        <th className={TH}>Detalle</th>
                      </tr>
                    </thead>
                    <tbody>
                      {datos.acciones.map((a, i) => (
                        <tr key={`${a.fecha}-${i}`}>
                          <td className={`${TD} whitespace-nowrap`}>{fechaHoraLocal(a.fecha)}</td>
                          <td className={TD}>{a.usuario}</td>
                          <td
                            className={`${TD} font-medium ${
                              a.accion === "LoginFallido" ? "text-red-700" : ""
                            }`}
                          >
                            {etiquetaAccion(a.accion)}
                          </td>
                          <td className={`${TD} break-words`}>{a.detalle ?? "—"}</td>
                        </tr>
                      ))}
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