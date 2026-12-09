"use client";

import {Card} from "@heroui/react";

import type {ResidenciaModel} from "@/lib/generated/prisma/models";
import {CsvButton} from "@/components/ui/CsvButton";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {ClienteAcciones, type ClienteConResidencia} from "./ClienteAcciones";
import {ClienteForm} from "./ClienteForm";

const columns: DataTableColumn<ClienteConResidencia>[] = [
  {
    id: "nombre",
    name: "Nombre",
    render: (c) => `${c.nombre} ${c.apellido ?? ""}`.trim(),
  },
  {id: "celular", name: "Celular"},
  {id: "sinpe", name: "SINPE", render: (c) => c.sinpe ?? "—"},
  {
    id: "residencia",
    name: "Lugar de venta",
    render: (c) => c.residencia?.nombre ?? "—",
  },
  {
    id: "estado",
    name: "Estado",
    render: (c) => (
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          c.estado ? "bg-accent-soft text-accent" : "bg-default text-muted"
        }`}
      >
        {c.estado ? "Activo" : "Inactivo"}
      </span>
    ),
  },
];

export function ClientesView({
  idEmprendimiento,
  clientes,
  residencias,
}: {
  idEmprendimiento: string;
  clientes: ClienteConResidencia[];
  residencias: ResidenciaModel[];
}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs
          items={[{label: "Inicio", href: "/"}, {label: "Clientes"}]}
        />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear cliente</Card.Title>
          </Card.Header>
          <Card.Content>
            <ClienteForm idEmprendimiento={idEmprendimiento} residencias={residencias} />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={`${clientes.length} registrados`}
              columns={[
                ...columns,
                {
                  id: "acciones",
                  name: "Acciones",
                  align: "center",
                  render: (c) => <ClienteAcciones cliente={c} residencias={residencias} />,
                },
              ]}
              toolbarExtras={(visibles) => (
                <CsvButton
                  filename="clientes.csv"
                  headers={["Nombre", "Apellido", "Celular", "SINPE", "Lugar de venta", "Estado"]}
                  rows={visibles.map((c) => [
                    c.nombre,
                    c.apellido,
                    c.celular,
                    c.sinpe,
                    c.residencia?.nombre,
                    c.estado ? "Activo" : "Inactivo",
                  ])}
                />
              )}
              rows={clientes}
              getRowKey={(c) => c.idCliente}
              emptyMessage="No hay clientes. Crea el primero arriba."
              searchText={(c) => [c.nombre, c.apellido, c.celular, c.sinpe, c.residencia?.nombre]}
              searchPlaceholder="Buscar cliente…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
