"use client";

import {Card} from "@heroui/react";

import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

export function EmprendimientoView({nombre}: {nombre: string}) {
  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <PageBreadcrumbs
        items={[{label: "Inicio", href: "/"}, {label: "Mi emprendimiento"}]}
      />

      <Card className="p-4">
        <h1 className="text-lg font-semibold">{nombre}</h1>
        <div className="mt-3 flex items-center gap-2 text-sm text-muted">
          <span className="size-4 rounded-full bg-accent" />
          Color de marca del sistema
        </div>
      </Card>
    </div>
  );
}
