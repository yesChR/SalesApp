"use client";

import {Card} from "@heroui/react";

import type {MetodoPagoModel} from "@/lib/generated/prisma/models";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {MetodoPagoAcciones} from "./MetodoPagoAcciones";
import {MetodoPagoForm} from "./MetodoPagoForm";

const columns: DataTableColumn<MetodoPagoModel>[] = [
  {id: "nombre", name: "Nombre"},
  {
    id: "estado",
    name: "Estado",
    render: (m) => (
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          m.estado ? "bg-success-soft text-success" : "bg-default text-muted"
        }`}
      >
        {m.estado ? "Activo" : "Inactivo"}
      </span>
    ),
  },
  {
    id: "acciones",
    name: "Acciones",
    align: "center",
    render: (m) => <MetodoPagoAcciones metodoPago={m} />,
  },
];

export function MetodosPagoView({
  idEmprendimiento,
  metodosPago,
}: {
  idEmprendimiento: string;
  metodosPago: MetodoPagoModel[];
}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs
          items={[
            {label: "Inicio", href: "/"},
            {label: "Configuración"},
            {label: "Métodos de pago"},
          ]}
        />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear método de pago</Card.Title>
          </Card.Header>
          <Card.Content>
            <MetodoPagoForm idEmprendimiento={idEmprendimiento} />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={`${metodosPago.length} registrados`}
              columns={columns}
              rows={metodosPago}
              getRowKey={(m) => m.idMetodoPago}
              emptyMessage="No hay métodos de pago. Crea el primero arriba."
              searchKeys={["nombre"]}
              searchPlaceholder="Buscar método de pago…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
