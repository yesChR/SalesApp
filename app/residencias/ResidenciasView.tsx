"use client";

import {Card} from "@heroui/react";

import type {ResidenciaModel} from "@/lib/generated/prisma/models";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {ResidenciaAcciones} from "./ResidenciaAcciones";
import {ResidenciaForm} from "./ResidenciaForm";

const columns: DataTableColumn<ResidenciaModel>[] = [
  {id: "nombre", name: "Nombre"},
  {
    id: "estado",
    name: "Estado",
    render: (r) => (
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          r.estado ? "bg-success-soft text-success" : "bg-default text-muted"
        }`}
      >
        {r.estado ? "Activa" : "Inactiva"}
      </span>
    ),
  },
  {
    id: "acciones",
    name: "Acciones",
    align: "center",
    render: (r) => <ResidenciaAcciones residencia={r} />,
  },
];

export function ResidenciasView({residencias}: {residencias: ResidenciaModel[]}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs items={[{label: "Inicio", href: "/"}, {label: "Residencias"}]} />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear residencia</Card.Title>
          </Card.Header>
          <Card.Content>
            <ResidenciaForm />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={`${residencias.length} registradas`}
              columns={columns}
              rows={residencias}
              getRowKey={(r) => r.idResidencia}
              emptyMessage="No hay residencias. Crea la primera arriba."
              searchKeys={["nombre"]}
              searchPlaceholder="Buscar residencia…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
