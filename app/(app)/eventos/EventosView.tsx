"use client";

import {Card} from "@heroui/react";

import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {EventoCard} from "./EventoCard";
import type {EventoLista} from "./EventoAcciones";
import {EventoForm} from "./EventoForm";
import type {ProductoEvento} from "./ProductosSelector";

export function EventosView({
  idEmprendimiento,
  eventos,
  productos,
}: {
  idEmprendimiento: string;
  eventos: EventoLista[];
  productos: ProductoEvento[];
}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs
          items={[{label: "Inicio", href: "/"}, {label: "Sesiones de venta"}]}
        />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear sesión de venta</Card.Title>
          </Card.Header>
          <Card.Content>
            <EventoForm idEmprendimiento={idEmprendimiento} productos={productos} />
          </Card.Content>
        </Card>

        {eventos.length === 0 ? (
          <Card>
            <Card.Content>
              <p className="py-4 text-center text-sm text-muted">
                No hay sesiones de venta. Crea el primero arriba.
              </p>
            </Card.Content>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {eventos.map((e) => (
              <EventoCard key={e.idEvento} evento={e} productos={productos} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
