"use client";

import {useActionState, useEffect} from "react";

import {Button, Input, Label, ListBox, Select, TextField, useOverlayState} from "@heroui/react";
import {Pencil, Power, TrashBin} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import {
  actualizarInsumo,
  cambiarEstadoInsumo,
  eliminarInsumo,
} from "@/lib/services/insumos";

import {UNIDADES} from "./InsumoForm";
import type {InsumoItem} from "./InsumosView";

export function InsumoAcciones({insumo}: {insumo: InsumoItem}) {
  const editModal = useOverlayState();
  const [state, formAction] = useActionState(
    actualizarInsumo.bind(null, insumo.idInsumo),
    undefined,
  );

  useEffect(() => {
    if (state?.ok) editModal.close();
  }, [state]);

  return (
    <div className="flex justify-center gap-1">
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
        aria-label={insumo.estado ? "Desactivar" : "Activar"}
        onPress={() => cambiarEstadoInsumo(insumo.idInsumo, !insumo.estado)}
      >
        <Power className="size-4" />
      </Button>
      <Button
        variant="danger-soft"
        isIconOnly
        size="sm"
        aria-label="Eliminar"
        onPress={() => eliminarInsumo(insumo.idInsumo)}
      >
        <TrashBin className="size-4" />
      </Button>

      <FormModal
        title="Editar insumo"
        isOpen={editModal.isOpen}
        onOpenChange={editModal.setOpen}
      >
        <form action={formAction} className="flex flex-col gap-4">
          <TextField name="nombre" isRequired defaultValue={insumo.nombre}>
            <Label>Nombre</Label>
            <Input />
          </TextField>
          <Select
            name="unidad"
            isRequired
            placeholder="Elegir"
            defaultSelectedKey={insumo.unidad}
          >
            <Label>Unidad</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {(UNIDADES.includes(insumo.unidad)
                  ? UNIDADES
                  : [...UNIDADES, insumo.unidad]
                ).map((u) => (
                  <ListBox.Item key={u} id={u} textValue={u}>
                    {u}
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
          <TextField
            name="costoUnitario"
            isRequired
            defaultValue={String(insumo.costoUnitario)}
          >
            <Label>Costo por unidad (₡)</Label>
            <Input inputMode="decimal" />
          </TextField>
          {state?.error && <p className="text-xs text-danger">{state.error}</p>}
          <Button
            type="submit"
            variant="primary"
            className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
          >
            Guardar
          </Button>
        </form>
      </FormModal>
    </div>
  );
}
