"use client";

import {Button, Card} from "@heroui/react";
import {Power, TrashBin} from "@gravity-ui/icons";

import type {ResidenciaModel} from "@/lib/generated/prisma/models";
import {cambiarEstadoResidencia, eliminarResidencia} from "@/lib/services/residencias";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";

import {EditarResidenciaModal} from "./EditarResidenciaModal";
import {ResidenciaForm} from "./ResidenciaForm";

const columns: DataTableColumn<ResidenciaModel>[] = [
  {id: "nombre", name: "Nombre"},
  {
    id: "activa",
    name: "Estado",
    render: (r) => (
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          r.activa ? "bg-success-soft text-success" : "bg-default text-muted"
        }`}
      >
        {r.activa ? "Activa" : "Inactiva"}
      </span>
    ),
  },
  {
    id: "acciones",
    name: "Acciones",
    align: "center",
    render: (r) => (
      <div className="flex justify-center gap-1">
        <EditarResidenciaModal residencia={r} />
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label={r.activa ? "Desactivar" : "Activar"}
          onPress={() => cambiarEstadoResidencia(r.idResidencia, !r.activa)}
        >
          <Power className="size-4" />
        </Button>
        <Button
          variant="danger-soft"
          isIconOnly
          size="sm"
          aria-label="Eliminar"
          onPress={() => eliminarResidencia(r.idResidencia)}
        >
          <TrashBin className="size-4" />
        </Button>
      </div>
    ),
  },
];

export function ResidenciasView({residencias}: {residencias: ResidenciaModel[]}) {
  return (
    <div className="p-4 md:p-6">
      <h1 className="mb-4 text-xl font-semibold">Residencias</h1>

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
