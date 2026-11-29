"use client";

import {Card} from "@heroui/react";

import type {EstadoEventoModel} from "@/lib/generated/prisma/models";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {EstadoEventoAcciones} from "./EstadoEventoAcciones";
import {EstadoEventoForm} from "./EstadoEventoForm";

const columns: DataTableColumn<EstadoEventoModel>[] = [
  {id: "nombre", name: "Nombre"},
  {
    id: "estado",
    name: "Estado",
    render: (e) => (
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          e.estado ? "bg-success-soft text-success" : "bg-default text-muted"
        }`}
      >
        {e.estado ? "Activo" : "Inactivo"}
      </span>
    ),
  },
  {
    id: "acciones",
    name: "Acciones",
    align: "center",
    render: (e) => <EstadoEventoAcciones estadoEvento={e} />,
  },
];

export function EstadosEventoView({
  idEmprendimiento,
  estadosEvento,
}: {
  idEmprendimiento: string;
  estadosEvento: EstadoEventoModel[];
}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs
          items={[
            {label: "Inicio", href: "/"},
            {label: "Configuración"},
            {label: "Estados de evento"},
          ]}
        />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear estado de evento</Card.Title>
          </Card.Header>
          <Card.Content>
            <EstadoEventoForm idEmprendimiento={idEmprendimiento} />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={`${estadosEvento.length} registrados`}
              columns={columns}
              rows={estadosEvento}
              getRowKey={(e) => e.idEstadoEvento}
              emptyMessage="No hay estados de evento. Crea el primero arriba."
              searchKeys={["nombre"]}
              searchPlaceholder="Buscar estado de evento…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
