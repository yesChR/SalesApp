"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect, useState} from "react";

import {ChevronDown} from "@gravity-ui/icons";

import {catalogItems, catalogsGroup, navSections} from "./navItems";

const linkClass = (active: boolean) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-default ${
    active ? "bg-default font-semibold" : "text-foreground"
  }`;

const isCatalogRoute = (path: string) =>
  path.startsWith("/configuracion") ||
  path === "/lugares-venta" ||
  path === "/insumos";

export function NavList() {
  const pathname = usePathname();
  const [open, setOpen] = useState(isCatalogRoute(pathname));

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const abrirEnGrande = (e: MediaQueryList | MediaQueryListEvent) => {
      if (e.matches) setOpen(true);
    };
    abrirEnGrande(mq);
    mq.addEventListener("change", abrirEnGrande);
    return () => mq.removeEventListener("change", abrirEnGrande);
  }, []);

  return (
    <nav className="flex flex-col gap-1">
      {navSections.map((item) => (
        <Link key={item.href} href={item.href} className={linkClass(pathname === item.href)}>
          <item.icon className="size-5 text-muted" />
          {item.label}
        </Link>
      ))}

      <div className="my-2 border-t border-separator" />

      <button type="button" onClick={() => setOpen(!open)} className={linkClass(false)}>
        <catalogsGroup.icon className="size-5 text-muted" />
        <span className="flex-1 text-left">{catalogsGroup.label}</span>
        <ChevronDown className={`size-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="flex flex-col gap-1">
          {catalogItems.map((item) => (
            <Link key={item.href} href={item.href} className={`${linkClass(pathname === item.href)} pl-10`}>
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
