"use client";

import { Button } from "@heroui/react";
import { Person } from "@gravity-ui/icons";
import { Navigation } from "./Navigation";
import { NavList } from "./NavList";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b border-separator bg-accent text-accent-foreground">
        <header className="flex h-16 items-center gap-3 px-4">
          <Navigation />

          <span className="text-lg font-semibold">SalesApp</span>

          <div className="flex-1" />

          <Button variant="ghost" isIconOnly aria-label="cuenta" className="text-accent-foreground">
            <Person className="size-5" />
          </Button>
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
