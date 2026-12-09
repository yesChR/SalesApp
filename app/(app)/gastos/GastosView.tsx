"use client";

import {Card, Link} from "@heroui/react";
import {FileArrowUp} from "@gravity-ui/icons";

import {CsvButton} from "@/components/ui/CsvButton";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {ImagenLightbox} from "@/components/ui/ImagenLightbox";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {fmtCRC} from "../eventos/ProductosSelector";

import {GastoAcciones} from "./GastoAcciones";
import {GastoForm} from "./GastoForm";

const fmtFecha = (d: Date) =>
  new Date(d).toLocaleDateString("es-CR", {day: "numeric", month: "short", year: "numeric"});

export type GastoItem = {
  idGasto: string;
  monto: number;
  categoria: string;
  descripcion: string | null;
  fecha: Date;
  eventoNombre: string | null;
  archivo: {ruta: string; tipo: string | null} | null;
};

const columns: DataTableColumn<GastoItem>[] = [
  {id: "fecha", name: "Fecha", render: (g) => fmtFecha(g.fecha)},
  {
    id: "categoria",
    name: "Categoría",
    render: (g) => (
      <span className="rounded-full bg-danger-soft px-2 py-0.5 text-xs text-danger">
        {g.categoria}
      </span>
    ),
  },
  {
    id: "descripcion",
    name: "Descripción",
    render: (g) => g.descripcion ?? <span className="text-muted">—</span>,
  },
  {
    id: "evento",
    name: "Sesión",
    render: (g) =>
      g.eventoNombre ? (
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
          {g.eventoNombre}
        </span>
      ) : (
        <span className="text-muted">General</span>
      ),
  },
  {
    id: "factura",
    name: "Factura",
    align: "center",
    render: (g) => {
      if (!g.archivo) return <span className="text-muted">—</span>;
      if (g.archivo.tipo?.startsWith("image/")) {
        return (
          <ImagenLightbox
            src={g.archivo.ruta}
            nombre={`Factura · ${g.categoria}`}
            className="size-9"
          />
        );
      }
      return (
        <Link
          href={g.archivo.ruta}
          target="_blank"
          className="inline-flex items-center gap-1 text-xs font-medium text-accent"
        >
          <FileArrowUp className="size-4" />
          Ver PDF
        </Link>
      );
    },
  },
  {
    id: "monto",
    name: "Monto",
    align: "right",
    render: (g) => <span className="font-semibold">{fmtCRC(g.monto)}</span>,
  },
  {
    id: "acciones",
    name: "Acciones",
    align: "center",
    render: (g) => <GastoAcciones gasto={g} />,
  },
];

export function GastosView({
  idEmprendimiento,
  eventos,
  gastos,
}: {
  idEmprendimiento: string;
  eventos: {idEvento: string; nombre: string}[];
  gastos: GastoItem[];
}) {
  const ahora = new Date();
  const delMes = gastos.filter(
    (g) =>
      g.fecha.getFullYear() === ahora.getFullYear() && g.fecha.getMonth() === ahora.getMonth(),
  );
  const totalMes = delMes.reduce((a, g) => a + g.monto, 0);

  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs items={[{label: "Inicio", href: "/"}, {label: "Gastos"}]} />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Registrar gasto</Card.Title>
          </Card.Header>
          <Card.Content>
            <GastoForm idEmprendimiento={idEmprendimiento} eventos={eventos} />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={`${gastos.length} registrados · este mes: ${fmtCRC(totalMes)}`}
              columns={columns}
              toolbarExtras={(visibles) => (
                <CsvButton
                  filename="gastos.csv"
                  headers={["Fecha", "Categoría", "Descripción", "Sesión", "Monto", "Factura"]}
                  rows={visibles.map((g) => [
                    fmtFecha(g.fecha),
                    g.categoria,
                    g.descripcion,
                    g.eventoNombre ?? "General",
                    g.monto,
                    g.archivo ? "Sí" : "No",
                  ])}
                />
              )}
              rows={gastos}
              getRowKey={(g) => g.idGasto}
              emptyMessage="No hay gastos. Registrá el primero arriba."
              searchKeys={["categoria", "descripcion"]}
              searchPlaceholder="Buscar gasto…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
