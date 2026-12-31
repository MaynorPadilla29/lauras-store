import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, FileText, Package, Receipt, TrendingDown } from "lucide-react";
import EncabezadoPagina from "../components/EncabezadoPagina";
import ErrorCampo from "../components/ErrorCampo";
import TarjetasKpi from "../components/TarjetasKpi";
import {
  anularGasto,
  crearGasto,
  obtenerGastos,
  SesionVencidaError,
  subirFotoGasto,
} from "../data/api";
import type { CategoriaGasto, GastoApi, ListaGastos } from "../data/api";
import { CATEGORIAS, CATEGORIAS_MANUALES, etiquetaCategoria } from "../data/gastos";
import { fechaCorta, hoyIso, lempiras } from "../data/formato";
import { useNotificaciones } from "../data/notificaciones";

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-white px-4 py-3 text-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";
const CAMPO_FILTRO =
  "rounded-xl border border-dorado/50 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";
const BOTON =
  "rounded-lg bg-negro-calido px-4 py-2 text-sm font-semibold text-marfil disabled:opacity-40";
const BOTON_SUAVE = "rounded-lg bg-arena px-4 py-2 text-sm transition hover:bg-arena/70";

interface FormNuevo {
  fecha: string;
  categoria: CategoriaGasto;
  monto: string;
  descripcion: string;
  factura: string;
  rtn: string;
  foto: File | null;
}

const formVacio = (): FormNuevo => ({
  fecha: hoyIso(),
  categoria: "Alquiler",
  monto: "",
  descripcion: "",
  factura: "",
  rtn: "",
  foto: null,
});

function porcentaje(parte: number, total: number) {
  return total > 0 ? Math.round((parte / total) * 100) : 0;
}

export default function Gastos() {
  const navigate = useNavigate();
  const n = useNotificaciones();

  const [desde, setDesde] = useState(() => hoyIso().slice(0, 8) + "01");
  const [hasta, setHasta] = useState(() => hoyIso());
  const [filtroCategoria, setFiltroCategoria] = useState<CategoriaGasto | "">("");
  const [version, setVersion] = useState(0);
  const [datos, setDatos] = useState<ListaGastos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [mostrarNuevo, setMostrarNuevo] = useState(false);
  const [form, setForm] = useState<FormNuevo>(formVacio);
  const [anulandoId, setAnulandoId] = useState<number | null>(null);
  const [motivo, setMotivo] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [errMonto, setErrMonto] = useState("");
  const [errMotivo, setErrMotivo] = useState("");

  const rangoValido = desde !== "" && hasta !== "" && desde <= hasta;

  useEffect(() => {
    let vigente = true;

    if (rangoValido) {
      obtenerGastos(desde, hasta, filtroCategoria || undefined)
        .then((lista) => {
          if (!vigente) return;
          setDatos(lista);
          setErrorCarga("");
        })
        .catch((e) => {
          if (e instanceof SesionVencidaError) {
            navigate("/acceso", { replace: true });
          } else if (vigente) {
            setErrorCarga("No se pudo cargar la lista de gastos.");
          }
        })
        .finally(() => {
          if (vigente) setCargando(false);
        });
    }

    return () => {
      vigente = false;
    };
  }, [desde, hasta, filtroCategoria, rangoValido, navigate, version]);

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

    const monto = Number(form.monto);
    if (!(monto > 0)) {
      setErrMonto("Escribe un monto mayor a 0.");
      return;
    }

    let fotoFallo = false;

    ejecutar(
      async () => {
        const creado = await crearGasto({
          fecha: form.fecha,
          categoria: form.categoria,
          monto,
          descripcion: form.descripcion.trim() || null,
          numeroFactura: form.factura.trim() || null,
          rtn: form.rtn.trim() || null,
        });

        if (form.foto) {
          try {
            await subirFotoGasto(creado.id, form.foto);
          } catch {
            fotoFallo = true;
          }
        }
      },
      () => {
        n.exito("Gasto registrado", `${etiquetaCategoria(form.categoria)} · ${lempiras(monto)}`);
        if (fotoFallo) {
          n.aviso(
            "La foto de la factura no se subió",
            "Puedes agregarla desde la lista con «Agregar foto».",
          );
        }
        setForm(formVacio());
        setMostrarNuevo(false);
      },
      "No se pudo registrar el gasto",
    );
  }

  function alElegirFoto(id: number, e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const archivo = input.files?.[0];
    input.value = "";
    if (!archivo) return;

    ejecutar(
      () => subirFotoGasto(id, archivo),
      () => n.exito("Foto guardada", "La factura quedó adjunta al gasto."),
      "No se pudo subir la foto",
    );
  }

  function abrirAnulacion(id: number) {
    setErrMotivo("");
    setMotivo("");
    setAnulandoId(id);
  }

  async function confirmarAnulacion(g: GastoApi) {
    if (motivo.trim().length < 3) {
      setErrMotivo("Escribe el motivo (mínimo 3 letras).");
      return;
    }

    const ok = await n.confirmar({
      titulo: "¿Anular este gasto?",
      mensaje: `${etiquetaCategoria(g.categoria)} del ${fechaCorta(g.fecha)} por ${lempiras(g.monto)}. Dejará de contar en los totales y reportes, y quedará registrado el motivo.`,
      textoConfirmar: "Sí, anular gasto",
      tono: "peligro",
    });
    if (!ok) return;

    ejecutar(
      () => anularGasto(g.id, motivo.trim()),
      () => {
        setAnulandoId(null);
        setMotivo("");
        n.exito("Gasto anulado", `${etiquetaCategoria(g.categoria)} · ${lempiras(g.monto)}`);
      },
      "No se pudo anular el gasto",
    );
  }

  const activos = (datos?.gastos ?? []).filter((g) => g.estado === "Activo");

  const porCategoria = Object.entries(
    activos.reduce<Record<string, number>>((acc, g) => {
      acc[g.categoria] = (acc[g.categoria] ?? 0) + g.monto;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const totalPeriodo = datos?.totalActivo ?? 0;
  const totalFardos = activos
    .filter((g) => g.categoria === "Fardo")
    .reduce((suma, g) => suma + g.monto, 0);
  const totalOtros = Math.max(0, totalPeriodo - totalFardos);

  return (
    <>
      <EncabezadoPagina
        titulo="Gastos"
        descripcion="Aquí registras lo que gasta el negocio: alquiler, servicios, transporte y demás, con su factura. Los gastos de fardos se crean solos al registrar un fardo en su pantalla."
        derecha={
          <button
            onClick={() => {
              setMostrarNuevo(!mostrarNuevo);
              setErrMonto("");
            }}
            className={BOTON}
          >
            {mostrarNuevo ? "Cancelar" : "Nuevo gasto"}
          </button>
        }
      />

      <div className="mb-5 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="g-desde" className="block text-xs text-taupe">
            Desde
          </label>
          <input
            id="g-desde"
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className={CAMPO_FILTRO}
          />
        </div>
        <div>
          <label htmlFor="g-hasta" className="block text-xs text-taupe">
            Hasta
          </label>
          <input
            id="g-hasta"
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className={CAMPO_FILTRO}
          />
        </div>
        <div>
          <label htmlFor="g-cat" className="block text-xs text-taupe">
            Categoría
          </label>
          <select
            id="g-cat"
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value as CategoriaGasto | "")}
            className={CAMPO_FILTRO}
          >
            <option value="">Todas</option>
            {CATEGORIAS.map((c) => (
              <option key={c.valor} value={c.valor}>
                {c.texto}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!rangoValido && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          Revisa las fechas: «Desde» no puede ser mayor que «Hasta».
        </p>
      )}

      {datos && rangoValido && (
        <>
          <TarjetasKpi
            items={[
              {
                titulo: "Total del período",
                valor: lempiras(totalPeriodo),
                detalle: `${activos.length} ${activos.length === 1 ? "gasto" : "gastos"}`,
                icono: TrendingDown,
                destacado: true,
              },
              {
                titulo: "Fardos",
                valor: lempiras(totalFardos),
                detalle: `${porcentaje(totalFardos, totalPeriodo)}% del total`,
                icono: Package,
              },
              {
                titulo: "Otros gastos",
                valor: lempiras(totalOtros),
                detalle: `${porcentaje(totalOtros, totalPeriodo)}% del total`,
                icono: Receipt,
              },
            ]}
          />

          {porCategoria.length > 0 && (
            <div className="-mt-2 mb-5 flex flex-wrap gap-2">
              {porCategoria.map(([cat, total]) => (
                <span
                  key={cat}
                  className="rounded-full border border-arena bg-white px-3 py-1 text-xs shadow-sm"
                >
                  {etiquetaCategoria(cat as CategoriaGasto)}{" "}
                  <strong>{lempiras(total)}</strong>
                </span>
              ))}
            </div>
          )}
        </>
      )}

      {mostrarNuevo && (
        <form onSubmit={crear} className="mb-6 rounded-2xl border border-arena bg-white p-4 shadow-sm">
          <h2 className="font-titulo text-xl">Nuevo gasto</h2>
          <p className="mt-1 text-xs text-taupe">
            Escribe la fecha, la categoría y el monto. La factura y su foto son opcionales, pero
            ayudan a llevar el control.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="n-fecha" className="block text-sm">
                Fecha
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
              <label htmlFor="n-cat" className="block text-sm">
                Categoría
              </label>
              <select
                id="n-cat"
                value={form.categoria}
                onChange={(e) =>
                  setForm({ ...form, categoria: e.target.value as CategoriaGasto })
                }
                className={CAMPO}
              >
                {CATEGORIAS_MANUALES.map((c) => (
                  <option key={c.valor} value={c.valor}>
                    {c.texto}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="n-monto" className="block text-sm">
                Monto (L)
              </label>
              <input
                id="n-monto"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.monto}
                onChange={(e) => {
                  setForm({ ...form, monto: e.target.value });
                  setErrMonto("");
                }}
                className={CAMPO}
              />
              <ErrorCampo texto={errMonto} />
            </div>
            <div>
              <label htmlFor="n-desc" className="block text-sm">
                Descripción (opcional)
              </label>
              <input
                id="n-desc"
                maxLength={200}
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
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

          <label htmlFor="n-foto" className="mt-2 block text-sm">
            Foto de la factura (opcional)
          </label>
          <input
            id="n-foto"
            type="file"
            accept="image/*"
            onChange={(e) => setForm({ ...form, foto: e.target.files?.[0] ?? null })}
            className="mt-1 block w-full text-sm"
          />

          <button type="submit" disabled={enviando} className={`${BOTON} mt-4`}>
            {enviando ? "Guardando…" : "Guardar gasto"}
          </button>
        </form>
      )}

      {cargando && rangoValido && <p className="text-sm text-taupe">Cargando gastos…</p>}
      {errorCarga && (
        <p role="alert" className="text-sm text-red-700">
          {errorCarga}
        </p>
      )}
      {datos && rangoValido && datos.gastos.length === 0 && (
        <p className="text-sm text-taupe">
          No hay gastos en este período. Cuando registres uno aparecerá aquí.
        </p>
      )}

      <ul className="space-y-3">
        {datos?.gastos.map((g) => {
          const anulado = g.estado === "Anulado";
          const esFardo = g.categoria === "Fardo";
          const enAnulacion = anulandoId === g.id;

          return (
            <li
              key={g.id}
              className={`relative overflow-hidden rounded-2xl border bg-white p-4 shadow-sm ${
                anulado ? "border-red-200 opacity-80" : "border-arena"
              }`}
            >
              <span
                className={`absolute inset-y-0 left-0 w-1 ${
                  anulado ? "bg-red-700/60" : "bg-dorado"
                }`}
              />

              <div className="flex items-start justify-between gap-3 pl-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-titulo text-lg">{etiquetaCategoria(g.categoria)}</p>
                    {esFardo && (
                      <span className="rounded-full bg-dorado/20 px-2 py-0.5 text-xs font-semibold">
                        Fardo
                      </span>
                    )}
                    {anulado && (
                      <span className="rounded-full bg-red-700/10 px-2 py-0.5 text-xs font-semibold text-red-700">
                        Anulado
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-taupe">{fechaCorta(g.fecha)}</p>
                  {g.descripcion && <p className="mt-2 text-sm">{g.descripcion}</p>}
                </div>

                <p
                  className={`shrink-0 font-titulo text-2xl leading-tight ${
                    anulado ? "text-taupe line-through" : ""
                  }`}
                >
                  {lempiras(g.monto)}
                </p>
              </div>

              <p className="mt-2 pl-2 text-xs text-taupe">
                {g.numeroFactura && `Factura ${g.numeroFactura} · `}
                {g.rtn && `RTN ${g.rtn} · `}
                Registró {g.creadoPor}
                {g.fotoUrl && (
                  <>
                    {" · "}
                    <a
                      href={g.fotoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 underline"
                    >
                      <FileText size={12} />
                      Ver factura
                    </a>
                  </>
                )}
              </p>

              {!anulado && !enAnulacion && (
                <div className="mt-3 flex flex-wrap items-center gap-2 pl-2">
                  <label
                    className={`${BOTON_SUAVE} inline-flex cursor-pointer items-center gap-2 focus-within:ring-2 focus-within:ring-dorado/40`}
                  >
                    <Camera size={15} />
                    {g.fotoUrl ? "Cambiar foto" : "Agregar foto"}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => alElegirFoto(g.id, e)}
                    />
                  </label>

                  {esFardo ? (
                    <span className="text-xs text-taupe">Se anula desde Fardos</span>
                  ) : (
                    <button
                      onClick={() => abrirAnulacion(g.id)}
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 transition hover:bg-red-50"
                    >
                      Anular
                    </button>
                  )}
                </div>
              )}

              {enAnulacion && (
                <div className="mt-3 border-t border-arena pl-2 pt-3">
                  <p className="text-xs text-taupe">
                    Anular un gasto lo quita de los totales y de los reportes. Queda registrado quién
                    lo anuló y por qué.
                  </p>
                  <label htmlFor={`a-motivo-${g.id}`} className="mt-3 block text-sm">
                    Motivo de la anulación
                  </label>
                  <input
                    id={`a-motivo-${g.id}`}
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
                      onClick={() => confirmarAnulacion(g)}
                      disabled={enviando}
                      className={BOTON}
                    >
                      {enviando ? "Anulando…" : "Anular gasto"}
                    </button>
                    <button onClick={() => setAnulandoId(null)} className={BOTON_SUAVE}>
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