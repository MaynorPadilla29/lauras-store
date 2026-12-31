import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  cerrarCajaPendiente,
  obtenerCajasPendientes,
  SesionVencidaError,
} from "../data/api";
import type { CajaResumen } from "../data/api";
import { fechaCorta, lempiras, textoDiferencia } from "../data/formato";
import { useNotificaciones } from "../data/notificaciones";
import { tieneRol } from "../data/sesion";

export default function CajasPendientes() {
  const navigate = useNavigate();
  const n = useNotificaciones();
  const esAdmin = tieneRol("Administrador");

  const [pendientes, setPendientes] = useState<CajaResumen[]>([]);
  const [contados, setContados] = useState<Record<string, string>>({});
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [version, setVersion] = useState(0);
  const [enviando, setEnviando] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    obtenerCajasPendientes()
      .then((lista) => {
        if (activo) setPendientes(lista);
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) navigate("/acceso", { replace: true });
      });

    return () => {
      activo = false;
    };
  }, [navigate, version]);

  async function cerrar(c: CajaResumen) {
    const valor = contados[c.fecha] ?? "";
    if (valor.trim() === "" || Number(valor) < 0) {
      setErrores({ ...errores, [c.fecha]: "Escribe el efectivo contado." });
      return;
    }
    const monto = Number(valor);
    const fecha = fechaCorta(c.fecha);

    const ok = await n.confirmar({
      titulo: `¿Cerrar la caja del ${fecha}?`,
      mensaje: `Se registrará un efectivo contado de ${lempiras(monto)}. Compara con lo esperado: ${lempiras(c.efectivoEsperado)}.`,
      textoConfirmar: "Sí, cerrar caja",
    });
    if (!ok) return;

    setEnviando(c.fecha);
    try {
      const cerrada = await cerrarCajaPendiente(c.fecha, monto);
      const mensaje = textoDiferencia(cerrada.diferencia);
      if ((cerrada.diferencia ?? 0) < 0) n.aviso(`Caja del ${fecha} cerrada con faltante`, mensaje);
      else n.exito(`Caja del ${fecha} cerrada`, mensaje);
      setVersion((v) => v + 1);
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        navigate("/acceso", { replace: true });
        return;
      }
      n.error("No se pudo cerrar la caja", e instanceof Error ? e.message : undefined);
    } finally {
      setEnviando(null);
    }
  }

  if (pendientes.length === 0) return null;

  return (
    <section className="mb-6 rounded-2xl border border-red-300 bg-red-50 p-4">
      <h2 className="font-titulo text-xl text-red-800">Cajas sin cerrar</h2>
      <p className="mt-1 text-sm text-red-900">
        {esAdmin
          ? "Quedaron días anteriores sin cerrar. Escribe el efectivo que se contó ese día para cerrarlos."
          : "Quedaron días anteriores sin cerrar. Avisa a la dueña para que los cierre."}
      </p>

      <ul className="mt-3 space-y-3">
        {pendientes.map((c) => (
          <li key={c.fecha} className="rounded-xl bg-white/70 p-3">
            <p className="font-semibold">Caja del {fechaCorta(c.fecha)}</p>
            <p className="text-sm text-taupe">
              {c.cantidadVentas} ventas · Vendido {lempiras(c.totalVendido)} · Efectivo esperado{" "}
              {lempiras(c.efectivoEsperado)}
            </p>

            {esAdmin && (
              <div className="mt-2 max-w-xs">
                <label htmlFor={`cont-${c.fecha}`} className="block text-xs text-taupe">
                  Efectivo contado (L)
                </label>
                <input
                  id={`cont-${c.fecha}`}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={contados[c.fecha] ?? ""}
                  onChange={(e) => {
                    setContados({ ...contados, [c.fecha]: e.target.value });
                    setErrores({ ...errores, [c.fecha]: "" });
                  }}
                  className="mt-1 w-full rounded-xl border border-arena bg-white px-3 py-2 text-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20"
                />
                <p role="alert" className="mt-1 min-h-5 text-right text-xs text-red-700">
                  {errores[c.fecha] ?? ""}
                </p>
                <button
                  onClick={() => cerrar(c)}
                  disabled={enviando !== null}
                  className="rounded-lg bg-negro-calido px-4 py-2 text-sm font-semibold text-marfil disabled:opacity-40"
                >
                  {enviando === c.fecha ? "Cerrando…" : "Cerrar esta caja"}
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}