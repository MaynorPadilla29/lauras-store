import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import EncabezadoPagina from "../components/EncabezadoPagina";
import ErrorCampo from "../components/ErrorCampo";
import {
  anularGasto,
  crearFardo,
  editarFardo,
  obtenerFardos,
  SesionVencidaError,
  subirFotoGasto,
} from "../data/api";
import type { FardoApi, ListaFardos, PiezaDatos, TipoFardo } from "../data/api";
import { etiquetaTipo, TIPOS_FARDO } from "../data/fardos";
import { fechaCorta, hoyIso, lempiras } from "../data/formato";
import { Package, Tag, TrendingUp } from "lucide-react";
import TarjetasKpi from "../components/TarjetasKpi";
import { useNotificaciones } from "../data/notificaciones";

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-white px-4 py-3 text-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";
const CAMPO_FILA =
  "w-full rounded-xl border border-arena bg-white px-3 py-2 text-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";
const CAMPO_FILTRO =
  "rounded-xl border border-dorado/50 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";
const BOTON =
  "rounded-lg bg-negro-calido px-4 py-2 text-sm font-semibold text-marfil disabled:opacity-40";
const BOTON_SUAVE = "rounded-lg bg-arena px-4 py-2 text-sm";

interface Fila {
  precio: string;
  cantidad: string;
}

interface FormNuevo {
  fecha: string;
  tipo: TipoFardo;
  costo: string;
  merma: string;
  fechaClas: string;
  nota: string;
  factura: string;
  rtn: string;
  filas: Fila[];
  foto: File | null;
}

interface FormEdicion {
  id: number;
  tipo: TipoFardo;
  merma: string;
  nota: string;
  fechaClas: string;
  filas: Fila[];
}

const filaVacia = (): Fila => ({ precio: "", cantidad: "" });

const formVacio = (): FormNuevo => ({
  fecha: hoyIso(),
  tipo: "RopaMixta",
  costo: "",
  merma: "0",
  fechaClas: "",
  nota: "",
  factura: "",
  rtn: "",
  filas: [filaVacia()],
  foto: null,
});

function aPiezas(filas: Fila[]): PiezaDatos[] | null {
  const llenas = filas.filter(
    (f) => f.precio.trim() !== "" || f.cantidad.trim() !== "",
  );
  if (llenas.length === 0) return null;

  const piezas = llenas.map((f) => ({
    precio: Number(f.precio),
    cantidad: Number(f.cantidad),
  }));

  const hayError = piezas.some(
    (p) => !(p.precio > 0) || !Number.isInteger(p.cantidad) || p.cantidad < 1,
  );
  return hayError ? null : piezas;
}

function totales(filas: Fila[]) {
  let piezas = 0;
  let valor = 0;
  for (const f of filas) {
    const p = Number(f.precio);
    const c = Number(f.cantidad);
    if (p > 0 && Number.isInteger(c) && c > 0) {
      piezas += c;
      valor += p * c;
    }
  }
  return { piezas, valor };
}

const ERROR_PIEZAS =
  "Agrega al menos un precio con su cantidad (precio mayor a 0 y cantidad entera).";

function Dato({
  titulo,
  valor,
  negativo,
}: {
  titulo: string;
  valor: string;
  negativo?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-taupe">{titulo}</p>
      <p className={`font-titulo text-lg ${negativo ? "text-red-700" : ""}`}>
        {valor}
      </p>
    </div>
  );
}

function SelectorTipo({
  id,
  valor,
  onCambio,
}: {
  id: string;
  valor: TipoFardo;
  onCambio: (tipo: TipoFardo) => void;
}) {
  return (
    <select
      id={id}
      value={valor}
      onChange={(e) => onCambio(e.target.value as TipoFardo)}
      className={CAMPO}
    >
      {TIPOS_FARDO.map((t) => (
        <option key={t.valor} value={t.valor}>
          {t.texto}
        </option>
      ))}
    </select>
  );
}

function FilasPiezas({
  filas,
  onCambio,
}: {
  filas: Fila[];
  onCambio: (filas: Fila[]) => void;
}) {
  function cambiar(i: number, campo: keyof Fila, valor: string) {
    onCambio(filas.map((f, j) => (j === i ? { ...f, [campo]: valor } : f)));
  }

  return (
    <div className="mt-2 space-y-2">
      {filas.map((f, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="Precio L"
            aria-label={`Precio de la línea ${i + 1}`}
            value={f.precio}
            onChange={(e) => cambiar(i, "precio", e.target.value)}
            className={CAMPO_FILA}
          />
          <span className="text-taupe">×</span>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            placeholder="Cantidad"
            aria-label={`Cantidad de la línea ${i + 1}`}
            value={f.cantidad}
            onChange={(e) => cambiar(i, "cantidad", e.target.value)}
            className={CAMPO_FILA}
          />
          <button
            type="button"
            aria-label={`Quitar línea ${i + 1}`}
            onClick={() => onCambio(filas.filter((_, j) => j !== i))}
            className="h-9 w-9 shrink-0 rounded-full bg-arena text-sm"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onCambio([...filas, filaVacia()])}
        className="text-sm underline"
      >
        + Agregar precio
      </button>
    </div>
  );
}

function ResumenFilas({ filas, costo }: { filas: Fila[]; costo: number }) {
  const { piezas, valor } = totales(filas);
  return (
    <p className="mt-2 text-xs text-taupe">
      {piezas} piezas · Valor proyectado {lempiras(valor)}
      {costo > 0 && ` · Utilidad estimada ${lempiras(valor - costo)}`}
    </p>
  );
}

export default function Fardos() {
  const navigate = useNavigate();
  const n = useNotificaciones();

  const [desde, setDesde] = useState(() => hoyIso().slice(0, 8) + "01");
  const [hasta, setHasta] = useState(() => hoyIso());
  const [version, setVersion] = useState(0);
  const [datos, setDatos] = useState<ListaFardos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [mostrarNuevo, setMostrarNuevo] = useState(false);
  const [form, setForm] = useState<FormNuevo>(formVacio);
  const [editando, setEditando] = useState<FormEdicion | null>(null);
  const [anulandoId, setAnulandoId] = useState<number | null>(null);
  const [motivo, setMotivo] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [errCosto, setErrCosto] = useState("");
  const [errPiezas, setErrPiezas] = useState("");
  const [errEdicion, setErrEdicion] = useState("");
  const [errMotivo, setErrMotivo] = useState("");

  const rangoValido = desde !== "" && hasta !== "" && desde <= hasta;

  useEffect(() => {
    let vigente = true;

    if (rangoValido) {
      obtenerFardos(desde, hasta)
        .then((lista) => {
          if (!vigente) return;
          setDatos(lista);
          setErrorCarga("");
        })
        .catch((e) => {
          if (e instanceof SesionVencidaError) {
            navigate("/acceso", { replace: true });
          } else if (vigente) {
            setErrorCarga("No se pudo cargar la lista de fardos.");
          }
        })
        .finally(() => {
          if (vigente) setCargando(false);
        });
    }

    return () => {
      vigente = false;
    };
  }, [desde, hasta, rangoValido, navigate, version]);

  async function ejecutar(
    accion: () => Promise<unknown>,
    alExito: () => void,
    textoFallo: string,
  ) {
    setEnviando(true);
    try {
      await accion();
      alExito();
      setVersion((v) => v + 1);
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

  function crear(e: FormEvent) {
    e.preventDefault();

    const costo = Number(form.costo);
    const piezas = aPiezas(form.filas);

    if (!(costo > 0)) setErrCosto("Escribe el costo total del fardo.");
    if (!piezas) setErrPiezas(ERROR_PIEZAS);
    if (!(costo > 0) || !piezas) return;

    let fotoFallo = false;

    ejecutar(
      async () => {
        const creado = await crearFardo({
          fecha: form.fecha,
          tipo: form.tipo,
          costoTotal: costo,
          piezasMerma: Number(form.merma || 0),
          fechaClasificacion: form.fechaClas || null,
          nota: form.nota.trim() || null,
          numeroFactura: form.factura.trim() || null,
          rtn: form.rtn.trim() || null,
          piezas,
        });

        if (form.foto) {
          try {
            await subirFotoGasto(creado.gastoId, form.foto);
          } catch {
            fotoFallo = true;
          }
        }
      },
      () => {
        n.exito(
          "Fardo registrado",
          `${etiquetaTipo(form.tipo)} · costo ${lempiras(costo)}`,
        );
        if (fotoFallo) {
          n.aviso(
            "La foto de la factura no se subió",
            "Puedes agregarla desde la pantalla de Gastos.",
          );
        }
        setForm(formVacio());
        setMostrarNuevo(false);
      },
      "No se pudo registrar el fardo",
    );
  }

  function abrirEdicion(f: FardoApi) {
    setAnulandoId(null);
    setErrEdicion("");
    setEditando({
      id: f.id,
      tipo: f.tipo,
      merma: String(f.piezasMerma),
      nota: f.nota ?? "",
      fechaClas: f.fechaClasificacion ?? "",
      filas: f.piezas.map((p) => ({
        precio: String(p.precio),
        cantidad: String(p.cantidad),
      })),
    });
  }

  function guardarEdicion() {
    if (!editando) return;

    const piezas = aPiezas(editando.filas);
    if (!piezas) {
      setErrEdicion(ERROR_PIEZAS);
      return;
    }

    ejecutar(
      () =>
        editarFardo(editando.id, {
          tipo: editando.tipo,
          piezasMerma: Number(editando.merma || 0),
          fechaClasificacion: editando.fechaClas || null,
          nota: editando.nota.trim() || null,
          piezas,
        }),
      () => {
        setEditando(null);
        n.exito(
          "Conteo actualizado",
          "El valor proyectado y la utilidad se recalcularon.",
        );
      },
      "No se pudo actualizar el conteo",
    );
  }

  function abrirAnulacion(id: number) {
    setEditando(null);
    setErrMotivo("");
    setMotivo("");
    setAnulandoId(id);
  }

  async function confirmarAnulacion(f: FardoApi) {
    if (motivo.trim().length < 3) {
      setErrMotivo("Escribe el motivo (mínimo 3 letras).");
      return;
    }

    const ok = await n.confirmar({
      titulo: "¿Anular este fardo?",
      mensaje: `${etiquetaTipo(f.tipo)} del ${fechaCorta(f.fecha)} por ${lempiras(f.costo)}. Dejará de contar en los gastos y en los reportes.`,
      textoConfirmar: "Sí, anular fardo",
      tono: "peligro",
    });
    if (!ok) return;

    ejecutar(
      () => anularGasto(f.gastoId, motivo.trim()),
      () => {
        setAnulandoId(null);
        setMotivo("");
        n.exito(
          "Fardo anulado",
          `${etiquetaTipo(f.tipo)} del ${fechaCorta(f.fecha)}.`,
        );
      },
      "No se pudo anular el fardo",
    );
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Fardos"
        descripcion="Aquí registras cada fardo que compras: su tipo, su costo y cuántas piezas hay de cada precio. El sistema calcula el valor proyectado y la utilidad estimada."
        derecha={
          <button
            onClick={() => setMostrarNuevo(!mostrarNuevo)}
            className={BOTON}
          >
            {mostrarNuevo ? "Cancelar" : "Nuevo fardo"}
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="f-desde" className="block text-xs text-taupe">
            Desde
          </label>
          <input
            id="f-desde"
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className={CAMPO_FILTRO}
          />
        </div>
        <div>
          <label htmlFor="f-hasta" className="block text-xs text-taupe">
            Hasta
          </label>
          <input
            id="f-hasta"
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className={CAMPO_FILTRO}
          />
        </div>
      </div>

      {!rangoValido && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          Revisa las fechas: «Desde» no puede ser mayor que «Hasta».
        </p>
      )}

      {datos && rangoValido && (
        <TarjetasKpi
          items={[
            {
              titulo: "Inversión en fardos",
              valor: lempiras(datos.totalCosto),
              detalle: `${datos.fardos.filter((f) => f.estadoGasto === "Activo").length} fardos en el período`,
              icono: Package,
              destacado: true,
            },
            {
              titulo: "Valor proyectado",
              valor: lempiras(datos.totalValorProyectado),
              detalle: "Si se vende todo al precio fijado",
              icono: Tag,
            },
            {
              titulo: "Utilidad estimada",
              valor: lempiras(datos.totalValorProyectado - datos.totalCosto),
              detalle: "Valor proyectado menos inversión",
              icono: TrendingUp,
            },
          ]}
        />
      )}

      {mostrarNuevo && (
        <form
          onSubmit={crear}
          className="mb-6 rounded-2xl border border-arena bg-white p-4 shadow-sm"
        >
          <h2 className="font-titulo text-xl">Nuevo fardo</h2>
          <p className="mt-1 text-xs text-taupe">
            Registra la compra: tipo, costo y cuántas piezas hay de cada precio.
            El gasto se crea solo, no tienes que capturarlo aparte.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="n-fecha" className="block text-sm">
                Fecha de compra
              </label>
              <input
                id="n-fecha"
                type="date"
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                className={CAMPO}
              />
            </div>
            <div>
              <label htmlFor="n-tipo" className="block text-sm">
                Tipo de fardo
              </label>
              <SelectorTipo
                id="n-tipo"
                valor={form.tipo}
                onCambio={(tipo) => setForm({ ...form, tipo })}
              />
            </div>
            <div>
              <label htmlFor="n-costo" className="block text-sm">
                Costo total del fardo (L)
              </label>
              <input
                id="n-costo"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.costo}
                onChange={(e) => {
                  setForm({ ...form, costo: e.target.value });
                  setErrCosto("");
                }}
                className={CAMPO}
              />
              <ErrorCampo texto={errCosto} />
            </div>
            <div>
              <label htmlFor="n-merma" className="block text-sm">
                Piezas descartadas (merma)
              </label>
              <input
                id="n-merma"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={form.merma}
                onChange={(e) => setForm({ ...form, merma: e.target.value })}
                className={CAMPO}
              />
              <p className="mt-1 text-right text-xs text-taupe">
                Las que no se pueden vender.
              </p>
            </div>
            <div>
              <label htmlFor="n-clas" className="block text-sm">
                Fecha de clasificación (opcional)
              </label>
              <input
                id="n-clas"
                type="date"
                value={form.fechaClas}
                onChange={(e) =>
                  setForm({ ...form, fechaClas: e.target.value })
                }
                className={CAMPO}
              />
            </div>
            <div>
              <label htmlFor="n-nota" className="block text-sm">
                Nota (opcional)
              </label>
              <input
                id="n-nota"
                maxLength={200}
                value={form.nota}
                onChange={(e) => setForm({ ...form, nota: e.target.value })}
                className={CAMPO}
              />
            </div>
            <div>
              <label htmlFor="n-factura" className="block text-sm">
                Número de factura (opcional)
              </label>
              <input
                id="n-factura"
                maxLength={30}
                value={form.factura}
                onChange={(e) => setForm({ ...form, factura: e.target.value })}
                className={CAMPO}
              />
            </div>
            <div>
              <label htmlFor="n-rtn" className="block text-sm">
                RTN (opcional)
              </label>
              <input
                id="n-rtn"
                maxLength={20}
                inputMode="numeric"
                value={form.rtn}
                onChange={(e) => setForm({ ...form, rtn: e.target.value })}
                className={CAMPO}
              />
            </div>
          </div>

          <p className="mt-4 text-sm">Conteo por precio</p>
          <p className="text-xs text-taupe">
            Escribe el precio al que venderás y cuántas piezas hay a ese precio.
            Ejemplo: 30 piezas de L50.
          </p>
          <FilasPiezas
            filas={form.filas}
            onCambio={(filas) => {
              setForm({ ...form, filas });
              setErrPiezas("");
            }}
          />
          <ErrorCampo texto={errPiezas} />
          <ResumenFilas filas={form.filas} costo={Number(form.costo)} />

          <label htmlFor="n-foto" className="mt-4 block text-sm">
            Foto de la factura (opcional)
          </label>
          <input
            id="n-foto"
            type="file"
            accept="image/*"
            onChange={(e) =>
              setForm({ ...form, foto: e.target.files?.[0] ?? null })
            }
            className="mt-1 block w-full text-sm"
          />

          <button type="submit" disabled={enviando} className={`${BOTON} mt-4`}>
            {enviando ? "Guardando…" : "Guardar fardo"}
          </button>
        </form>
      )}

      {cargando && rangoValido && (
        <p className="text-sm text-taupe">Cargando fardos…</p>
      )}
      {errorCarga && (
        <p role="alert" className="text-sm text-red-700">
          {errorCarga}
        </p>
      )}
      {datos && rangoValido && datos.fardos.length === 0 && (
        <p className="text-sm text-taupe">
          No hay fardos en este rango de fechas. Cuando registres uno aparecerá
          aquí.
        </p>
      )}

      <ul className="space-y-3">
        {datos?.fardos.map((f) => {
          const anulado = f.estadoGasto === "Anulado";
          const enEdicion = editando?.id === f.id;
          const enAnulacion = anulandoId === f.id;

          return (
            <li
              key={f.id}
              className={`relative overflow-hidden rounded-2xl border bg-white p-4 pl-6 shadow-sm ${
                anulado ? "border-red-200 opacity-80" : "border-arena"
              }`}
            >
              <span
                className={`absolute inset-y-0 left-0 w-1 ${
                  anulado ? "bg-red-700/60" : "bg-dorado"
                }`}
              />
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-titulo text-lg">{etiquetaTipo(f.tipo)}</p>
                <p className="text-sm text-taupe">
                  {fechaCorta(f.fecha)}
                  {anulado ? " · Anulado" : ""}
                </p>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Dato titulo="Costo" valor={lempiras(f.costo)} />
                <Dato
                  titulo={`Piezas (merma ${f.piezasMerma})`}
                  valor={String(f.totalPiezas)}
                />
                <Dato
                  titulo="Valor proyectado"
                  valor={lempiras(f.valorProyectado)}
                />
                <Dato
                  titulo="Utilidad estimada"
                  valor={lempiras(f.utilidadProyectada)}
                  negativo={f.utilidadProyectada < 0}
                />
              </div>

              <p className="mt-3 text-sm">
                {f.piezas
                  .map((p) => `${p.cantidad} × ${lempiras(p.precio)}`)
                  .join(" · ")}
              </p>

              {(f.numeroFactura || f.rtn || f.nota || f.fotoUrl) && (
                <p className="mt-1 text-xs text-taupe">
                  {f.numeroFactura && `Factura ${f.numeroFactura} · `}
                  {f.rtn && `RTN ${f.rtn} · `}
                  {f.nota && `${f.nota} · `}
                  {f.fotoUrl && (
                    <a
                      href={f.fotoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      Ver factura
                    </a>
                  )}
                </p>
              )}

              {!anulado && !enEdicion && !enAnulacion && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => abrirEdicion(f)}
                    className={BOTON_SUAVE}
                  >
                    Editar conteo
                  </button>
                  <button
                    onClick={() => abrirAnulacion(f.id)}
                    className="rounded-lg px-4 py-2 text-sm text-red-700 underline"
                  >
                    Anular
                  </button>
                </div>
              )}

              {editando && enEdicion && (
                <div className="mt-3 border-t border-arena pt-3">
                  <p className="text-xs text-taupe">
                    Corrige el conteo si se omitió una pieza o cambió un precio.
                    El costo, la fecha de compra y la factura no se modifican.
                  </p>

                  <label
                    htmlFor={`e-tipo-${f.id}`}
                    className="mt-3 block text-sm"
                  >
                    Tipo de fardo
                  </label>
                  <SelectorTipo
                    id={`e-tipo-${f.id}`}
                    valor={editando.tipo}
                    onCambio={(tipo) => setEditando({ ...editando, tipo })}
                  />

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`e-merma-${f.id}`}
                        className="block text-sm"
                      >
                        Piezas descartadas (merma)
                      </label>
                      <input
                        id={`e-merma-${f.id}`}
                        type="number"
                        inputMode="numeric"
                        min="0"
                        step="1"
                        value={editando.merma}
                        onChange={(e) =>
                          setEditando({ ...editando, merma: e.target.value })
                        }
                        className={CAMPO}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`e-clas-${f.id}`}
                        className="block text-sm"
                      >
                        Fecha de clasificación
                      </label>
                      <input
                        id={`e-clas-${f.id}`}
                        type="date"
                        value={editando.fechaClas}
                        onChange={(e) =>
                          setEditando({
                            ...editando,
                            fechaClas: e.target.value,
                          })
                        }
                        className={CAMPO}
                      />
                    </div>
                  </div>

                  <label
                    htmlFor={`e-nota-${f.id}`}
                    className="mt-3 block text-sm"
                  >
                    Nota
                  </label>
                  <input
                    id={`e-nota-${f.id}`}
                    maxLength={200}
                    value={editando.nota}
                    onChange={(e) =>
                      setEditando({ ...editando, nota: e.target.value })
                    }
                    className={CAMPO}
                  />

                  <p className="mt-3 text-sm">Conteo por precio</p>
                  <FilasPiezas
                    filas={editando.filas}
                    onCambio={(filas) => {
                      setEditando({ ...editando, filas });
                      setErrEdicion("");
                    }}
                  />
                  <ErrorCampo texto={errEdicion} />
                  <ResumenFilas filas={editando.filas} costo={f.costo} />

                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={guardarEdicion}
                      disabled={enviando}
                      className={BOTON}
                    >
                      {enviando ? "Guardando…" : "Guardar conteo"}
                    </button>
                    <button
                      onClick={() => setEditando(null)}
                      className={BOTON_SUAVE}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              {enAnulacion && (
                <div className="mt-3 border-t border-arena pt-3">
                  <p className="text-xs text-taupe">
                    Anular un fardo lo quita de los gastos y de los reportes.
                    Queda registrado quién lo anuló y por qué.
                  </p>
                  <label
                    htmlFor={`a-motivo-${f.id}`}
                    className="mt-3 block text-sm"
                  >
                    Motivo de la anulación
                  </label>
                  <input
                    id={`a-motivo-${f.id}`}
                    maxLength={200}
                    value={motivo}
                    onChange={(e) => {
                      setMotivo(e.target.value);
                      setErrMotivo("");
                    }}
                    className={CAMPO}
                  />
                  <ErrorCampo texto={errMotivo} />
                  <div className="mt-1 flex gap-2">
                    <button
                      onClick={() => confirmarAnulacion(f)}
                      disabled={enviando}
                      className={BOTON}
                    >
                      {enviando ? "Anulando…" : "Anular fardo"}
                    </button>
                    <button
                      onClick={() => setAnulandoId(null)}
                      className={BOTON_SUAVE}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
