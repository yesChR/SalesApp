"use client";

import {useActionState, useEffect, useRef, useState} from "react";

import {Button, Input, Label, ListBox, Select, TextField} from "@heroui/react";

import {crearGasto} from "@/lib/services/gastos";

const CATEGORIAS = ["Ingredientes", "Empaque", "Transporte", "Servicios", "Salarios", "Otro"];

export function GastoForm({
  idEmprendimiento,
  eventos,
}: {
  idEmprendimiento: string;
  eventos: {idEvento: string; nombre: string}[];
}) {
  const [state, formAction, pending] = useActionState(
    crearGasto.bind(null, idEmprendimiento),
    undefined,
  );
  const [eventoSel, setEventoSel] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const hoy = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-wrap items-end gap-3">
      <div className="flex w-48 flex-col gap-1">
        <Label>Sesión (opcional)</Label>
        <input type="hidden" name="evento" value={eventoSel ?? ""} />
        <Select
          aria-label="Sesión"
          placeholder="Gasto general"
          selectedKey={eventoSel}
          onSelectionChange={(k) => setEventoSel(k == null ? null : String(k))}
        >
          <Select.Trigger className="w-full">
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {eventos.length === 0 ? (
                <ListBox.Item
                  id="sin-sesiones"
                  isDisabled
                  textValue="Sin sesiones"
                  className="text-xs text-muted"
                >
                  No hay sesiones — creá una en Sesiones de venta
                </ListBox.Item>
              ) : (
                eventos.map((e) => (
                  <ListBox.Item key={e.idEvento} id={e.idEvento} textValue={e.nombre}>
                    {e.nombre}
                  </ListBox.Item>
                ))
              )}
            </ListBox>
          </Select.Popover>
        </Select>
      </div>
      <TextField name="monto" isRequired className="w-36">
        <Label>Monto (₡)</Label>
        <Input inputMode="decimal" placeholder="5000" />
      </TextField>
      <TextField name="categoria" isRequired className="w-44">
        <Label>Categoría</Label>
        <Input list="gasto-categorias" placeholder="Ingredientes" />
      </TextField>
      <datalist id="gasto-categorias">
        {CATEGORIAS.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <TextField name="descripcion" className="min-w-40 flex-1">
        <Label>Descripción (opcional)</Label>
        <Input placeholder="Ej. Compra de harina" />
      </TextField>
      <TextField name="fecha" className="w-40" defaultValue={hoy}>
        <Label>Fecha</Label>
        <Input type="date" />
      </TextField>
      <div className="flex flex-col gap-1">
        <Label>Factura (opcional)</Label>
        <input
          type="file"
          name="factura"
          accept="image/*,.pdf"
          className="block w-full max-w-56 text-sm text-muted file:mr-3 file:rounded-field file:border-0 file:bg-default file:px-3 file:py-1.5 file:text-sm file:font-medium"
        />
      </div>
      {state?.error && <p className="w-full text-xs text-danger">{state.error}</p>}
      <Button
        type="submit"
        variant="primary"
        isPending={pending}
        className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
      >
        Registrar gasto
      </Button>
    </form>
  );
}
