"use client";

import {useActionState, useEffect} from "react";

import {
  Button,
  Description,
  Dropdown,
  Input,
  Label,
  Separator,
  TextField,
  useOverlayState,
} from "@heroui/react";
import {
  Calculator,
  EllipsisVertical,
  Pencil,
  Power,
  TrashBin,
} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import {ImagenLightbox} from "@/components/ui/ImagenLightbox";
import type {ArchivoModel, ProductoModel} from "@/lib/generated/prisma/models";
import {
  actualizarProducto,
  cambiarEstadoProducto,
  eliminarProducto,
} from "@/lib/services/productos";

import {CosteoModal} from "./CosteoModal";

export type RecetaItem = {
  idInsumo: string;
  nombre: string;
  unidad: string;
  costoUnitario: number;
  cantidad: number;
};

export type InsumoOpcion = {
  idInsumo: string;
  nombre: string;
  unidad: string;
  costoUnitario: number;
};

export type ProductoLista = Omit<ProductoModel, "precio"> & {
  precio: number;
  archivo: ArchivoModel | null;
  receta: RecetaItem[];
  costo: number | null;
};

export function ProductoAcciones({
  producto,
  insumos,
}: {
  producto: ProductoLista;
  insumos: InsumoOpcion[];
}) {
  const editModal = useOverlayState();
  const costeoModal = useOverlayState();
  const [state, formAction] = useActionState(
    actualizarProducto.bind(null, producto.idProducto),
    undefined,
  );

  useEffect(() => {
    if (state?.ok) editModal.close();
  }, [state]);

  const onMenuAction = (key: React.Key) => {
    if (key === "editar") editModal.open();
    if (key === "costeo") costeoModal.open();
    if (key === "estado") cambiarEstadoProducto(producto.idProducto, !producto.estado);
    if (key === "eliminar") eliminarProducto(producto.idProducto);
  };

  return (
    <div className="flex justify-center gap-1">
      <div className="hidden md:flex gap-1">
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label="Costeo"
          onPress={() => costeoModal.open()}
        >
          <Calculator className="size-4" />
        </Button>
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label="Editar"
          onPress={() => editModal.open()}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label={producto.estado ? "Desactivar" : "Activar"}
          onPress={() => cambiarEstadoProducto(producto.idProducto, !producto.estado)}
        >
          <Power className="size-4" />
        </Button>
        <Button
          variant="danger-soft"
          isIconOnly
          size="sm"
          aria-label="Eliminar"
          onPress={() => eliminarProducto(producto.idProducto)}
        >
          <TrashBin className="size-4" />
        </Button>
      </div>

      <div className="md:hidden">
        <Dropdown>
          <Button isIconOnly aria-label="Acciones" variant="secondary" size="sm">
            <EllipsisVertical className="size-4" />
          </Button>
          <Dropdown.Popover>
            <Dropdown.Menu onAction={onMenuAction}>
              <Dropdown.Item id="costeo" textValue="Costeo">
                <div className="flex h-8 items-start justify-center pt-px">
                  <Calculator className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>Costeo</Label>
                  <Description>Receta de insumos y margen</Description>
                </div>
              </Dropdown.Item>
              <Dropdown.Item id="editar" textValue="Editar">
                <div className="flex h-8 items-start justify-center pt-px">
                  <Pencil className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>Editar</Label>
                  <Description>Cambiar nombre y precio</Description>
                </div>
              </Dropdown.Item>
              <Dropdown.Item
                id="estado"
                textValue={producto.estado ? "Desactivar" : "Activar"}
              >
                <div className="flex h-8 items-start justify-center pt-px">
                  <Power className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>{producto.estado ? "Desactivar" : "Activar"}</Label>
                  <Description>
                    {producto.estado ? "Ocultar en formularios" : "Volver a mostrar"}
                  </Description>
                </div>
              </Dropdown.Item>
              <Separator />
              <Dropdown.Item id="eliminar" textValue="Eliminar" variant="danger">
                <div className="flex h-8 items-start justify-center pt-px">
                  <TrashBin className="size-4 shrink-0 text-danger" />
                </div>
                <div className="flex flex-col">
                  <Label>Eliminar</Label>
                  <Description>Borrar permanentemente</Description>
                </div>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>

      <FormModal
        title="Editar producto"
        isOpen={editModal.isOpen}
        onOpenChange={editModal.setOpen}
      >
        <form action={formAction} className="flex flex-col gap-4">
          <TextField name="nombre" isRequired defaultValue={producto.nombre}>
            <Label>Nombre</Label>
            <Input />
          </TextField>
          <TextField name="precio" isRequired defaultValue={String(producto.precio)}>
            <Label>Precio</Label>
            <Input type="number" inputMode="decimal" min="0" step="0.01" />
          </TextField>
          <div className="flex flex-col gap-2">
            <Label>Imagen</Label>
            {producto.archivo?.ruta && (
              <ImagenLightbox
                src={producto.archivo.ruta}
                nombre={producto.nombre}
                className="size-20"
              />
            )}
            <input
              type="file"
              name="imagen"
              accept="image/*"
              className="block w-full text-sm text-muted file:mr-3 file:rounded-field file:border-0 file:bg-default file:px-3 file:py-1.5 file:text-sm file:font-medium"
            />
          </div>
          <Button type="submit" variant="primary" className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover">
            Guardar
          </Button>
          {state?.error && <p className="text-xs text-danger">{state.error}</p>}
        </form>
      </FormModal>

      <CosteoModal
        producto={producto}
        insumos={insumos}
        isOpen={costeoModal.isOpen}
        onOpenChange={costeoModal.setOpen}
      />
    </div>
  );
}
