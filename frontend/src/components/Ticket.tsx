import { createPortal } from "react-dom";
import { NEGOCIO } from "../data/negocio";
import { fechaHoraLocal, lempirasTicket } from "../data/formato";
import type { VentaCreada } from "../data/api";

interface Props {
  venta: VentaCreada;
  onCerrar: () => void;
}

const ETIQUETA_PAGO = { Efectivo: "Efectivo", Pos: "POS", Mixto: "Mixto" } as const;

function Fila({ texto, valor, fuerte }: { texto: string; valor: string; fuerte?: boolean }) {
  return (
    <div className={`flex justify-between gap-2 ${fuerte ? "text-sm font-bold" : ""}`}>
      <span>{texto}</span>
      <span>{valor}</span>
    </div>
  );
}

export default function Ticket({ venta, onCerrar }: Props) {
  return createPortal(
    <div className="ticket-modal fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
      <div className="ticket-contenedor w-full max-w-sm rounded-2xl bg-marfil p-4">
        <div
          id="ticket-impresion"
          className="mx-auto w-full bg-white p-4 font-mono text-xs text-black"
        >
          <p className="text-center text-sm font-bold">{NEGOCIO.nombre}</p>
          <p className="text-center">{NEGOCIO.direccion}</p>
          <p className="text-center">Tel. {NEGOCIO.telefono}</p>

          <hr className="my-2 border-dashed border-black" />
          <p>
            Ticket: <strong>{venta.numeroTicket}</strong>
          </p>
          <p>{fechaHoraLocal(venta.fechaHora)}</p>
          <hr className="my-2 border-dashed border-black" />

          {venta.lineas.map((l, i) => (
            <Fila
              key={i}
              texto={`${l.cantidad} × ${l.tipo} ${lempirasTicket(l.precioUnitario)}`}
              valor={lempirasTicket(l.subtotal)}
            />
          ))}

          <hr className="my-2 border-dashed border-black" />
          <Fila texto="TOTAL" valor={lempirasTicket(venta.total)} fuerte />
          <p className="mt-1">Pago: {ETIQUETA_PAGO[venta.metodoPago]}</p>
          {venta.montoPos > 0 && (
            <Fila texto="Pagado con POS" valor={lempirasTicket(venta.montoPos)} />
          )}
          {venta.montoEfectivo > 0 && (
            <>
              <Fila texto="Efectivo recibido" valor={lempirasTicket(venta.efectivoRecibido)} />
              <Fila texto="Cambio" valor={lempirasTicket(venta.cambio)} />
            </>
          )}

          <hr className="my-2 border-dashed border-black" />
          <p className="text-center">¡Gracias por su compra!</p>
          <p className="text-center text-[10px]">
            Ticket interno · Documento sin validez fiscal
          </p>
        </div>

        <div className="ticket-acciones mt-4 grid grid-cols-2 gap-2">
          <button onClick={onCerrar} className="rounded-xl bg-arena py-3 text-sm">
            Cerrar
          </button>
          <button
            onClick={() => window.print()}
            className="rounded-xl bg-negro-calido py-3 text-sm font-semibold text-marfil"
          >
            Imprimir
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}