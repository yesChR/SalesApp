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
  TextField,
  useOverlayState,
} from "@heroui/react";
import {ArrowDownToLine, EllipsisVertical, Pencil, Picture, Printer, Wallet} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import {ImagenLightbox} from "@/components/ui/ImagenLightbox";
import type {
  ClienteModel,
  MetodoPagoModel,
  TipoVentaModel,
} from "@/lib/generated/prisma/models";
import {actualizarPedido, guardarComprobante} from "@/lib/services/pedidos";

import {AbonosModal} from "./AbonosModal";
import {ComprobanteModal} from "./ComprobanteModal";
import {ProductosSelectorPedido, seleccionDeDetalles, stockDisponible} from "./PedidoForm";
import type {ProductosSeleccion} from "../eventos/ProductosSelector";
import type {EventoConProductos, PedidoLista} from "./types";

export type {PedidoLista};

function SelectCatalogo<T extends {nombre: string}>({
  name,
  label,
  placeholder,
  items,
  idKey,
  defaultKey,
  selectedKey,
  onSelectionChange,
}: {
  name: string;
  label: string;
  placeholder: string;
  items: T[];
  idKey: keyof T & string;
  defaultKey?: string;
  selectedKey?: string | null;
  onSelectionChange?: (key: React.Key | null) => void;
}) {
  return (
    <Select
      name={name}
      placeholder={placeholder}
      defaultSelectedKey={defaultKey}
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

export function PedidoAcciones({
  pedido,
  clientes,
  eventos,
  pedidos,
  metodosPago,
  tiposVenta,
  negocio,
}: {
  pedido: PedidoLista;
  clientes: ClienteModel[];
  eventos: EventoConProductos[];
  pedidos: PedidoLista[];
  metodosPago: MetodoPagoModel[];
  tiposVenta: TipoVentaModel[];
  negocio: string;
}) {
  const editModal = useOverlayState();
  const comprobanteModal = useOverlayState();
  const reciboModal = useOverlayState();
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
  const [idTipoVenta, setIdTipoVenta] = useState<string | null>(pedido.idTipoVenta);
  const [seleccion, setSeleccion] = useState<ProductosSeleccion>(() =>
    seleccionDeDetalles(pedido.detalles),
  );

  useEffect(() => {
    if (state?.ok) editModal.close();
  }, [state]);
  useEffect(() => {
    if (comprobanteState?.ok) comprobanteModal.close();
  }, [comprobanteState]);

  const onMenuAction = (key: React.Key) => {
    if (key === "editar") editModal.open();
    if (key === "abonos") abonosModal.open();
    if (key === "recibo") reciboModal.open();
    if (key === "foto-pago") comprobanteModal.open();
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

  // Al cambiar de evento, quita productos que no pertenecen al nuevo evento
  useEffect(() => {
    const ids = new Set(productosDelEvento.map((ep) => ep.idProducto));
    setSeleccion((sel) => {
      const limpia: ProductosSeleccion = {};
      for (const [id, v] of Object.entries(sel)) {
        if (v.sel && ids.has(id)) limpia[id] = v;
      }
      return limpia;
    });
  }, [productosDelEvento]);

  const nombreCliente = `${pedido.cliente.nombre} ${pedido.cliente.apellido ?? ""}`.trim();
  const esDomicilio = tiposVenta.find(
    (t) => t.idTipoVenta === idTipoVenta,
  )?.requiereDireccion;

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
          onPress={() => reciboModal.open()}
        >
          <Printer className="size-4" />
        </Button>
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label="Foto de pago"
          onPress={() => comprobanteModal.open()}
        >
          <Picture
            className={pedido.archivo?.ruta ? "size-4 text-accent" : "size-4"}
          />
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
              <Dropdown.Item id="recibo" textValue="Comprobante">
                <div className="flex h-8 items-start justify-center pt-px">
                  <Printer className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>Comprobante</Label>
                  <Description>Imprimir o enviar por WhatsApp</Description>
                </div>
              </Dropdown.Item>
              <Dropdown.Item id="foto-pago" textValue="Foto de pago">
                <div className="flex h-8 items-start justify-center pt-px">
                  <Picture className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>Foto de pago</Label>
                  <Description>Adjuntar comprobante del cliente</Description>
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
            defaultKey={pedido.idMetodoPago ?? undefined}
          />
          <SelectCatalogo
            name="idTipoVenta"
            label="Tipo de venta"
            placeholder="Seleccionar tipo"
            items={tiposVenta}
            idKey="idTipoVenta"
            defaultKey={pedido.idTipoVenta ?? undefined}
            selectedKey={idTipoVenta}
            onSelectionChange={(key) => setIdTipoVenta(key as string | null)}
          />

          {(esDomicilio || pedido.lugarEntrega) && (
            <TextField
              name="lugarEntrega"
              isRequired={esDomicilio}
              defaultValue={pedido.lugarEntrega ?? ""}
              className="sm:col-span-2"
            >
              <Label>Lugar de entrega</Label>
              <Input placeholder="Dirección exacta o señas de dónde dejar el pedido" />
            </TextField>
          )}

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
        title={`Foto de pago — ${nombreCliente}`}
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

      <ComprobanteModal
        pedido={pedido}
        negocio={negocio}
        isOpen={reciboModal.isOpen}
        onOpenChange={reciboModal.setOpen}
      />
    </div>
  );
}
