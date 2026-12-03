"use client";

import {Card} from "@heroui/react";

import type {TipoVentaModel} from "@/lib/generated/prisma/models";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";
import {cambiarRequiereDireccion} from "@/lib/services/tipoVentas";

import {TipoVentaAcciones} from "./TipoVentaAcciones";
import {TipoVentaForm} from "./TipoVentaForm";

const columns: DataTableColumn<TipoVentaModel>[] = [
  {id: "nombre", name: "Nombre"},
  {
    id: "estado",
    name: "Estado",
    render: (t) => (
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          t.estado ? "bg-accent-soft text-accent" : "bg-default text-muted"
        }`}
      >
        {t.estado ? "Activo" : "Inactivo"}
      </span>
    ),
  },
  {
    id: "direccion",
    name: "Dirección",
    render: (t) => (
      <button
        type="button"
        onClick={() => cambiarRequiereDireccion(t.idTipoVenta, !t.requiereDireccion)}
        title="Si este tipo de venta pide lugar de entrega"
        className={`cursor-pointer rounded-full px-2 py-0.5 text-xs transition-colors ${
          t.requiereDireccion
            ? "bg-accent-soft text-accent"
            : "bg-default text-muted hover:bg-accent-soft/60"
        }`}
      >
        {t.requiereDireccion ? "Sí" : "No"}
      </button>
    ),
  },
  {
    id: "acciones",
    name: "Acciones",
    align: "center",
    render: (t) => <TipoVentaAcciones tipoVenta={t} />,
  },
];

export function TiposVentaView({
  idEmprendimiento,
  tiposVenta,
}: {
  idEmprendimiento: string;
  tiposVenta: TipoVentaModel[];
}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs
          items={[
            {label: "Inicio", href: "/"},
            {label: "Configuración"},
            {label: "Tipos de venta"},
          ]}
        />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear tipo de venta</Card.Title>
          </Card.Header>
          <Card.Content>
            <TipoVentaForm idEmprendimiento={idEmprendimiento} />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={`${tiposVenta.length} registrados`}
              columns={columns}
              rows={tiposVenta}
              getRowKey={(t) => t.idTipoVenta}
              emptyMessage="No hay tipos de venta. Crea el primero arriba."
              searchKeys={["nombre"]}
              searchPlaceholder="Buscar tipo de venta…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
