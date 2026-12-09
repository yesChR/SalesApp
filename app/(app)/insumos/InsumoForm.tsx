"use client";

import {useActionState, useEffect, useRef} from "react";

import {Button, Input, Label, ListBox, Select, TextField} from "@heroui/react";

import {crearInsumo} from "@/lib/services/insumos";

export const UNIDADES = [
  "unidad",
  "gramo",
  "kilogramo",
  "mililitro",
  "litro",
  "docena",
  "metro",
  "centímetro",
  "porción",
  "paquete",
];

export function InsumoForm({idEmprendimiento}: {idEmprendimiento: string}) {
  const [state, formAction, pending] = useActionState(
    crearInsumo.bind(null, idEmprendimiento),
    undefined,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-wrap items-end gap-3">
      <TextField name="nombre" isRequired className="min-w-40 flex-1">
        <Label>Nombre</Label>
        <Input placeholder="Ej. Harina de maíz" />
      </TextField>
      <Select
        name="unidad"
        isRequired
        placeholder="Elegir"
        className="w-36"
      >
        <Label>Unidad</Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {UNIDADES.map((u) => (
              <ListBox.Item key={u} id={u} textValue={u}>
                {u}
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      <TextField name="costoUnitario" isRequired className="w-40">
        <Label>Costo por unidad (₡)</Label>
        <Input inputMode="decimal" placeholder="800" />
      </TextField>
      {state?.error && <p className="w-full text-xs text-danger">{state.error}</p>}
      <Button
        type="submit"
        variant="primary"
        isPending={pending}
        className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
      >
        Crear insumo
      </Button>
    </form>
  );
}
