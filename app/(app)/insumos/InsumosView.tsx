"use client";

import {Card} from "@heroui/react";

import type {InsumoModel} from "@/lib/generated/prisma/models";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {fmtCRC} from "../eventos/ProductosSelector";

import {InsumoAcciones} from "./InsumoAcciones";
import {InsumoForm} from "./InsumoForm";

export type InsumoItem = Omit<InsumoModel, "costoUnitario"> & {costoUnitario: number};

const columns: DataTableColumn<InsumoItem>[] = [
  {id: "nombre", name: "Nombre"},
  {id: "unidad", name: "Unidad"},
  {
    id: "costoUnitario",
    name: "Costo por unidad",
    render: (i) => (
      <span className="font-semibold">
        {fmtCRC(Number(i.costoUnitario))}
        <span className="ml-1 text-xs font-normal text-muted">/ {i.unidad}</span>
      </span>
    ),
  },
  {
    id: "estado",
    name: "Estado",
    render: (i) => (
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          i.estado ? "bg-accent-soft text-accent" : "bg-default text-muted"
        }`}
      >
        {i.estado ? "Activo" : "Inactivo"}
      </span>
    ),
  },
  {
    id: "acciones",
    name: "Acciones",
    align: "center",
    render: (i) => <InsumoAcciones insumo={i} />,
  },
];

export function InsumosView({
  idEmprendimiento,
  insumos,
}: {
  idEmprendimiento: string;
  insumos: InsumoItem[];
}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs items={[{label: "Inicio", href: "/"}, {label: "Insumos"}]} />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear insumo</Card.Title>
          </Card.Header>
          <Card.Content>
            <p className="mb-3 text-xs text-muted">
              Materias primas con su costo por unidad — se usan en el costeo de productos
            </p>
            <InsumoForm idEmprendimiento={idEmprendimiento} />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={`${insumos.length} registrados`}
              columns={columns}
              rows={insumos}
              getRowKey={(i) => i.idInsumo}
              emptyMessage="No hay insumos. Crea el primero arriba."
              searchKeys={["nombre", "unidad"]}
              searchPlaceholder="Buscar insumo…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
