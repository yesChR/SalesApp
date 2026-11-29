"use client";

import {useActionState} from "react";

import {Button, Input, Label, TextField} from "@heroui/react";

import {crearProducto} from "@/lib/services/productos";

export function ProductoForm({idEmprendimiento}: {idEmprendimiento: string}) {
  const [state, formAction] = useActionState(
    crearProducto.bind(null, idEmprendimiento),
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <TextField name="nombre" isRequired className="flex-1">
          <Label>Nombre</Label>
          <Input placeholder="Ej. Arroz con pollo" />
        </TextField>
        <TextField name="precio" isRequired className="sm:w-40">
          <Label>Precio</Label>
          <Input type="number" inputMode="decimal" min="0" step="0.01" placeholder="2500" />
        </TextField>
        <Button type="submit" variant="primary" className="rounded-field">
          Crear
        </Button>
      </div>
      {state?.error && <p className="text-xs text-danger">{state.error}</p>}
    </form>
  );
}
