import { Navigate, Outlet } from "react-router-dom";
import { obtenerSesion } from "../data/sesion";

export default function RutaProtegida() {
  return obtenerSesion() ? <Outlet /> : <Navigate to="/acceso" replace />;
}