"use client";

import {useState} from "react";

import {Button, Description, Dropdown, Label, Separator} from "@heroui/react";
import {ArrowRightFromSquare, Key, Person} from "@gravity-ui/icons";

import {cerrarSesion} from "@/lib/services/auth";

import {CambiarPasswordModal} from "./CambiarPasswordModal";

import {Navigation} from "./Navigation";
import {NavList} from "./NavList";

export function AppShell({
  children,
  usuarioNombre,
  emprendimiento,
}: {
  children: React.ReactNode;
  usuarioNombre: string;
  emprendimiento: string;
}) {
  const [pwOpen, setPwOpen] = useState(false);

  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b border-separator bg-accent text-accent-foreground">
        <header className="flex h-16 items-center gap-3 px-4">
          <Navigation />

          <span className="text-lg font-semibold">SalesApp</span>

          <div className="flex-1" />

          <span className="hidden text-sm text-accent-foreground/80 sm:block">
            {usuarioNombre}
          </span>
          <Dropdown>
            <Button
              variant="ghost"
              isIconOnly
              aria-label="cuenta"
              className="text-accent-foreground"
            >
              <Person className="size-5" />
            </Button>
            <Dropdown.Popover>
              <Dropdown.Menu
                onAction={(key) => {
                  if (key === "salir") void cerrarSesion();
                  else if (key === "cuenta") setPwOpen(true);
                }}
              >
                <Dropdown.Item id="perfil" textValue="Cuenta" isDisabled>
                  <div className="flex h-8 items-start justify-center pt-px">
                    <Person className="size-4 shrink-0 text-muted" />
                  </div>
                  <div className="flex flex-col">
                    <Label>{usuarioNombre}</Label>
                    <Description>{emprendimiento}</Description>
                  </div>
                </Dropdown.Item>
                <Separator />
                <Dropdown.Item id="cuenta" textValue="Cambiar contraseña">
                  <div className="flex h-8 items-start justify-center pt-px">
                    <Key className="size-4 shrink-0 text-muted" />
                  </div>
                  <div className="flex flex-col">
                    <Label>Cambiar contraseña</Label>
                    <Description>Actualizá tu clave de acceso</Description>
                  </div>
                </Dropdown.Item>
                <Dropdown.Item id="salir" textValue="Cerrar sesión" variant="danger">
                  <div className="flex h-8 items-start justify-center pt-px">
                    <ArrowRightFromSquare className="size-4 shrink-0 text-danger" />
                  </div>
                  <div className="flex flex-col">
                    <Label>Cerrar sesión</Label>
                    <Description>Salir de tu cuenta</Description>
                  </div>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        </header>
      </nav>

      <div className="flex flex-1">
        <aside className="hidden md:flex w-64 flex-col gap-1 border-r border-separator p-4 sticky top-16 h-[calc(100vh-4rem)] shrink-0">
          <NavList />
        </aside>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <CambiarPasswordModal isOpen={pwOpen} onOpenChange={setPwOpen} />
    </>
  );
}
