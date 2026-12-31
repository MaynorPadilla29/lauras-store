import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Eye, EyeOff, KeyRound, Megaphone, Pencil, ShieldCheck, Store } from "lucide-react";
import EncabezadoPagina from "../components/EncabezadoPagina";
import ErrorCampo from "../components/ErrorCampo";
import {
  actualizarUsuario,
  crearUsuario,
  obtenerUsuarios,
  restablecerPassword,
  SesionVencidaError,
} from "../data/api";
import type { UsuarioAdmin } from "../data/api";
import { fechaHoraLocal } from "../data/formato";
import { useNotificaciones } from "../data/notificaciones";

const ROLES = [
  { valor: "Administrador", icono: ShieldCheck, ayuda: "Acceso completo al sistema." },
  { valor: "Cajera", icono: Store, ayuda: "Cobra ventas y trabaja con la caja." },
  { valor: "Publicador", icono: Megaphone, ayuda: "Publica artículos en la vitrina." },
];

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-white px-4 py-3 text-sm outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20";
const BOTON =
  "rounded-lg bg-negro-calido px-4 py-2 text-sm font-semibold text-marfil disabled:opacity-40";
const BOTON_SUAVE = "rounded-lg bg-arena px-4 py-2 text-sm transition hover:bg-arena/70";

const NUEVO_VACIO = { nombre: "", nombreUsuario: "", password: "", roles: [] as string[] };
const ERRORES_NUEVO_VACIO = { nombre: "", usuario: "", password: "", roles: "" };

function SelectorRoles({
  valor,
  onCambio,
  error,
}: {
  valor: string[];
  onCambio: (roles: string[]) => void;
  error: string;
}) {
  function alternar(rol: string) {
    onCambio(valor.includes(rol) ? valor.filter((r) => r !== rol) : [...valor, rol]);
  }

  return (
    <fieldset className="mt-4">
      <legend className="text-sm">Roles</legend>
      <p className="text-xs text-taupe">Puedes marcar más de uno.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {ROLES.map((rol) => {
          const Icono = rol.icono;
          const marcado = valor.includes(rol.valor);
          return (
            <label
              key={rol.valor}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition focus-within:ring-2 focus-within:ring-dorado/30 ${
                marcado
                  ? "border-dorado bg-dorado/10"
                  : "border-arena bg-white hover:border-dorado/50"
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={marcado}
                onChange={() => alternar(rol.valor)}
              />
              <Icono size={18} className={marcado ? "text-dorado" : "text-taupe"} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{rol.valor}</span>
                <span className="block text-xs text-taupe">{rol.ayuda}</span>
              </span>
              {marcado && <Check size={16} className="text-dorado" />}
            </label>
          );
        })}
      </div>
      <ErrorCampo texto={error} />
    </fieldset>
  );
}

function CampoClave({
  id,
  valor,
  onCambio,
  error,
}: {
  id: string;
  valor: string;
  onCambio: (valor: string) => void;
  error: string;
}) {
  const [ver, setVer] = useState(false);

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={ver ? "text" : "password"}
          autoComplete="new-password"
          value={valor}
          onChange={(e) => onCambio(e.target.value)}
          className={`${CAMPO} pr-12`}
        />
        <button
          type="button"
          onClick={() => setVer(!ver)}
          aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute right-2 top-[calc(50%+2px)] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-taupe transition hover:bg-arena"
        >
          {ver ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      <ErrorCampo texto={error} />
    </div>
  );
}

export default function Usuarios() {
  const navigate = useNavigate();
  const n = useNotificaciones();

  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [version, setVersion] = useState(0);

  const [mostrarNuevo, setMostrarNuevo] = useState(false);
  const [nuevo, setNuevo] = useState(NUEVO_VACIO);
  const [errNuevo, setErrNuevo] = useState(ERRORES_NUEVO_VACIO);

  const [editando, setEditando] = useState<{
    id: number;
    nombre: string;
    activo: boolean;
    roles: string[];
  } | null>(null);
  const [errEdicion, setErrEdicion] = useState({ nombre: "", roles: "" });

  const [claveDe, setClaveDe] = useState<{ id: number; valor: string } | null>(null);
  const [errClave, setErrClave] = useState("");

  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let vigente = true;

    obtenerUsuarios()
      .then((lista) => {
        if (!vigente) return;
        setUsuarios(lista);
        setErrorCarga("");
      })
      .catch((e) => {
        if (e instanceof SesionVencidaError) {
          navigate("/acceso", { replace: true });
        } else if (vigente) {
          setErrorCarga("No se pudo cargar la lista de usuarios.");
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [navigate, version]);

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

    const errores = {
      nombre: nuevo.nombre.trim() ? "" : "Escribe el nombre de la persona.",
      usuario: nuevo.nombreUsuario.trim() ? "" : "Escribe el usuario con el que va a entrar.",
      password: nuevo.password.length >= 8 ? "" : "Mínimo 8 caracteres.",
      roles: nuevo.roles.length > 0 ? "" : "Elige al menos un rol.",
    };
    setErrNuevo(errores);
    if (Object.values(errores).some(Boolean)) return;

    ejecutar(
      () =>
        crearUsuario({
          nombre: nuevo.nombre.trim(),
          nombreUsuario: nuevo.nombreUsuario.trim(),
          password: nuevo.password,
          roles: nuevo.roles,
        }),
      () => {
        n.exito(
          "Usuario creado",
          `${nuevo.nombre.trim()} (${nuevo.nombreUsuario.trim()}) · ${nuevo.roles.join(", ")}`,
        );
        setNuevo(NUEVO_VACIO);
        setErrNuevo(ERRORES_NUEVO_VACIO);
        setMostrarNuevo(false);
      },
      "No se pudo crear el usuario",
    );
  }

  async function guardarEdicion(u: UsuarioAdmin) {
    if (!editando) return;

    const errores = {
      nombre: editando.nombre.trim() ? "" : "Escribe el nombre de la persona.",
      roles: editando.roles.length > 0 ? "" : "Elige al menos un rol.",
    };
    setErrEdicion(errores);
    if (Object.values(errores).some(Boolean)) return;

    if (u.activo && !editando.activo) {
      const ok = await n.confirmar({
        titulo: `¿Desactivar a ${u.nombre}?`,
        mensaje: "No podrá iniciar sesión hasta que vuelvas a activar su usuario.",
        textoConfirmar: "Sí, desactivar",
        tono: "peligro",
      });
      if (!ok) return;
    }

    ejecutar(
      () =>
        actualizarUsuario(editando.id, {
          nombre: editando.nombre.trim(),
          activo: editando.activo,
          roles: editando.roles,
        }),
      () => {
        setEditando(null);
        n.exito(
          "Cambios guardados",
          "Si la persona tiene sesión abierta, verá los roles nuevos al volver a entrar.",
        );
      },
      "No se pudieron guardar los cambios",
    );
  }

  async function guardarClave(u: UsuarioAdmin) {
    if (!claveDe) return;

    if (claveDe.valor.length < 8) {
      setErrClave("Mínimo 8 caracteres.");
      return;
    }

    const ok = await n.confirmar({
      titulo: `¿Restablecer la contraseña de ${u.nombre}?`,
      mensaje:
        "Su contraseña actual dejará de funcionar. Entrégale la nueva en persona o por un medio seguro.",
      textoConfirmar: "Sí, restablecer",
    });
    if (!ok) return;

    ejecutar(
      () => restablecerPassword(claveDe.id, claveDe.valor),
      () => {
        setClaveDe(null);
        n.exito("Contraseña restablecida", `Nueva contraseña guardada para ${u.nombre}.`);
      },
      "No se pudo restablecer la contraseña",
    );
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Usuarios"
        descripcion="Aquí administras quién puede entrar al sistema y qué puede hacer. Cada persona tiene su propio usuario y contraseña, y uno o más roles que definen sus permisos."
        derecha={
          <button
            onClick={() => {
              setMostrarNuevo(!mostrarNuevo);
              setErrNuevo(ERRORES_NUEVO_VACIO);
            }}
            className={BOTON}
          >
            {mostrarNuevo ? "Cancelar" : "Nuevo usuario"}
          </button>
        }
      />

      {mostrarNuevo && (
        <form
          onSubmit={crear}
          className="mb-6 rounded-2xl border border-arena bg-white p-4 shadow-sm"
        >
          <h2 className="font-titulo text-xl">Nuevo usuario</h2>
          <p className="mt-1 text-xs text-taupe">
            Dale a la persona su usuario y una contraseña inicial. Después podrá cambiarla desde
            «Mi cuenta».
          </p>

          <label htmlFor="n-nombre" className="mt-3 block text-sm">
            Nombre
          </label>
          <input
            id="n-nombre"
            value={nuevo.nombre}
            maxLength={100}
            onChange={(e) => {
              setNuevo({ ...nuevo, nombre: e.target.value });
              setErrNuevo({ ...errNuevo, nombre: "" });
            }}
            className={CAMPO}
          />
          <ErrorCampo texto={errNuevo.nombre} />

          <label htmlFor="n-usuario" className="block text-sm">
            Usuario (para entrar)
          </label>
          <input
            id="n-usuario"
            value={nuevo.nombreUsuario}
            maxLength={50}
            autoComplete="off"
            onChange={(e) => {
              setNuevo({ ...nuevo, nombreUsuario: e.target.value });
              setErrNuevo({ ...errNuevo, usuario: "" });
            }}
            className={CAMPO}
          />
          <ErrorCampo texto={errNuevo.usuario} />

          <label htmlFor="n-clave" className="block text-sm">
            Contraseña inicial (mínimo 8 caracteres)
          </label>
          <CampoClave
            id="n-clave"
            valor={nuevo.password}
            onCambio={(password) => {
              setNuevo({ ...nuevo, password });
              setErrNuevo({ ...errNuevo, password: "" });
            }}
            error={errNuevo.password}
          />

          <SelectorRoles
            valor={nuevo.roles}
            onCambio={(roles) => {
              setNuevo({ ...nuevo, roles });
              setErrNuevo({ ...errNuevo, roles: "" });
            }}
            error={errNuevo.roles}
          />

          <button type="submit" disabled={enviando} className={`${BOTON} mt-2`}>
            {enviando ? "Creando…" : "Crear usuario"}
          </button>
        </form>
      )}

      {cargando && <p className="text-sm text-taupe">Cargando usuarios…</p>}
      {errorCarga && (
        <p role="alert" className="text-sm text-red-700">
          {errorCarga}
        </p>
      )}

      <ul className="space-y-3">
        {usuarios.map((u) => (
          <li
            key={u.id}
            className={`relative overflow-hidden rounded-2xl border border-arena bg-white p-4 pl-6 shadow-sm ${
              u.activo ? "" : "opacity-70"
            }`}
          >
            <span
              className={`absolute inset-y-0 left-0 w-1 ${u.activo ? "bg-dorado" : "bg-taupe/40"}`}
            />

            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-negro-calido font-titulo text-lg text-marfil">
                {u.nombre.trim().charAt(0).toUpperCase()}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-titulo text-lg">{u.nombre}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      u.activo ? "bg-green-700/10 text-green-800" : "bg-taupe/15 text-taupe"
                    }`}
                  >
                    {u.activo ? "Activo" : "Desactivado"}
                  </span>
                </div>
                <p className="text-sm text-taupe">@{u.nombreUsuario}</p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {u.roles.map((rol) => {
                    const Icono = ROLES.find((r) => r.valor === rol)?.icono ?? ShieldCheck;
                    return (
                      <span
                        key={rol}
                        className="inline-flex items-center gap-1 rounded-full bg-arena/70 px-2 py-0.5 text-xs"
                      >
                        <Icono size={12} />
                        {rol}
                      </span>
                    );
                  })}
                </div>

                <p className="mt-2 text-xs text-taupe">
                  Último acceso: {u.ultimoAcceso ? fechaHoraLocal(u.ultimoAcceso) : "nunca"}
                </p>
              </div>
            </div>

            {editando?.id !== u.id && claveDe?.id !== u.id && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setClaveDe(null);
                    setErrEdicion({ nombre: "", roles: "" });
                    setEditando({
                      id: u.id,
                      nombre: u.nombre,
                      activo: u.activo,
                      roles: [...u.roles],
                    });
                  }}
                  className={`${BOTON_SUAVE} inline-flex items-center gap-2`}
                >
                  <Pencil size={14} />
                  Editar
                </button>
                <button
                  onClick={() => {
                    setEditando(null);
                    setErrClave("");
                    setClaveDe({ id: u.id, valor: "" });
                  }}
                  className={`${BOTON_SUAVE} inline-flex items-center gap-2`}
                >
                  <KeyRound size={14} />
                  Nueva contraseña
                </button>
              </div>
            )}

            {editando?.id === u.id && (
              <div className="mt-3 border-t border-arena pt-3">
                <label htmlFor={`e-nombre-${u.id}`} className="block text-sm">
                  Nombre
                </label>
                <input
                  id={`e-nombre-${u.id}`}
                  value={editando.nombre}
                  maxLength={100}
                  onChange={(e) => {
                    setEditando({ ...editando, nombre: e.target.value });
                    setErrEdicion({ ...errEdicion, nombre: "" });
                  }}
                  className={CAMPO}
                />
                <ErrorCampo texto={errEdicion.nombre} />

                <SelectorRoles
                  valor={editando.roles}
                  onCambio={(roles) => {
                    setEditando({ ...editando, roles });
                    setErrEdicion({ ...errEdicion, roles: "" });
                  }}
                  error={errEdicion.roles}
                />

                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editando.activo}
                    onChange={(e) => setEditando({ ...editando, activo: e.target.checked })}
                  />
                  Usuario activo
                </label>
                <p className="text-xs text-taupe">
                  Un usuario desactivado no puede iniciar sesión, pero conserva su historial.
                </p>

                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => guardarEdicion(u)}
                    disabled={enviando}
                    className={BOTON}
                  >
                    {enviando ? "Guardando…" : "Guardar"}
                  </button>
                  <button onClick={() => setEditando(null)} className={BOTON_SUAVE}>
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {claveDe?.id === u.id && (
              <div className="mt-3 border-t border-arena pt-3">
                <label htmlFor={`c-${u.id}`} className="block text-sm">
                  Nueva contraseña (mínimo 8 caracteres)
                </label>
                <CampoClave
                  id={`c-${u.id}`}
                  valor={claveDe.valor}
                  onCambio={(valor) => {
                    setClaveDe({ ...claveDe, valor });
                    setErrClave("");
                  }}
                  error={errClave}
                />
                <div className="mt-1 flex gap-2">
                  <button
                    onClick={() => guardarClave(u)}
                    disabled={enviando}
                    className={BOTON}
                  >
                    {enviando ? "Guardando…" : "Guardar contraseña"}
                  </button>
                  <button onClick={() => setClaveDe(null)} className={BOTON_SUAVE}>
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}