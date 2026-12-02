"use client";

import {useActionState} from "react";

import {Button, Input, Label, TextField} from "@heroui/react";

import {crearTipoVenta} from "@/lib/services/tipoVentas";

export function TipoVentaForm({idEmprendimiento}: {idEmprendimiento: string}) {
  const [state, formAction] = useActionState(
    crearTipoVenta.bind(null, idEmprendimiento),
    undefined,
  );

  return (
    <form action={formAction} className="flex items-end gap-3">
      <TextField name="nombre" isRequired isInvalid={!!state?.error} className="flex-1">
        <Label>Nombre</Label>
        <Input placeholder="Ej. Online, Feria, Mayorista" />
        {state?.error && <p className="mt-1 text-xs text-danger">{state.error}</p>}
      </TextField>
      <Button type="submit" variant="primary" className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover">
        Crear
      </Button>
    </form>
  );
}
