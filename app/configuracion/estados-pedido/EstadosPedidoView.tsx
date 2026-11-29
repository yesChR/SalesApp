"use client";

import {Card} from "@heroui/react";

import type {EstadoPedidoModel} from "@/lib/generated/prisma/models";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {EstadoPedidoAcciones} from "./EstadoPedidoAcciones";
import {EstadoPedidoForm} from "./EstadoPedidoForm";

const columns: DataTableColumn<EstadoPedidoModel>[] = [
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
    render: (e) => <EstadoPedidoAcciones estadoPedido={e} />,
  },
];

export function EstadosPedidoView({
  idEmprendimiento,
  estadosPedido,
}: {
  idEmprendimiento: string;
  estadosPedido: EstadoPedidoModel[];
}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs
          items={[
            {label: "Inicio", href: "/"},
            {label: "Configuración"},
            {label: "Estados de pedido"},
          ]}
        />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear estado de pedido</Card.Title>
          </Card.Header>
          <Card.Content>
            <EstadoPedidoForm idEmprendimiento={idEmprendimiento} />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={`${estadosPedido.length} registrados`}
              columns={columns}
              rows={estadosPedido}
              getRowKey={(e) => e.idEstadoPedido}
              emptyMessage="No hay estados de pedido. Crea el primero arriba."
              searchKeys={["nombre"]}
              searchPlaceholder="Buscar estado de pedido…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
