import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import logo from "../assets/logo-isotipo.png";
import { NEGOCIO } from "../data/negocio";
import { cerrarSesion } from "../data/sesion";

const MENU = [
  { texto: "Punto de venta", ruta: "/pos" },
  { texto: "Ventas de hoy", ruta: "/ventas" },
  { texto: "Caja", ruta: "/caja" },
  { texto: "Publicador web", ruta: "/panel" },
];

export default function LayoutSistema() {
  const [abierto, setAbierto] = useState(false);

  const estiloEnlace = ({ isActive }: { isActive: boolean }) =>
    `block rounded-xl px-4 py-3 text-sm transition ${
      isActive
        ? "bg-dorado text-negro-calido font-semibold"
        : "text-marfil/80 hover:bg-marfil/10"
    }`;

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
        className={`${abierto ? "block" : "hidden"} bg-negro-calido p-4 text-marfil md:sticky md:top-0 md:block md:h-screen md:w-64 md:shrink-0`}
      >
        <div className="hidden items-center gap-3 px-2 pb-6 pt-2 md:flex">
          <img src={logo} alt="" className="h-11 w-11 object-contain" />
          <div>
            <p className="font-titulo leading-tight">{NEGOCIO.nombre}</p>
            <p className="text-[10px] uppercase tracking-widest text-marfil/60">
              Sistema interno
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          {MENU.map((m) => (
            <NavLink
              key={m.ruta}
              to={m.ruta}
              onClick={() => setAbierto(false)}
              className={estiloEnlace}
            >
              {m.texto}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 border-t border-marfil/15 pt-4 md:absolute md:bottom-4 md:left-4 md:right-4">
          <Link
            to="/"
            className="block px-4 py-2 text-xs text-marfil/60 hover:text-marfil"
          >
            Ver vitrina pública
          </Link>
          <Link
            to="/acceso"
            onClick={cerrarSesion}
            className="block px-4 py-2 text-xs text-marfil/60 hover:text-marfil"
          >
            Cerrar sesión
          </Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
        <div className="w-full max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
