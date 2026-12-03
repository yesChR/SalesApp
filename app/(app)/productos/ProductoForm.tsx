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
        <div className="flex flex-col gap-1">
          <Label>Imagen</Label>
          <input
            type="file"
            name="imagen"
            accept="image/*"
            className="block w-full text-sm text-muted file:mr-3 file:rounded-field file:border-0 file:bg-default file:px-3 file:py-1.5 file:text-sm file:font-medium"
          />
        </div>
        <Button type="submit" variant="primary" size="lg" className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover">
          Crear producto
        </Button>
      </div>
      {state?.error && <p className="text-xs text-danger">{state.error}</p>}
    </form>
  );
}
