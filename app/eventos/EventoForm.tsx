"use client";

import {useActionState, useEffect, useState} from "react";

import {Button, Input, Label, ListBox, Select, Separator, TextField} from "@heroui/react";

import type {EstadoEventoModel} from "@/lib/generated/prisma/models";
import {crearEvento} from "@/lib/services/eventos";

import {
  ProductosSelector,
  seleccionAItems,
  seleccionInicial,
  type ProductoEvento,
} from "./ProductosSelector";

export function EventoForm({
  idEmprendimiento,
  estadosEvento,
  productos,
}: {
  idEmprendimiento: string;
  estadosEvento: EstadoEventoModel[];
  productos: ProductoEvento[];
}) {
  const [state, formAction] = useActionState(
    crearEvento.bind(null, idEmprendimiento),
    undefined,
  );
  const [seleccion, setSeleccion] = useState(() => seleccionInicial(productos));
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (state?.ok) {
      setSeleccion(seleccionInicial(productos));
      setFormKey((k) => k + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form key={formKey} action={formAction} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField name="nombre" isRequired>
          <Label>Nombre</Label>
          <Input placeholder="Ej. Feria de diciembre" />
        </TextField>
        <Select name="idEstadoEvento" placeholder="Seleccionar estado">
          <Label>Estado</Label>
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {estadosEvento.map((e) => (
                <ListBox.Item key={e.idEstadoEvento} id={e.idEstadoEvento} textValue={e.nombre}>
                  {e.nombre}
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <TextField name="fechaInicio">
          <Label>Fecha inicio</Label>
          <Input type="date" />
        </TextField>
        <TextField name="fechaFin">
          <Label>Fecha fin</Label>
          <Input type="date" />
        </TextField>
        <TextField name="inversion">
          <Label>Inversión</Label>
          <Input type="number" inputMode="decimal" min="0" step="0.01" placeholder="50000" />
        </TextField>
      </div>
      <Separator />
      <div>
        <Label>Productos a vender</Label>
        <input type="hidden" name="productos" value={JSON.stringify(seleccionAItems(seleccion))} />
        <div className="mt-2">
          <ProductosSelector productos={productos} value={seleccion} onChange={setSeleccion} />
        </div>
      </div>

      <div>
        <Button type="submit" variant="primary" size="lg" className="rounded-field bg-blue-600 text-white hover:bg-blue-700">
          Crear evento
        </Button>
      </div>
      {state?.error && <p className="text-xs text-danger">{state.error}</p>}
    </form>
  );
}
