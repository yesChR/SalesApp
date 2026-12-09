import type {ComponentType, SVGProps} from "react";

import {BookOpen, Box, Calendar, House, Persons, Receipt, Wallet} from "@gravity-ui/icons";

export type NavItem = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  href: string;
};

export const navSections: NavItem[] = [
  {icon: House, label: "Inicio", href: "/"},
  {icon: Receipt, label: "Pedidos", href: "/pedidos"},
  {icon: Persons, label: "Clientes", href: "/clientes"},
  {icon: Box, label: "Productos", href: "/productos"},
  {icon: Wallet, label: "Gastos", href: "/gastos"},
  {icon: Calendar, label: "Sesiones de venta", href: "/eventos"},
];

export const catalogsGroup: Omit<NavItem, "href"> = {
  icon: BookOpen,
  label: "Catálogos",
};

export const catalogItems: {label: string; href: string}[] = [
  {label: "Estados de pedido", href: "/configuracion/estados-pedido"},
  {label: "Tipos de venta", href: "/configuracion/tipos-venta"},
  {label: "Métodos de pago", href: "/configuracion/metodos-pago"},
  {label: "Insumos", href: "/insumos"},
  {label: "Lugares de venta", href: "/lugares-venta"},
];

