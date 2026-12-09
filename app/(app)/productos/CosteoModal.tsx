"use client";

import {useActionState, useEffect, useRef} from "react";

import {Button, Input, Label, ListBox, Select, TextField} from "@heroui/react";
import {Xmark} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import {
  agregarInsumoAProducto,
  quitarInsumoDeProducto,
} from "@/lib/services/insumos";

import {fmtCRC} from "../eventos/ProductosSelector";

import type {InsumoOpcion, ProductoLista} from "./ProductoAcciones";

export function CosteoModal({
  producto,
  insumos,
  isOpen,
  onOpenChange,
}: {
  producto: ProductoLista;
  insumos: InsumoOpcion[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [state, formAction, pending] = useActionState(
    agregarInsumoAProducto.bind(null, producto.idProducto),
    undefined,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  const costo = producto.receta.reduce(
    (total, r) => total + r.costoUnitario * r.cantidad,
    0,
  );
  const tieneReceta = producto.receta.length > 0;
  const margen = producto.precio - costo;
  const margenPct =
    producto.precio > 0 && tieneReceta ? (margen / producto.precio) * 100 : null;

  return (
    <FormModal
      title={`Costeo — ${producto.nombre}`}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      <div className="flex flex-col gap-4">
        {tieneReceta ? (
          <div className="flex flex-col gap-1.5">
            {producto.receta.map((r) => (
              <div
                key={r.idInsumo}
                className="flex items-center justify-between rounded-field bg-default px-3 py-2"
              >
                <div>
                  <p className="text-sm">{r.nombre}</p>
                  <p className="text-xs text-muted">
                    {r.cantidad} {r.unidad} × {fmtCRC(r.costoUnitario)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium">
                    {fmtCRC(r.cantidad * r.costoUnitario)}
                  </span>
                  <Button
                    variant="tertiary"
                    isIconOnly
                    size="sm"
                    aria-label={`Quitar ${r.nombre}`}
                    onPress={() =>
                      quitarInsumoDeProducto(producto.idProducto, r.idInsumo)
                    }
                  >
                    <Xmark className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            Este producto no tiene insumos. Agregá los que lleva para calcular su
            costo y margen.
          </p>
        )}

        {insumos.length > 0 ? (
          <form
            ref={formRef}
            action={formAction}
            className="flex items-end gap-2"
          >
            <Select
              name="idInsumo"
              isRequired
              placeholder="Insumo"
              className="flex-1"
            >
              <Label>Insumo</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {insumos.map((i) => (
                    <ListBox.Item
                      key={i.idInsumo}
                      id={i.idInsumo}
                      textValue={i.nombre}
                    >
                      {i.nombre} ({fmtCRC(i.costoUnitario)}/{i.unidad})
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
            <TextField name="cantidad" isRequired className="w-28">
              <Label>Cantidad</Label>
              <Input inputMode="decimal" placeholder="0.3" />
            </TextField>
            <Button
              type="submit"
              variant="primary"
              isPending={pending}
              className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
            >
              Agregar
            </Button>
          </form>
        ) : (
          <p className="text-xs text-muted">
            No hay insumos activos — creálos primero en Catálogos → Insumos.
          </p>
        )}
        {state?.error && <p className="text-xs text-danger">{state.error}</p>}

        <div className="flex flex-col gap-1 border-t border-separator pt-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Costo</span>
            <span>{tieneReceta ? fmtCRC(costo) : "—"}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Precio de venta</span>
            <span>{fmtCRC(producto.precio)}</span>
          </div>
          <div className="flex justify-between text-sm font-semibold">
            <span>Margen</span>
            {tieneReceta ? (
              <span className={margen >= 0 ? "text-success" : "text-danger"}>
                {fmtCRC(margen)}
                {margenPct !== null && (
                  <span className="ml-1 text-xs font-normal text-muted">
                    ({margenPct.toFixed(0)}%)
                  </span>
                )}
              </span>
            ) : (
              <span className="text-muted">—</span>
            )}
          </div>
        </div>
      </div>
    </FormModal>
  );
}
