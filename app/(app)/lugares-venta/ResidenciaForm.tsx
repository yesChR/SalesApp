"use client";

import {useActionState} from "react";

import {Button, Input, Label, TextField} from "@heroui/react";

import {crearResidencia} from "@/lib/services/residencias";

export function ResidenciaForm({idEmprendimiento}: {idEmprendimiento: string}) {
  const [state, formAction] = useActionState(
    crearResidencia.bind(null, idEmprendimiento),
    undefined,
  );

  return (
    <form action={formAction} className="flex items-end gap-3">
      <TextField name="nombre" isRequired isInvalid={!!state?.error} className="flex-1">
        <Label>Nombre</Label>
        <Input placeholder="Ej. Feria del agricultor, Residencial Los Pinos" />
        {state?.error && <p className="mt-1 text-xs text-danger">{state.error}</p>}
      </TextField>
      <Button type="submit" variant="primary" className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover">
        Crear
      </Button>
    </form>
  );
}
