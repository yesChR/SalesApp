"use client";

import {useActionState, useEffect, useState} from "react";

import {
  Button,
  DateField,
  DateRangePicker,
  Input,
  Label,
  RangeCalendar,
  Separator,
  TextField,
} from "@heroui/react";

import {crearEvento} from "@/lib/services/eventos";

import {
  ProductosSelector,
  seleccionAItems,
  seleccionInicial,
  type ProductoEvento,
} from "./ProductosSelector";

export function EventoForm({
  idEmprendimiento,
  productos,
}: {
  idEmprendimiento: string;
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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        <DateRangePicker
          aria-label="Fechas dla sesión de venta"
          className="sm:col-span-2"
          startName="fechaInicio"
          endName="fechaFin"
        >
          <Label>Fechas</Label>
          <DateField.Group fullWidth>
            <DateField.Input slot="start">
              {(segment) => <DateField.Segment segment={segment} />}
            </DateField.Input>
            <DateRangePicker.RangeSeparator />
            <DateField.Input slot="end">
              {(segment) => <DateField.Segment segment={segment} />}
            </DateField.Input>
            <DateField.Suffix>
              <DateRangePicker.Trigger>
                <DateRangePicker.TriggerIndicator />
              </DateRangePicker.Trigger>
            </DateField.Suffix>
          </DateField.Group>
          <DateRangePicker.Popover>
            <RangeCalendar aria-label="Fechas dla sesión de venta">
              <RangeCalendar.Header>
                <RangeCalendar.Heading />
                <RangeCalendar.NavButton slot="previous" />
                <RangeCalendar.NavButton slot="next" />
              </RangeCalendar.Header>
              <RangeCalendar.Grid>
                <RangeCalendar.GridHeader>
                  {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
                </RangeCalendar.GridHeader>
                <RangeCalendar.GridBody>
                  {(date) => <RangeCalendar.Cell date={date} />}
                </RangeCalendar.GridBody>
              </RangeCalendar.Grid>
            </RangeCalendar>
          </DateRangePicker.Popover>
        </DateRangePicker>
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
        <Button type="submit" variant="primary" size="lg" className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover">
          Crear sesión de venta
        </Button>
      </div>
      {state?.error && <p className="text-xs text-danger">{state.error}</p>}
    </form>
  );
}
