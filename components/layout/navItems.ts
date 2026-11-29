import type {ComponentType, SVGProps} from "react";

import {BookOpen, Box, Calendar, Factory, House, Persons, Receipt} from "@gravity-ui/icons";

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
  {icon: Calendar, label: "Eventos", href: "/eventos"},
];

export const catalogsGroup: Omit<NavItem, "href"> = {
  icon: BookOpen,
  label: "Catálogos",
};

export const catalogItems: {label: string; href: string}[] = [
  {label: "Estados de pedido", href: "/configuracion/estados-pedido"},
  {label: "Estados de cliente", href: "/configuracion/estados-cliente"},
  {label: "Estados de evento", href: "/configuracion/estados-evento"},
  {label: "Tipos de venta", href: "/configuracion/tipos-venta"},
  {label: "Métodos de pago", href: "/configuracion/metodos-pago"},
  {label: "Residencias", href: "/residencias"},
];

export const businessItem: NavItem = {
  icon: Factory,
  label: "Mi emprendimiento",
  href: "/emprendimiento",
};
