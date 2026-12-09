"use client";

import {Card} from "@heroui/react";

import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {ImagenLightbox} from "@/components/ui/ImagenLightbox";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {fmtCRC} from "../eventos/ProductosSelector";

import {
  ProductoAcciones,
  type InsumoOpcion,
  type ProductoLista,
} from "./ProductoAcciones";
import {ProductoForm} from "./ProductoForm";

const columns = (insumos: InsumoOpcion[]): DataTableColumn<ProductoLista>[] => [
  {
    id: "imagen",
    name: "Imagen",
    render: (p) =>
      p.archivo?.ruta ? (
        <ImagenLightbox src={p.archivo.ruta} nombre={p.nombre} />
      ) : (
        <span className="text-muted">—</span>
      ),
  },
  {id: "nombre", name: "Nombre"},
  {
    id: "precio",
    name: "Precio",
    align: "right",
    render: (p) => fmtCRC(p.precio),
  },
  {
    id: "costo",
    name: "Costo",
    align: "right",
    render: (p) =>
      p.costo !== null ? (
        fmtCRC(p.costo)
      ) : (
        <span className="text-muted">—</span>
      ),
  },
  {
    id: "margen",
    name: "Margen",
    align: "right",
    render: (p) => {
      if (p.costo === null) return <span className="text-muted">—</span>;
      const margen = p.precio - p.costo;
      return (
        <span className={margen >= 0 ? "text-success" : "text-danger"}>
          {fmtCRC(margen)}
        </span>
      );
    },
  },
  {
    id: "estado",
    name: "Estado",
    render: (p) => (
      <span
        className={`rounded-full px-2 py-0.5 text-xs ${
          p.estado ? "bg-accent-soft text-accent" : "bg-default text-muted"
        }`}
      >
        {p.estado ? "Activo" : "Inactivo"}
      </span>
    ),
  },
  {
    id: "acciones",
    name: "Acciones",
    align: "center",
    render: (p) => <ProductoAcciones producto={p} insumos={insumos} />,
  },
];

export function ProductosView({
  idEmprendimiento,
  productos,
  insumos,
}: {
  idEmprendimiento: string;
  productos: ProductoLista[];
  insumos: InsumoOpcion[];
}) {
  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs
          items={[{label: "Inicio", href: "/"}, {label: "Productos"}]}
        />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear producto</Card.Title>
          </Card.Header>
          <Card.Content>
            <ProductoForm idEmprendimiento={idEmprendimiento} />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={`${productos.length} registrados`}
              columns={columns(insumos)}
              rows={productos}
              getRowKey={(p) => p.idProducto}
              rowsPerPage={6}
              emptyMessage="No hay productos. Crea el primero arriba."
              searchText={(p) => [p.nombre, String(p.precio)]}
              searchPlaceholder="Buscar producto…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
