"use client";

import {Card} from "@heroui/react";

import type {EstadoEventoModel} from "@/lib/generated/prisma/models";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {EventoCard} from "./EventoCard";
import type {EventoLista} from "./EventoAcciones";
import {EventoForm} from "./EventoForm";
import type {ProductoEvento} from "./ProductosSelector";

export function EventosView({
  idEmprendimiento,
  eventos,
  estadosEvento,
  productos,
}: {
  idEmprendimiento: string;
  eventos: EventoLista[];
  estadosEvento: EstadoEventoModel[];
  productos: ProductoEvento[];
}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs
          items={[{label: "Inicio", href: "/"}, {label: "Eventos"}]}
        />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear evento</Card.Title>
          </Card.Header>
          <Card.Content>
            <EventoForm
              idEmprendimiento={idEmprendimiento}
              estadosEvento={estadosEvento}
              productos={productos}
            />
          </Card.Content>
        </Card>

        {eventos.length === 0 ? (
          <Card>
            <Card.Content>
              <p className="py-4 text-center text-sm text-muted">
                No hay eventos. Crea el primero arriba.
              </p>
            </Card.Content>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {eventos.map((e) => (
              <EventoCard
                key={e.idEvento}
                evento={e}
                estadosEvento={estadosEvento}
                productos={productos}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
