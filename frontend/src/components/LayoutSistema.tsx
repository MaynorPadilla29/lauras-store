import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { LogOut, Store, UserRound } from "lucide-react";
import logo from "../assets/logo-isotipo.png";
import { NEGOCIO } from "../data/negocio";
import { cerrarSesion, obtenerSesion } from "../data/sesion";
import { MENU } from "../data/roles";

import { useNotificaciones } from "../data/notificaciones";

export default function LayoutSistema() {
  const [abierto, setAbierto] = useState(false);
  const sesion = obtenerSesion();
  const n = useNotificaciones();
  const menu = MENU.filter((m) =>
    sesion?.roles.some((r) => m.roles.includes(r)),
  );

  const grupos = menu.reduce<Record<string, typeof menu>>((acc, m) => {
    (acc[m.grupo] ??= []).push(m);
    return acc;
  }, {});

  const estiloEnlace = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl border px-4 py-2.5 text-sm transition ${
      isActive
        ? "border-dorado bg-dorado text-negro-calido font-semibold shadow-lg shadow-dorado/20"
        : "border-transparent text-marfil/80 hover:border-marfil/15 hover:bg-marfil/10"
    }`;

  const enlaceSecundario =
    "flex items-center gap-3 rounded-xl px-4 py-2 text-sm text-marfil/75 transition hover:bg-marfil/10 hover:text-marfil";

  return (
    <div className="min-h-screen bg-marfil md:flex">
      <header className="flex items-center justify-between bg-negro-calido px-4 py-3 text-marfil md:hidden">
        <div className="flex items-center gap-3">
          <img src={logo} alt="" className="h-9 w-9 object-contain" />
          <span className="font-titulo">{NEGOCIO.nombre}</span>
        </div>
        <button
          onClick={() => setAbierto(!abierto)}
          aria-label="Abrir menú"
          className="h-10 w-10 rounded-full bg-marfil/10 text-xl"
        >
          {abierto ? "✕" : "☰"}
        </button>
      </header>

      <aside
        className={`${abierto ? "block" : "hidden"} bg-negro-calido p-4 text-marfil md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col`}
      >
        <div className="hidden shrink-0 md:block">
          <div className="flex items-center gap-3 px-2 pt-2">
            <img src={logo} alt="" className="h-11 w-11 object-contain" />
            <div>
              <p className="font-titulo leading-tight">{NEGOCIO.nombre}</p>
              <p className="text-[10px] uppercase tracking-widest text-marfil/60">
                Sistema interno
              </p>
            </div>
          </div>
          <div className="mb-4 mt-4 h-px bg-gradient-to-r from-transparent via-dorado/60 to-transparent" />
        </div>

        <nav className="space-y-4 md:min-h-0 md:flex-1 md:overflow-y-auto md:pr-1 [scrollbar-color:rgba(250,246,239,0.25)_transparent] [scrollbar-width:thin]">
          {Object.entries(grupos).map(([grupo, items]) => (
            <div key={grupo}>
              <p className="mb-1 px-4 text-[10px] font-semibold uppercase tracking-widest text-marfil/50">
                {grupo}
              </p>
              <div className="space-y-1">
                {items.map((m) => (
                  <NavLink
                    key={m.ruta}
                    to={m.ruta}
                    onClick={() => setAbierto(false)}
                    className={estiloEnlace}
                  >
                    <m.icono size={18} strokeWidth={1.75} />
                    {m.texto}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="-mx-4 -mb-4 mt-4 shrink-0 bg-gradient-to-t from-dorado/10 to-transparent px-4 pb-4 pt-4">
          <div className="mb-3 h-px bg-gradient-to-r from-transparent via-dorado/60 to-transparent" />

          {sesion && (
            <div className="mb-2 flex items-center gap-3 px-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-dorado font-titulo text-sm text-negro-calido">
                {sesion.nombre.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-marfil">
                  {sesion.nombre}
                </p>
                <p className="truncate text-[11px] uppercase tracking-wider text-dorado">
                  {sesion.roles.join(" · ")}
                </p>
              </div>
            </div>
          )}

          <Link
            to="/cuenta"
            onClick={() => setAbierto(false)}
            className={enlaceSecundario}
          >
            <UserRound size={16} strokeWidth={1.75} />
            Mi cuenta
          </Link>
          <Link to="/" className={enlaceSecundario}>
            <Store size={16} strokeWidth={1.75} />
            Ver vitrina pública
          </Link>
          <Link
            to="/acceso"
            onClick={cerrarSesion}
            className="flex items-center gap-3 rounded-xl px-4 py-2 text-sm text-dorado transition hover:bg-marfil/10"
          >
            <LogOut size={16} strokeWidth={1.75} />
            Cerrar sesión
          </Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
        <div className="w-full max-w-6xl">
          <Outlet />
        </div>
      </main>
            <div className="fixed bottom-3 right-3 z-40 flex gap-1 text-xs">
        <button className="rounded bg-dorado px-2 py-1" onClick={() => n.exito("Venta registrada", "Ticket TP-2612-00005")}>Éxito</button>
        <button className="rounded bg-dorado px-2 py-1" onClick={() => n.error("No se pudo cerrar la caja", "El efectivo contado no es válido.")}>Error</button>
        <button className="rounded bg-dorado px-2 py-1" onClick={() => n.aviso("Hay cajas sin cerrar")}>Aviso</button>
        <button className="rounded bg-dorado px-2 py-1" onClick={() => n.info("Sesión iniciada")}>Info</button>
        <button
          className="rounded bg-dorado px-2 py-1"
          onClick={async () => {
            const ok = await n.confirmar({
              titulo: "¿Cerrar la caja de hoy?",
              mensaje: "Ya no se podrán registrar ventas.",
              textoConfirmar: "Sí, cerrar caja",
              tono: "peligro",
            });
            n.info(ok ? "Confirmado" : "Cancelado");
          }}
        >
          Confirmar
        </button>
      </div>
    </div>
  );
}
