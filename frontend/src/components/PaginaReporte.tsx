import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import logo from "../assets/logo-principal.png";
import isotipo from "../assets/logo-isotipo.png";
import { fechaHoraLocal, nombreMes } from "../data/formato";
import { NEGOCIO } from "../data/negocio";
import { obtenerSesion } from "../data/sesion";
import SelectorMes from "./SelectorMes";

interface Props {
  titulo: string;
  descripcion: string;
  mes: string;
  onCambioMes: (mes: string) => void;
  cargando: boolean;
  error: string;
  children: ReactNode;
}

function Cabecera({
  titulo,
  periodo,
  generado,
  por,
}: {
  titulo: string;
  periodo: string;
  generado: string;
  por: string;
}) {
  return (
    <header className="evitar-corte mb-5 border-b-2 border-dorado pb-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={logo} alt="" className="h-16 w-auto object-contain" />
          <div className="leading-snug">
            <p className="font-titulo text-xl">{NEGOCIO.nombre}</p>
            <p className="text-xs text-taupe">{NEGOCIO.direccion}</p>
            <p className="text-xs text-taupe">Tel. {NEGOCIO.telefono}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-[0.2em] text-taupe">Reporte</p>
          <p className="font-titulo text-2xl leading-tight">{titulo}</p>
          <p className="text-sm">Período: {periodo}</p>
        </div>
      </div>
      <p className="mt-3 text-[11px] text-taupe">
        Generado el {fechaHoraLocal(generado)} por {por}
      </p>
    </header>
  );
}

export default function PaginaReporte({
  titulo,
  descripcion,
  mes,
  onCambioMes,
  cargando,
  error,
  children,
}: Props) {
  const [imprimiendo, setImprimiendo] = useState(false);
  const [generado, setGenerado] = useState(() => new Date().toISOString());

  const periodo = nombreMes(mes);
  const por = obtenerSesion()?.nombre ?? "";

  useEffect(() => {
    let temporizador: number | undefined;
    const terminar = () => setImprimiendo(false);

    if (imprimiendo) {
      document.documentElement.style.setProperty(
        "--reporte-pie",
        JSON.stringify(`${NEGOCIO.nombre} · ${titulo} · ${periodo}`),
      );
      window.addEventListener("afterprint", terminar, { once: true });
      temporizador = window.setTimeout(() => window.print(), 200);
    }

    return () => {
      window.clearTimeout(temporizador);
      window.removeEventListener("afterprint", terminar);
      document.documentElement.style.removeProperty("--reporte-pie");
    };
  }, [imprimiendo, titulo, periodo]);

  function imprimir() {
    setGenerado(new Date().toISOString());
    setImprimiendo(true);
  }

  const contenido = (
    <>
      <Cabecera titulo={titulo} periodo={periodo} generado={generado} por={por} />
      {children}
      <p className="mt-6 text-center text-[10px] uppercase tracking-[0.2em] text-taupe">
        — Fin del reporte —
      </p>
    </>
  );

  return (
    <>
      <div className="mb-4">
        <h1 className="font-titulo text-3xl">{titulo}</h1>
        <p className="text-sm text-taupe">{descripcion}</p>
      </div>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <SelectorMes valor={mes} onCambio={onCambioMes} />
        <button
          onClick={imprimir}
          disabled={cargando || !!error || imprimiendo}
          className="rounded-lg bg-negro-calido px-4 py-2 text-sm font-semibold text-marfil disabled:opacity-40"
        >
          Imprimir / guardar PDF
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {cargando && <p className="text-sm text-taupe">Cargando reporte…</p>}

      {!cargando && !error && (
        <div className="mx-auto w-full max-w-[216mm] border border-arena bg-white p-4 shadow-sm sm:p-8">
          {contenido}
        </div>
      )}

      {imprimiendo &&
        createPortal(
          <div id="reporte-impresion">
            <img src={isotipo} alt="" className="marca-agua" />
            {contenido}
          </div>,
          document.body,
        )}
    </>
  );
}