"use client";

import {Button, Description, Dropdown, Label} from "@heroui/react";
import {
  ArrowRightFromSquare,
  ArrowRightToSquare,
  Person,
} from "@gravity-ui/icons";

import {Navigation} from "./Navigation";
import {NavList} from "./NavList";

export function AppShell({children}: {children: React.ReactNode}) {
  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b border-separator bg-accent text-accent-foreground">
        <header className="flex h-16 items-center gap-3 px-4">
          <Navigation />

          <span className="text-lg font-semibold">SalesApp</span>

          <div className="flex-1" />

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
              <Dropdown.Menu>
                <Dropdown.Item id="entrar" textValue="Iniciar sesión" isDisabled>
                  <div className="flex h-8 items-start justify-center pt-px">
                    <ArrowRightToSquare className="size-4 shrink-0 text-muted" />
                  </div>
                  <div className="flex flex-col">
                    <Label>Iniciar sesión</Label>
                    <Description>Disponible cuando activemos cuentas</Description>
                  </div>
                </Dropdown.Item>
                <Dropdown.Item id="salir" textValue="Cerrar sesión" variant="danger" isDisabled>
                  <div className="flex h-8 items-start justify-center pt-px">
                    <ArrowRightFromSquare className="size-4 shrink-0 text-danger" />
                  </div>
                  <div className="flex flex-col">
                    <Label>Cerrar sesión</Label>
                    <Description>Disponible cuando activemos cuentas</Description>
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
    </>
  );
}
