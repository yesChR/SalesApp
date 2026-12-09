"use client";

import Link from "next/link";

import {Fragment, useActionState, useEffect, useMemo, useState} from "react";

import {Button, Input, Label, ListBox, Select, TextField} from "@heroui/react";
import type {Key} from "@heroui/react";
import {TriangleExclamation} from "@gravity-ui/icons";

import type {
  ClienteModel,
  MetodoPagoModel,
  TipoVentaModel,
} from "@/lib/generated/prisma/models";
import {crearPedido} from "@/lib/services/pedidos";

import {
  fmtCRC,
  ProductosSelector,
  type ProductoEvento,
  type ProductosSeleccion,
} from "../eventos/ProductosSelector";
import type {DetallePedido, EventoConProductos, PedidoLista, ProductoDeEvento} from "./types";

export function stockDisponible(
  evento: EventoConProductos | undefined,
  pedidos: PedidoLista[],
  idProducto: string,
  excludePedidoId?: string,
): number {
  const ep = evento?.eventoProductos.find((x) => x.idProducto === idProducto);
  if (!ep) return 0;
  const vendidos = pedidos
    .filter((p) => p.idEvento === evento!.idEvento && p.idPedido !== excludePedidoId)
    .flatMap((p) => p.detalles)
    .filter((d) => d.idProducto === idProducto)
    .reduce((acc, d) => acc + d.cantidad, 0);
  return ep.cantidadTotal - vendidos;
}

export function seleccionDeDetalles(detalles: DetallePedido[]): ProductosSeleccion {
  const seleccion: ProductosSeleccion = {};
  for (const d of detalles) seleccion[d.idProducto] = {sel: true, qty: d.cantidad};
  return seleccion;
}

export function totalDeSeleccion(
  seleccion: ProductosSeleccion,
  productosDelEvento: ProductoDeEvento[],
): number {
  return Object.entries(seleccion).reduce((acc, [idProducto, v]) => {
    const precio =
      productosDelEvento.find((ep) => ep.idProducto === idProducto)?.producto.precio ?? 0;
    return acc + (v.sel ? precio * v.qty : 0);
  }, 0);
}

export function ProductosSelectorPedido({
  productosDelEvento,
  seleccion,
  setSeleccion,
}: {
  productosDelEvento: (ProductoDeEvento & {disponible: number})[];
  seleccion: ProductosSeleccion;
  setSeleccion: (s: ProductosSeleccion) => void;
}) {
  const productos: ProductoEvento[] = productosDelEvento.map((ep) => ({
    idProducto: ep.idProducto,
    nombre: ep.producto.nombre,
    precio: ep.producto.precio,
    imagen: ep.producto.imagen,
    disponible: ep.disponible,
  }));
  const elegidos = Object.entries(seleccion).filter(([, v]) => v.sel);

  return (
    <div className="flex flex-col gap-2 sm:col-span-3">
      <Label>Productos</Label>
      {elegidos.map(([idProducto, v]) => (
        <Fragment key={idProducto}>
          <input type="hidden" name="detalleProducto" value={idProducto} />
          <input type="hidden" name="detalleCantidad" value={v.qty} />
        </Fragment>
      ))}
      {productos.length === 0 ? (
        <p className="text-sm text-muted">Elegí una sesión de venta primero.</p>
      ) : (
        <ProductosSelector
          productos={productos}
          value={seleccion}
          onChange={setSeleccion}
          totalLabel="Total"
        />
      )}
    </div>
  );
}

function SelectCatalogo<T extends {nombre: string}>({
  name,
  label,
  placeholder,
  items,
  idKey,
  selectedKey,
  onSelectionChange,
  defaultKey,
}: {
  name: string;
  label: string;
  placeholder: string;
  items: T[];
  idKey: keyof T & string;
  selectedKey?: string | null;
  onSelectionChange?: (key: Key | null) => void;
  defaultKey?: string;
}) {
  return (
    <Select
      name={name}
      placeholder={placeholder}
      selectedKey={selectedKey}
      onSelectionChange={onSelectionChange}
      defaultSelectedKey={defaultKey}
    >
      <Label>{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {items.map((item) => (
            <ListBox.Item key={String(item[idKey])} id={String(item[idKey])} textValue={item.nombre}>
              {item.nombre}
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
SelectCatalogo.displayName = "SelectCatalogo";

export function PedidoForm({
  idEmprendimiento,
  clientes,
  eventos,
  pedidos,
  metodosPago,
  tiposVenta,
}: {
  idEmprendimiento: string;
  clientes: ClienteModel[];
  eventos: EventoConProductos[];
  pedidos: PedidoLista[];
  metodosPago: MetodoPagoModel[];
  tiposVenta: TipoVentaModel[];
}) {
  const [state, formAction] = useActionState(
    crearPedido.bind(null, idEmprendimiento),
    undefined,
  );
  const [formKey, setFormKey] = useState(0);
  const [idEvento, setIdEvento] = useState<string | null>(null);
  const [idTipoVenta, setIdTipoVenta] = useState<string | null>(null);
  const [seleccion, setSeleccion] = useState<ProductosSeleccion>({});
  const [montoAbono, setMontoAbono] = useState(0);
  const [meDan, setMeDan] = useState(0);

  useEffect(() => {
    if (state?.ok) {
      setIdEvento(null);
      setIdTipoVenta(null);
      setSeleccion({});
      setMontoAbono(0);
      setMeDan(0);
      setFormKey((k) => k + 1);
    }
  }, [state]);

  const evento = eventos.find((e) => e.idEvento === idEvento);
  const productosDelEvento = useMemo(
    () => (evento?.eventoProductos ?? []).map((ep) => ({
      ...ep,
      disponible: stockDisponible(evento, pedidos, ep.idProducto),
    })),
    [evento, pedidos],
  );

  // Auto-selecciona cuando la sesión de venta solo vende un producto;
  // limpia selecciones que no existen o se agotaron en la sesión de venta elegido
  useEffect(() => {
    const conStock = productosDelEvento.filter((ep) => ep.disponible > 0);
    setSeleccion((sel) => {
      const haySeleccion = Object.values(sel).some((v) => v.sel);
      if (conStock.length === 1 && !haySeleccion) {
        return {...sel, [conStock[0].idProducto]: {sel: true, qty: 1}};
      }
      const ids = new Set(productosDelEvento.map((ep) => ep.idProducto));
      const limpia: ProductosSeleccion = {};
      for (const [id, v] of Object.entries(sel)) {
        if (v.sel && ids.has(id)) limpia[id] = v;
      }
      return limpia;
    });
  }, [productosDelEvento]);

  const esDomicilio = tiposVenta.find(
    (t) => t.idTipoVenta === idTipoVenta,
  )?.requiereDireccion;
  const total = totalDeSeleccion(seleccion, productosDelEvento);
  const sinAbono = montoAbono <= 0;
  const pagoAplicado = sinAbono ? Math.min(meDan, total) : montoAbono;

  return (
    <form key={formKey} action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="grid grid-cols-1 gap-3 sm:col-span-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Select
            name="idEvento"
            placeholder="Seleccionar sesión de venta"
            isRequired
            selectedKey={idEvento}
            onSelectionChange={(key) => setIdEvento(key as string | null)}
          >
            <Label>Sesión de venta</Label>
            <Select.Trigger>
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
                    No hay sesiones — creá una primero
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
          {eventos.length === 0 && (
            <div className="flex items-start gap-2 rounded-field bg-warning-soft px-2.5 py-1.5 text-xs text-warning-foreground">
              <TriangleExclamation className="mt-px size-3.5 shrink-0" />
              <span>
                Los pedidos necesitan una sesión de venta.{" "}
                <Link href="/eventos" className="font-semibold underline underline-offset-2">
                  Creá la primera
                </Link>
              </span>
            </div>
          )}
        </div>

        <Select name="idCliente" placeholder="Seleccionar cliente" isRequired>
          <Label>Cliente</Label>
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {clientes.map((c) => (
                <ListBox.Item
                  key={c.idCliente}
                  id={c.idCliente}
                  textValue={`${c.nombre} ${c.apellido ?? ""}`.trim()}
                >
                  {`${c.nombre} ${c.apellido ?? ""}`.trim()}
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
      </div>

      <ProductosSelectorPedido
        productosDelEvento={productosDelEvento}
        seleccion={seleccion}
        setSeleccion={setSeleccion}
      />

      <SelectCatalogo
        name="idMetodoPago"
        label="Método de pago"
        placeholder="Seleccionar método"
        items={metodosPago}
        idKey="idMetodoPago"
      />

      <SelectCatalogo
        name="idTipoVenta"
        label="Tipo de venta"
        placeholder="Seleccionar tipo"
        items={tiposVenta}
        idKey="idTipoVenta"
        selectedKey={idTipoVenta}
        onSelectionChange={(key) => setIdTipoVenta(key as string | null)}
      />

      {esDomicilio && (
        <TextField name="lugarEntrega" isRequired className="sm:col-span-3">
          <Label>Lugar de entrega</Label>
          <Input placeholder="Dirección exacta o señas de dónde dejar el pedido" />
        </TextField>
      )}
      <div className="rounded-field border border-separator bg-default p-3 sm:col-span-3">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Cobro</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField name="montoAbono">
            <Label>Paga ahora (opcional)</Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                inputMode="decimal"
                min="0"
                max={total > 0 ? total : undefined}
                step="0.01"
                placeholder="0 = debe"
                value={montoAbono === 0 ? "" : String(montoAbono)}
                onChange={(e) => setMontoAbono(Math.max(0, Number(e.target.value) || 0))}
              />
              {total > 0 && montoAbono !== total && (
                <Button
                  variant="tertiary"
                  size="sm"
                  type="button"
                  onPress={() => setMontoAbono(total)}
                >
                  Paga todo
                </Button>
              )}
            </div>
          </TextField>
          <TextField name="recibidoAbono">
            <Label>Con cuánto me paga</Label>
            <Input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="10000"
              onChange={(e) => setMeDan(Math.max(0, Number(e.target.value) || 0))}
            />
          </TextField>
        </div>

        {(montoAbono > 0 || meDan > 0) && total > 0 && (
          <div className="mt-3 flex flex-col gap-1.5 border-t border-separator pt-3 text-sm">
            <div className="flex justify-between text-muted">
              <span>Total del pedido</span>
              <span>{fmtCRC(total)}</span>
            </div>
            <div className="flex justify-between">
              <span>Pago que se registra</span>
              <span className="font-medium">{fmtCRC(pagoAplicado)}</span>
            </div>
            {meDan > 0 && (
              meDan < pagoAplicado ? (
                <div className="flex items-baseline justify-between rounded-field bg-danger-soft px-2 py-1.5 text-danger">
                  <span>Le faltan al cliente</span>
                  <span className="text-lg font-bold">{fmtCRC(pagoAplicado - meDan)}</span>
                </div>
              ) : meDan > pagoAplicado ? (
                <div className="flex items-baseline justify-between rounded-field bg-accent-soft px-2 py-1.5">
                  <span>Vuelto a devolver</span>
                  <span className="text-xl font-bold text-accent">{fmtCRC(meDan - pagoAplicado)}</span>
                </div>
              ) : (
                <div className="flex justify-between rounded-field bg-accent-soft px-2 py-1.5 text-accent">
                  <span>Pago exacto</span>
                  <span className="font-semibold">sin vuelto</span>
                </div>
              )
            )}
            <p className="pt-1 text-xs text-muted">
              {pagoAplicado >= total
                ? "El pedido queda pagado completo"
                : pagoAplicado > 0
                  ? `El pedido queda debiendo ${fmtCRC(total - pagoAplicado)}`
                  : "Sin pago — el pedido queda debiendo todo"}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-end justify-end gap-3 sm:col-span-3">
        {total > 0 && (
          <span className="pb-2 text-sm">
            Total:{" "}
            <span className="text-base font-bold text-accent">{fmtCRC(total)}</span>
          </span>
        )}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
        >
          Crear pedido
        </Button>
      </div>
      {state?.error && <p className="text-xs text-danger sm:col-span-3">{state.error}</p>}
    </form>
  );
}
