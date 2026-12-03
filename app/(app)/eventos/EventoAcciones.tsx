"use client";

import {useActionState, useEffect, useState} from "react";

import {
  Button,
  DateField,
  DateRangePicker,
  Description,
  Dropdown,
  Input,
  Label,
  RangeCalendar,
  Separator,
  TextField,
  useOverlayState,
} from "@heroui/react";
import {parseDate} from "@internationalized/date";
import {Ban, Box, EllipsisVertical, Pencil, TrashBin} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import type {SesionVentaModel} from "@/lib/generated/prisma/models";
import {
  actualizarEvento,
  eliminarEvento,
  guardarProductosEvento,
  toggleCancelarEvento,
} from "@/lib/services/eventos";

import {
  ProductosSelector,
  seleccionAItems,
  seleccionInicial,
  type ProductoEvento,
  type ProductosSeleccion,
} from "./ProductosSelector";

export type EventoLista = Omit<SesionVentaModel, "inversion"> & {
  inversion: number | null;
  ventaReal: number;
  pedidosCount: number;
  eventoProductos: {idProducto: string; cantidadTotal: number; nombre: string; precio: number}[];
};

export type {ProductoEvento};

const fechaInput = (d: Date | null) => (d ? new Date(d).toISOString().slice(0, 10) : undefined);

export function EventoAcciones({
  evento,
  productos,
}: {
  evento: EventoLista;
  productos: ProductoEvento[];
}) {
  const editModal = useOverlayState();
  const productosModal = useOverlayState();
  const [state, formAction] = useActionState(
    actualizarEvento.bind(null, evento.idEvento),
    undefined,
  );

  const [seleccion, setSeleccion] = useState<ProductosSeleccion>({});
  const [guardando, setGuardando] = useState(false);
  const tienePedidos = evento.pedidosCount > 0;

  useEffect(() => {
    if (state?.ok) editModal.close();
  }, [state]);

  const abrirProductos = () => {
    setSeleccion(seleccionInicial(productos, evento.eventoProductos));
    productosModal.open();
  };

  const guardarProductos = async () => {
    setGuardando(true);
    await guardarProductosEvento(evento.idEvento, seleccionAItems(seleccion));
    setGuardando(false);
    productosModal.close();
  };

  const onMenuAction = (key: React.Key) => {
    if (key === "editar") editModal.open();
    if (key === "productos") abrirProductos();
    if (key === "cancelar") toggleCancelarEvento(evento.idEvento);
    if (key === "eliminar") eliminarEvento(evento.idEvento);
  };

  return (
    <div className="flex justify-center gap-1">
      <div className="hidden md:flex gap-1">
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
          aria-label="Productos"
          onPress={abrirProductos}
        >
          <Box className="size-4" />
        </Button>
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label={evento.cancelada ? "Reactivar sesión" : "Cancelar sesión"}
          className={evento.cancelada ? "text-danger" : undefined}
          onPress={() => toggleCancelarEvento(evento.idEvento)}
        >
          <Ban className="size-4" />
        </Button>
        <Button
          variant="danger-soft"
          isIconOnly
          size="sm"
          aria-label={tienePedidos ? "No se puede eliminar: tiene pedidos" : "Eliminar"}
          isDisabled={tienePedidos}
          onPress={() => eliminarEvento(evento.idEvento)}
        >
          <TrashBin className="size-4" />
        </Button>
      </div>

      <div className="md:hidden">
        <Dropdown>
          <Button isIconOnly aria-label="Acciones" variant="secondary" size="sm">
            <EllipsisVertical className="size-4" />
          </Button>
          <Dropdown.Popover>
            <Dropdown.Menu onAction={onMenuAction}>
              <Dropdown.Item id="editar" textValue="Editar">
                <div className="flex h-8 items-start justify-center pt-px">
                  <Pencil className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>Editar</Label>
                  <Description>Cambiar los datos dla sesión de venta</Description>
                </div>
              </Dropdown.Item>
              <Dropdown.Item id="productos" textValue="Productos">
                <div className="flex h-8 items-start justify-center pt-px">
                  <Box className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>Productos</Label>
                  <Description>Asignar productos y cantidades</Description>
                </div>
              </Dropdown.Item>
              <Dropdown.Item id="cancelar" textValue={evento.cancelada ? "Reactivar sesión" : "Cancelar sesión"}>
                <div className="flex h-8 items-start justify-center pt-px">
                  <Ban className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>{evento.cancelada ? "Reactivar sesión" : "Cancelar sesión"}</Label>
                  <Description>
                    {evento.cancelada ? "Volver a activarla" : "No se realizó la venta"}
                  </Description>
                </div>
              </Dropdown.Item>
              <Separator />
              <Dropdown.Item id="eliminar" textValue="Eliminar" variant="danger" isDisabled={tienePedidos}>
                <div className="flex h-8 items-start justify-center pt-px">
                  <TrashBin className="size-4 shrink-0 text-danger" />
                </div>
                <div className="flex flex-col">
                  <Label>Eliminar</Label>
                  <Description>
                    {tienePedidos ? "Tiene pedidos — usá Cancelar sesión" : "Borrar permanentemente"}
                  </Description>
                </div>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>

      <FormModal
        title="Editar sesión de venta"
        isOpen={editModal.isOpen}
        onOpenChange={editModal.setOpen}
      >
        <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          <DateRangePicker
            aria-label="Fechas dla sesión de venta"
            className="sm:col-span-2"
            startName="fechaInicio"
            endName="fechaFin"
            defaultValue={
              evento.fechaInicio && evento.fechaFin
                ? {
                    start: parseDate(fechaInput(evento.fechaInicio)!),
                    end: parseDate(fechaInput(evento.fechaFin)!),
                  }
                : undefined
            }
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
          <TextField
            name="inversion"
            defaultValue={evento.inversion != null ? String(evento.inversion) : ""}
          >
            <Label>Inversión</Label>
            <Input type="number" inputMode="decimal" min="0" step="0.01" />
          </TextField>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover w-full">
              Guardar
            </Button>
          </div>
          {state?.error && <p className="text-xs text-danger sm:col-span-2">{state.error}</p>}
        </form>
      </FormModal>

      <FormModal
        title={`Productos — ${evento.nombre}`}
        isOpen={productosModal.isOpen}
        onOpenChange={productosModal.setOpen}
        className="sm:max-w-[720px]"
      >
        <div className="flex flex-col gap-3">
          <ProductosSelector productos={productos} value={seleccion} onChange={setSeleccion} />
          <Button
            variant="primary"
            className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
            onPress={guardarProductos}
            isPending={guardando}
          >
            Guardar productos
          </Button>
        </div>
      </FormModal>
    </div>
  );
}
