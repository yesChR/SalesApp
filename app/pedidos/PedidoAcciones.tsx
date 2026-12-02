"use client";

import {useActionState, useEffect, useMemo, useState} from "react";

import {
  Button,
  Description,
  Dropdown,
  Input,
  Label,
  ListBox,
  Select,
  Separator,
  TextField,
  useOverlayState,
} from "@heroui/react";
import {ArrowDownToLine, EllipsisVertical, Pencil, Receipt, TrashBin, Wallet} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import {ImagenLightbox} from "@/components/ui/ImagenLightbox";
import type {
  ClienteModel,
  EstadoPedidoModel,
  MetodoPagoModel,
  TipoVentaModel,
} from "@/lib/generated/prisma/models";
import {actualizarPedido, eliminarPedido, guardarComprobante} from "@/lib/services/pedidos";

import {AbonosModal} from "./AbonosModal";
import {stockDisponible} from "./PedidoForm";
import {fmtCRC} from "../eventos/ProductosSelector";
import type {EventoConProductos, PedidoLista} from "./types";

export type {PedidoLista};

function SelectCatalogo<T extends {nombre: string}>({
  name,
  label,
  placeholder,
  items,
  idKey,
  defaultKey,
}: {
  name: string;
  label: string;
  placeholder: string;
  items: T[];
  idKey: keyof T & string;
  defaultKey?: string;
}) {
  return (
    <Select name={name} placeholder={placeholder} defaultSelectedKey={defaultKey}>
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

export function PedidoAcciones({
  pedido,
  clientes,
  eventos,
  pedidos,
  estadosPedido,
  metodosPago,
  tiposVenta,
}: {
  pedido: PedidoLista;
  clientes: ClienteModel[];
  eventos: EventoConProductos[];
  pedidos: PedidoLista[];
  estadosPedido: EstadoPedidoModel[];
  metodosPago: MetodoPagoModel[];
  tiposVenta: TipoVentaModel[];
}) {
  const editModal = useOverlayState();
  const comprobanteModal = useOverlayState();
  const abonosModal = useOverlayState();
  const [state, formAction] = useActionState(
    actualizarPedido.bind(null, pedido.idPedido),
    undefined,
  );
  const [comprobanteState, comprobanteAction] = useActionState(
    guardarComprobante.bind(null, pedido.idPedido),
    undefined,
  );

  const [idEvento, setIdEvento] = useState<string | null>(pedido.idEvento);
  const [idProducto, setIdProducto] = useState<string | null>(pedido.idProducto);

  useEffect(() => {
    if (state?.ok) editModal.close();
  }, [state]);
  useEffect(() => {
    if (comprobanteState?.ok) comprobanteModal.close();
  }, [comprobanteState]);

  const onMenuAction = (key: React.Key) => {
    if (key === "editar") editModal.open();
    if (key === "abonos") abonosModal.open();
    if (key === "comprobante") comprobanteModal.open();
    if (key === "eliminar") eliminarPedido(pedido.idPedido);
  };

  const evento = eventos.find((e) => e.idEvento === idEvento);
  const productosDelEvento = useMemo(
    () =>
      (evento?.eventoProductos ?? []).map((ep) => ({
        ...ep,
        disponible: stockDisponible(evento, pedidos, ep.idProducto, pedido.idPedido),
      })),
    [evento, pedidos, pedido.idPedido],
  );

  const nombreCliente = `${pedido.cliente.nombre} ${pedido.cliente.apellido ?? ""}`.trim();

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
          aria-label="Abonos"
          onPress={() => abonosModal.open()}
        >
          <Wallet className="size-4" />
        </Button>
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label="Comprobante"
          onPress={() => comprobanteModal.open()}
        >
          <Receipt
            className={pedido.archivo?.ruta ? "size-4 text-accent" : "size-4"}
          />
        </Button>
        <Button
          variant="danger-soft"
          isIconOnly
          size="sm"
          aria-label="Eliminar"
          onPress={() => eliminarPedido(pedido.idPedido)}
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
                  <Description>Cambiar los datos del pedido</Description>
                </div>
              </Dropdown.Item>
              <Dropdown.Item id="abonos" textValue="Abonos">
                <div className="flex h-8 items-start justify-center pt-px">
                  <Wallet className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>Abonos</Label>
                  <Description>Registrar pagos parciales</Description>
                </div>
              </Dropdown.Item>
              <Dropdown.Item id="comprobante" textValue="Comprobante">
                <div className="flex h-8 items-start justify-center pt-px">
                  <Receipt className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>Comprobante</Label>
                  <Description>Adjuntar foto del pago</Description>
                </div>
              </Dropdown.Item>
              <Separator />
              <Dropdown.Item id="eliminar" textValue="Eliminar" variant="danger">
                <div className="flex h-8 items-start justify-center pt-px">
                  <TrashBin className="size-4 shrink-0 text-danger" />
                </div>
                <div className="flex flex-col">
                  <Label>Eliminar</Label>
                  <Description>Borrar permanentemente</Description>
                </div>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>

      <FormModal
        title="Editar pedido"
        isOpen={editModal.isOpen}
        onOpenChange={editModal.setOpen}
        className="sm:max-w-[720px]"
      >
        <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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

          <Select
            name="idCliente"
            placeholder="Seleccionar cliente"
            isRequired
            defaultSelectedKey={pedido.idCliente}
          >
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
            placeholder="Seleccionar producto"
            isRequired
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

          <TextField name="cantidad" defaultValue={String(pedido.cantidad)}>
            <Label>Cantidad</Label>
            <Input type="number" inputMode="numeric" min="1" step="1" />
          </TextField>

          <SelectCatalogo
            name="idEstadoPedido"
            label="Estado"
            placeholder="Seleccionar estado"
            items={estadosPedido}
            idKey="idEstadoPedido"
            defaultKey={pedido.idEstadoPedido ?? undefined}
          />
          <SelectCatalogo
            name="idMetodoPago"
            label="Método de pago"
            placeholder="Seleccionar método"
            items={metodosPago}
            idKey="idMetodoPago"
            defaultKey={pedido.idMetodoPago ?? undefined}
          />
          <SelectCatalogo
            name="idTipoVenta"
            label="Tipo de venta"
            placeholder="Seleccionar tipo"
            items={tiposVenta}
            idKey="idTipoVenta"
            defaultKey={pedido.idTipoVenta ?? undefined}
          />

          <div className="flex items-end sm:col-span-3">
            <Button
              type="submit"
              variant="primary"
              className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover w-full"
            >
              Guardar
            </Button>
          </div>
          {state?.error && <p className="text-xs text-danger sm:col-span-3">{state.error}</p>}
        </form>
      </FormModal>

      <FormModal
        title={`Comprobante — ${nombreCliente}`}
        isOpen={comprobanteModal.isOpen}
        onOpenChange={comprobanteModal.setOpen}
      >
        <form action={comprobanteAction} className="flex flex-col gap-3">
          {pedido.archivo?.ruta ? (
            <div className="flex flex-col gap-2">
              <ImagenLightbox
                src={pedido.archivo.ruta}
                nombre={`Pedido de ${nombreCliente}`}
                className="h-36 w-full"
              />
              <a
                href={pedido.archivo.ruta}
                download
                className="flex items-center justify-center gap-2 rounded-field bg-default px-3 py-2 text-sm font-medium hover:bg-accent-soft"
              >
                <ArrowDownToLine className="size-4" />
                Descargar comprobante
              </a>
            </div>
          ) : (
            <p className="text-sm text-muted">Sin comprobante adjunto.</p>
          )}
          <div className="flex flex-col gap-1">
            <Label>{pedido.archivo?.ruta ? "Reemplazar foto" : "Foto del comprobante"}</Label>
            <input
              type="file"
              name="imagen"
              accept="image/*"
              className="block w-full text-sm text-muted file:mr-3 file:rounded-field file:border-0 file:bg-default file:px-3 file:py-1.5 file:text-sm file:font-medium"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
          >
            Guardar comprobante
          </Button>
          {comprobanteState?.error && (
            <p className="text-xs text-danger">{comprobanteState.error}</p>
          )}
        </form>
      </FormModal>

      <AbonosModal
        pedido={pedido}
        isOpen={abonosModal.isOpen}
        onOpenChange={abonosModal.setOpen}
      />
    </div>
  );
}
