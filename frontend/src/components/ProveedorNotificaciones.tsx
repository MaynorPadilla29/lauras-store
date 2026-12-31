import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";
import { ContextoNotificaciones } from "../data/notificaciones";
import type {
  Notificador,
  OpcionesConfirmar,
  TipoNotificacion,
} from "../data/notificaciones";

interface Item {
  id: number;
  tipo: TipoNotificacion;
  titulo: string;
  detalle?: string;
}

interface Confirmacion {
  opciones: OpcionesConfirmar;
  resolver: (valor: boolean) => void;
}

const MAXIMO = 4;

const DURACION: Record<TipoNotificacion, number> = {
  exito: 4000,
  info: 5000,
  aviso: 6500,
  error: 8000,
};

const ESTILOS = {
  exito: {
    icono: CircleCheck,
    barra: "bg-green-700",
    color: "text-green-700",
    fondo: "bg-green-700/10",
  },
  error: {
    icono: CircleX,
    barra: "bg-red-700",
    color: "text-red-700",
    fondo: "bg-red-700/10",
  },
  aviso: {
    icono: TriangleAlert,
    barra: "bg-dorado",
    color: "text-dorado",
    fondo: "bg-dorado/15",
  },
  info: {
    icono: Info,
    barra: "bg-taupe",
    color: "text-taupe",
    fondo: "bg-taupe/10",
  },
} as const;

function Tarjeta({
  item,
  onCerrar,
}: {
  item: Item;
  onCerrar: (id: number) => void;
}) {
  const [pausado, setPausado] = useState(false);
  const estilo = ESTILOS[item.tipo];
  const Icono = estilo.icono;

  useEffect(() => {
    let temporizador: number | undefined;
    if (!pausado) {
      temporizador = window.setTimeout(
        () => onCerrar(item.id),
        DURACION[item.tipo],
      );
    }
    return () => window.clearTimeout(temporizador);
  }, [pausado, item.id, item.tipo, onCerrar]);

  return (
    <div
      role={item.tipo === "error" ? "alert" : "status"}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      className="notificacion-entra pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border border-dorado/100 bg-marfil py-3 pl-4 pr-2 shadow-lg shadow-dorado/20"
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${estilo.barra}`} />
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${estilo.fondo} ${estilo.color}`}
      >
        <Icono size={18} strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug">{item.titulo}</p>
        {item.detalle && (
          <p className="mt-0.5 text-xs text-taupe">{item.detalle}</p>
        )}
      </div>
      <button
        onClick={() => onCerrar(item.id)}
        aria-label="Cerrar notificación"
        className="rounded-full p-1 text-taupe transition hover:bg-arena"
      >
        <X size={16} />
      </button>
    </div>
  );
}

function Dialogo({
  confirmacion,
  onResponder,
}: {
  confirmacion: Confirmacion;
  onResponder: (valor: boolean) => void;
}) {
  const { opciones } = confirmacion;
  const peligro = opciones.tono === "peligro";
  const idTitulo = useId();

  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") onResponder(false);
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [onResponder]);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center bg-negro-calido/50 p-4 sm:items-center"
      onClick={() => onResponder(false)}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        onClick={(e) => e.stopPropagation()}
        className="dialogo-entra w-full max-w-sm rounded-2xl border border-dorado/100 bg-marfil p-5 shadow-xl shadow-dorado/20"
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              peligro
                ? "bg-red-700/10 text-red-700"
                : "bg-dorado/15 text-dorado"
            }`}
          >
            {peligro ? <TriangleAlert size={20} /> : <Info size={20} />}
          </span>
          <div>
            <h2 id={idTitulo} className="font-titulo text-xl leading-tight">
              {opciones.titulo}
            </h2>
            {opciones.mensaje && (
              <p className="mt-1 text-sm text-taupe">{opciones.mensaje}</p>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            autoFocus={peligro}
            onClick={() => onResponder(false)}
            className="rounded-xl bg-arena px-5 py-2.5 text-sm"
          >
            {opciones.textoCancelar ?? "Cancelar"}
          </button>
          <button
            autoFocus={!peligro}
            onClick={() => onResponder(true)}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold ${
              peligro ? "bg-red-700 text-white" : "bg-negro-calido text-marfil"
            }`}
          >
            {opciones.textoConfirmar ?? "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProveedorNotificaciones({
  children,
}: {
  children: ReactNode;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null);
  const contador = useRef(0);
  const pendiente = useRef<Confirmacion | null>(null);

  const quitar = useCallback((id: number) => {
    setItems((previos) => previos.filter((i) => i.id !== id));
  }, []);

  const agregar = useCallback(
    (tipo: TipoNotificacion, titulo: string, detalle?: string) => {
      contador.current += 1;
      const nueva: Item = { id: contador.current, tipo, titulo, detalle };
      setItems((previos) => [...previos.slice(-(MAXIMO - 1)), nueva]);
    },
    [],
  );

  const confirmar = useCallback(
    (opciones: OpcionesConfirmar) =>
      new Promise<boolean>((resolver) => {
        pendiente.current?.resolver(false);
        const nueva: Confirmacion = { opciones, resolver };
        pendiente.current = nueva;
        setConfirmacion(nueva);
      }),
    [],
  );

  const responder = useCallback((valor: boolean) => {
    pendiente.current?.resolver(valor);
    pendiente.current = null;
    setConfirmacion(null);
  }, []);

  const notificador = useMemo<Notificador>(
    () => ({
      exito: (titulo, detalle) => agregar("exito", titulo, detalle),
      error: (titulo, detalle) => agregar("error", titulo, detalle),
      aviso: (titulo, detalle) => agregar("aviso", titulo, detalle),
      info: (titulo, detalle) => agregar("info", titulo, detalle),
      confirmar,
    }),
    [agregar, confirmar],
  );

  return (
    <ContextoNotificaciones.Provider value={notificador}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex flex-col gap-2 sm:left-auto sm:right-4 sm:w-96"
      >
        {items.map((i) => (
          <Tarjeta key={i.id} item={i} onCerrar={quitar} />
        ))}
      </div>

      {confirmacion && (
        <Dialogo confirmacion={confirmacion} onResponder={responder} />
      )}
    </ContextoNotificaciones.Provider>
  );
}
