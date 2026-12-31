import {
  Globe,
  Package,
  Receipt,
  ShoppingCart,
  Users,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const ROLES_CAJA = ["Administrador", "Cajera"];
export const ROLES_PUBLICADOR = ["Administrador", "Publicador"];
export const ROLES_ADMIN = ["Administrador"];

export interface ItemMenu {
  texto: string;
  ruta: string;
  roles: string[];
  grupo: string;
  icono: LucideIcon;
}

export const MENU: ItemMenu[] = [
  {
    texto: "Punto de venta",
    ruta: "/pos",
    roles: ROLES_CAJA,
    grupo: "Ventas",
    icono: ShoppingCart,
  },
  {
    texto: "Ventas de hoy",
    ruta: "/ventas",
    roles: ROLES_CAJA,
    grupo: "Ventas",
    icono: Receipt,
  },
  {
    texto: "Caja",
    ruta: "/caja",
    roles: ROLES_CAJA,
    grupo: "Ventas",
    icono: Wallet,
  },
  {
    texto: "Publicador web",
    ruta: "/panel",
    roles: ROLES_PUBLICADOR,
    grupo: "Tienda web",
    icono: Globe,
  },
  {
    texto: "Fardos",
    ruta: "/fardos",
    roles: ROLES_ADMIN,
    grupo: "Negocio",
    icono: Package,
  },
  {
    texto: "Usuarios",
    ruta: "/usuarios",
    roles: ROLES_ADMIN,
    grupo: "Administración",
    icono: Users,
  },
];

export function rutaInicial(roles: string[]): string {
  const item = MENU.find((m) => m.roles.some((r) => roles.includes(r)));
  return item ? item.ruta : "/acceso";
}
