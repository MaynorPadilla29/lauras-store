import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  actualizarUsuario,
  crearUsuario,
  obtenerUsuarios,
  restablecerPassword,
  SesionVencidaError,
} from "../data/api";
import type { UsuarioAdmin } from "../data/api";
import { fechaHoraLocal } from "../data/formato";

const ROLES = ["Administrador", "Cajera", "Publicador"];

const CAMPO =
  "mt-1 w-full rounded-xl border border-arena bg-marfil px-4 py-3 text-sm outline-none focus:border-dorado";
const BOTON =
  "rounded-lg bg-negro-calido px-4 py-2 text-sm font-semibold text-marfil disabled:opacity-40";
const BOTON_SUAVE = "rounded-lg bg-arena px-4 py-2 text-sm";

const NUEVO_VACIO = { nombre: "", nombreUsuario: "", password: "", roles: [] as string[] };

function SelectorRoles({
  valor,
  onCambio,
}: {
  valor: string[];
  onCambio: (roles: string[]) => void;
}) {
  function alternar(rol: string) {
    onCambio(valor.includes(rol) ? valor.filter((r) => r !== rol) : [...valor, rol]);
  }

  return (
    <fieldset className="mt-3">
      <legend className="text-sm">Roles</legend>
      <div className="mt-1 flex flex-wrap gap-4">
        {ROLES.map((rol) => (
          <label key={rol} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={valor.includes(rol)}
              onChange={() => alternar(rol)}
            />
            {rol}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Usuarios() {
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [version, setVersion] = useState(0);

  const [mostrarNuevo, setMostrarNuevo] = useState(false);
  const [nuevo, setNuevo] = useState(NUEVO_VACIO);

  const [editando, setEditando] = useState<{
    id: number;
    nombre: string;
    activo: boolean;
    roles: string[];
  } | null>(null);
  const [claveDe, setClaveDe] = useState<{ id: number; valor: string } | null>(null);

  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState("");
  const [aviso, setAviso] = useState("");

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

  async function ejecutar(accion: () => Promise<unknown>, alExito: () => void) {
    setErrorForm("");
    setAviso("");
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
      setErrorForm(e instanceof Error ? e.message : "No se pudo completar la operación.");
    } finally {
      setEnviando(false);
    }
  }

  function crear(e: FormEvent) {
    e.preventDefault();
    ejecutar(
      () =>
        crearUsuario({
          nombre: nuevo.nombre.trim(),
          nombreUsuario: nuevo.nombreUsuario.trim(),
          password: nuevo.password,
          roles: nuevo.roles,
        }),
      () => {
        setNuevo(NUEVO_VACIO);
        setMostrarNuevo(false);
        setAviso("Usuario creado.");
      },
    );
  }

  function guardarEdicion() {
    if (!editando) return;
    ejecutar(
      () =>
        actualizarUsuario(editando.id, {
          nombre: editando.nombre.trim(),
          activo: editando.activo,
          roles: editando.roles,
        }),
      () => {
        setEditando(null);
        setAviso("Cambios guardados. Si el usuario tiene sesión abierta, verá los roles nuevos al volver a entrar.");
      },
    );
  }

  function guardarClave() {
    if (!claveDe) return;
    ejecutar(
      () => restablecerPassword(claveDe.id, claveDe.valor),
      () => {
        setClaveDe(null);
        setAviso("Contraseña restablecida.");
      },
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titulo text-3xl">Usuarios</h1>
        <button
          onClick={() => {
            setMostrarNuevo(!mostrarNuevo);
            setErrorForm("");
          }}
          className={BOTON}
        >
          {mostrarNuevo ? "Cancelar" : "Nuevo usuario"}
        </button>
      </div>

      {aviso && <p className="mb-4 text-sm text-taupe">{aviso}</p>}
      {errorForm && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {errorForm}
        </p>
      )}

      {mostrarNuevo && (
        <form
          onSubmit={crear}
          className="mb-6 rounded-2xl border border-arena bg-white/60 p-4"
        >
          <h2 className="font-titulo text-xl">Nuevo usuario</h2>

          <label htmlFor="n-nombre" className="mt-3 block text-sm">
            Nombre
          </label>
          <input
            id="n-nombre"
            value={nuevo.nombre}
            maxLength={100}
            onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })}
            className={CAMPO}
          />

          <label htmlFor="n-usuario" className="mt-3 block text-sm">
            Usuario (para entrar)
          </label>
          <input
            id="n-usuario"
            value={nuevo.nombreUsuario}
            maxLength={50}
            autoComplete="off"
            onChange={(e) => setNuevo({ ...nuevo, nombreUsuario: e.target.value })}
            className={CAMPO}
          />

          <label htmlFor="n-clave" className="mt-3 block text-sm">
            Contraseña inicial (mínimo 8 caracteres)
          </label>
          <input
            id="n-clave"
            type="password"
            autoComplete="new-password"
            value={nuevo.password}
            onChange={(e) => setNuevo({ ...nuevo, password: e.target.value })}
            className={CAMPO}
          />

          <SelectorRoles
            valor={nuevo.roles}
            onCambio={(roles) => setNuevo({ ...nuevo, roles })}
          />

          <button type="submit" disabled={enviando} className={`${BOTON} mt-4`}>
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
            className={`rounded-2xl border border-arena bg-white/60 p-4 ${
              u.activo ? "" : "opacity-60"
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-titulo text-lg">{u.nombre}</p>
              <p className="text-xs text-taupe">
                {u.activo ? "Activo" : "Desactivado"}
              </p>
            </div>
            <p className="text-sm text-taupe">
              {u.nombreUsuario} · {u.roles.join(", ")}
            </p>
            <p className="text-xs text-taupe">
              Último acceso: {u.ultimoAcceso ? fechaHoraLocal(u.ultimoAcceso) : "nunca"}
            </p>

            {editando?.id !== u.id && claveDe?.id !== u.id && (
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => {
                    setClaveDe(null);
                    setErrorForm("");
                    setEditando({
                      id: u.id,
                      nombre: u.nombre,
                      activo: u.activo,
                      roles: [...u.roles],
                    });
                  }}
                  className={BOTON_SUAVE}
                >
                  Editar
                </button>
                <button
                  onClick={() => {
                    setEditando(null);
                    setErrorForm("");
                    setClaveDe({ id: u.id, valor: "" });
                  }}
                  className={BOTON_SUAVE}
                >
                  Nueva contraseña
                </button>
              </div>
            )}

            {editando?.id === u.id && (
              <div className="mt-3">
                <label htmlFor={`e-nombre-${u.id}`} className="block text-sm">
                  Nombre
                </label>
                <input
                  id={`e-nombre-${u.id}`}
                  value={editando.nombre}
                  maxLength={100}
                  onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
                  className={CAMPO}
                />

                <SelectorRoles
                  valor={editando.roles}
                  onCambio={(roles) => setEditando({ ...editando, roles })}
                />

                <label className="mt-3 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editando.activo}
                    onChange={(e) => setEditando({ ...editando, activo: e.target.checked })}
                  />
                  Usuario activo
                </label>

                <div className="mt-3 flex gap-2">
                  <button onClick={guardarEdicion} disabled={enviando} className={BOTON}>
                    {enviando ? "Guardando…" : "Guardar"}
                  </button>
                  <button onClick={() => setEditando(null)} className={BOTON_SUAVE}>
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {claveDe?.id === u.id && (
              <div className="mt-3">
                <label htmlFor={`c-${u.id}`} className="block text-sm">
                  Nueva contraseña (mínimo 8 caracteres)
                </label>
                <input
                  id={`c-${u.id}`}
                  type="password"
                  autoComplete="new-password"
                  value={claveDe.valor}
                  onChange={(e) => setClaveDe({ ...claveDe, valor: e.target.value })}
                  className={CAMPO}
                />
                <div className="mt-3 flex gap-2">
                  <button onClick={guardarClave} disabled={enviando} className={BOTON}>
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