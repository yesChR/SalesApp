"use client";

import {useActionState} from "react";

import {Button, Input, Label, ListBox, Select, TextField} from "@heroui/react";

import type {ResidenciaModel} from "@/lib/generated/prisma/models";
import {crearCliente} from "@/lib/services/clientes";

export function ClienteForm({
  idEmprendimiento,
  residencias,
}: {
  idEmprendimiento: string;
  residencias: ResidenciaModel[];
}) {
  const [state, formAction] = useActionState(
    crearCliente.bind(null, idEmprendimiento),
    undefined,
  );

  return (
    <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <TextField name="nombre" isRequired>
        <Label>Nombre</Label>
        <Input placeholder="María" />
      </TextField>
      <TextField name="apellido">
        <Label>Apellido</Label>
        <Input placeholder="Pérez" />
      </TextField>
      <TextField name="celular">
        <Label>Celular</Label>
        <Input placeholder="8888-8888" />
      </TextField>
      <TextField name="sinpe">
        <Label>SINPE Móvil</Label>
        <Input placeholder="8888-8888" />
      </TextField>
      <Select name="idResidencia" placeholder="Seleccionar lugar de venta">
        <Label>Lugar de venta</Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {residencias.map((r) => (
              <ListBox.Item key={r.idResidencia} id={r.idResidencia} textValue={r.nombre}>
                {r.nombre}
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      <div className="flex items-end">
        <Button type="submit" variant="primary" size="lg" className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover">
          Crear cliente
        </Button>
      </div>
      {state?.error && <p className="text-xs text-danger sm:col-span-2">{state.error}</p>}
    </form>
  );
}
