"use client";

import {useActionState, useEffect, useMemo, useState} from "react";

import {Button, Input, Label, ListBox, Select, TextField} from "@heroui/react";
import type {Key} from "@heroui/react";

import type {
  ClienteModel,
  EstadoPedidoModel,
  MetodoPagoModel,
  TipoVentaModel,
} from "@/lib/generated/prisma/models";
import {crearPedido} from "@/lib/services/pedidos";

import {fmtCRC} from "../eventos/ProductosSelector";
import type {EventoConProductos, PedidoLista} from "./types";

export function stockDisponible(
  evento: EventoConProductos | undefined,
  pedidos: PedidoLista[],
  idProducto: string,
  excludePedidoId?: string,
): number {
  const ep = evento?.eventoProductos.find((x) => x.idProducto === idProducto);
  if (!ep) return 0;
  const vendidos = pedidos
    .filter(
      (p) =>
        p.idEvento === evento!.idEvento &&
        p.idProducto === idProducto &&
        p.idPedido !== excludePedidoId,
    )
    .reduce((acc, p) => acc + p.cantidad, 0);
  return ep.cantidadTotal - vendidos;
}

function SelectCatalogo<T extends {nombre: string}>({
  name,
  label,
  placeholder,
  items,
  idKey,
  selectedKey,
  onSelectionChange,
}: {
  name: string;
  label: string;
  placeholder: string;
  items: T[];
  idKey: keyof T & string;
  selectedKey?: string | null;
  onSelectionChange?: (key: Key | null) => void;
}) {
  return (
    <Select
      name={name}
      placeholder={placeholder}
      selectedKey={selectedKey}
      onSelectionChange={onSelectionChange}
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

export function PedidoForm({
  idEmprendimiento,
  clientes,
  eventos,
  pedidos,
  estadosPedido,
  metodosPago,
  tiposVenta,
}: {
  idEmprendimiento: string;
  clientes: ClienteModel[];
  eventos: EventoConProductos[];
  pedidos: PedidoLista[];
  estadosPedido: EstadoPedidoModel[];
  metodosPago: MetodoPagoModel[];
  tiposVenta: TipoVentaModel[];
}) {
  const [state, formAction] = useActionState(
    crearPedido.bind(null, idEmprendimiento),
    undefined,
  );
  const [formKey, setFormKey] = useState(0);
  const [idEvento, setIdEvento] = useState<string | null>(null);
  const [idProducto, setIdProducto] = useState<string | null>(null);
  const [idEstado, setIdEstado] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState(1);

  useEffect(() => {
    if (state?.ok) {
      setIdEvento(null);
      setIdProducto(null);
      setIdEstado(null);
      setCantidad(1);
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

  // Auto-selecciona cuando el evento solo vende un producto
  useEffect(() => {
    const conStock = productosDelEvento.filter((ep) => ep.disponible > 0);
    if (conStock.length === 1) setIdProducto(conStock[0].idProducto);
    else if (idProducto && !conStock.some((ep) => ep.idProducto === idProducto)) {
      setIdProducto(null);
    }
  }, [productosDelEvento, idProducto]);

  const epSel = productosDelEvento.find((ep) => ep.idProducto === idProducto);
  const producto = epSel?.producto ?? null;
  const stock = epSel?.disponible ?? 0;
  const esAbono = estadosPedido
    .find((e) => e.idEstadoPedido === idEstado)
    ?.nombre.toLowerCase()
    .includes("abono");

  return (
    <form key={formKey} action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <Select
        name="idEvento"
        placeholder="Seleccionar evento"
        isRequired
        selectedKey={idEvento}
        onSelectionChange={(key) => setIdEvento(key as string | null)}
      >
        <Label>Evento</Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {eventos.map((e) => (
              <ListBox.Item key={e.idEvento} id={e.idEvento} textValue={e.nombre}>
                {e.nombre}
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>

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

      <Select
        name="idProducto"
        placeholder={idEvento ? "Seleccionar producto" : "Elegí un evento primero"}
        isRequired
        isDisabled={!idEvento}
        selectedKey={idProducto}
        onSelectionChange={(key) => setIdProducto(key as string | null)}
      >
        <Label>Producto</Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {productosDelEvento.map((ep) => (
              <ListBox.Item
                key={ep.idProducto}
                id={ep.idProducto}
                textValue={ep.producto.nombre}
                isDisabled={ep.disponible <= 0}
              >
                <div className="flex items-center justify-between gap-4">
                  <span>{ep.producto.nombre}</span>
                  <span className="text-xs text-muted">
                    {fmtCRC(ep.producto.precio)} · quedan {ep.disponible}
                  </span>
                </div>
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>

      <TextField name="cantidad" defaultValue="1">
        <Label>Cantidad</Label>
        <Input
          type="number"
          inputMode="numeric"
          min="1"
          max={stock > 0 ? stock : undefined}
          step="1"
          onChange={(e) =>
            setCantidad(Math.max(1, Math.floor(Number(e.target.value)) || 1))
          }
        />
      </TextField>

      <SelectCatalogo
        name="idEstadoPedido"
        label="Estado"
        placeholder="Seleccionar estado"
        items={estadosPedido}
        idKey="idEstadoPedido"
        selectedKey={idEstado}
        onSelectionChange={(key) => setIdEstado(key as string | null)}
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
      />

      {esAbono && (
        <TextField name="montoAbono" isRequired>
          <Label>Abono inicial (₡)</Label>
          <Input
            type="number"
            inputMode="decimal"
            min="1"
            max={producto ? producto.precio * cantidad : undefined}
            step="0.01"
            placeholder={producto ? String(producto.precio * cantidad) : "0"}
          />
        </TextField>
      )}

      <div className="flex items-end justify-end gap-3 sm:col-span-2">
        {producto && (
          <span className="pb-2 text-sm">
            {stock > 0 && <span className="text-muted">quedan {stock} · </span>}
            Total:{" "}
            <span className="text-base font-bold text-accent">
              {fmtCRC(producto.precio * cantidad)}
            </span>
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
