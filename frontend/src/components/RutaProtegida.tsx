import { Navigate, Outlet } from "react-router-dom";
import { obtenerSesion } from "../data/sesion";
import { rutaInicial } from "../data/roles";

interface Props {
  roles?: string[];
}

export default function RutaProtegida({ roles }: Props) {
  const sesion = obtenerSesion();

  if (!sesion) return <Navigate to="/acceso" replace />;

  if (roles && !sesion.roles.some((r) => roles.includes(r))) {
    return <Navigate to={rutaInicial(sesion.roles)} replace />;
  }

  return <Outlet />;
}