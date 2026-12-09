"use client";

import {useEffect, useMemo, useState, useTransition} from "react";

import {Button, Card, Checkbox, ListBox, Select} from "@heroui/react";
import {FunnelXmark} from "@gravity-ui/icons";

import type {
  ClienteModel,
  MetodoPagoModel,
  ResidenciaModel,
  TipoVentaModel,
} from "@/lib/generated/prisma/models";
import {CsvButton} from "@/components/ui/CsvButton";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";
import {WhatsAppIcon} from "@/components/ui/WhatsAppIcon";

import {marcarEntregado} from "@/lib/services/pedidos";
import {waLink} from "@/lib/whatsapp";

import {PedidoAcciones} from "./PedidoAcciones";
import {PedidoForm} from "./PedidoForm";
import {totalPedido, type EventoConProductos, type PedidoLista} from "./types";
import {fmtCRC} from "../eventos/ProductosSelector";

export function mensajeRecordatorio(p: PedidoLista, saldo: number, negocio: string) {
  const resumen = p.detalles
    .map((d) => `${d.producto.nombre} ×${d.cantidad}`)
    .join(", ");
  return `Hola ${p.cliente.nombre}, te recuerdo tu saldo de ${fmtCRC(saldo)} por tu pedido de la ${p.evento.nombre}: ${resumen}. ¡Gracias! — ${negocio}`;
}

export function WaRecordatorioButton({href}: {href: string}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Recordar por WhatsApp"
      title="Recordar por WhatsApp"
      className="grid size-6 shrink-0 place-items-center rounded-full bg-[#25D366]/15 text-[#128C4B] transition-colors hover:bg-[#25D366]/30"
    >
      <WhatsAppIcon className="size-3.5" />
    </a>
  );
}

const columns = (negocio: string): DataTableColumn<PedidoLista>[] => [
  {
    id: "entregado",
    name: "✓",
    align: "center",
    render: (p) => <EntregadoCheck pedido={p} />,
  },
  {
    id: "evento",
    name: "Sesión de venta",
    render: (p) => p.evento.nombre,
  },
  {
    id: "cliente",
    name: "Cliente",
    render: (p) => `${p.cliente.nombre} ${p.cliente.apellido ?? ""}`.trim(),
  },
  {
    id: "entrega",
    name: "Entrega",
    render: (p) => {
      const residencia = p.cliente.residencia?.nombre;
      if (!p.lugarEntrega && !residencia) return "—";
      return (
        <div className="flex flex-col">
          <span>{p.lugarEntrega ?? residencia}</span>
          {p.lugarEntrega && residencia && (
            <span className="text-xs text-muted">{residencia}</span>
          )}
        </div>
      );
    },
  },
  {
    id: "productos",
    name: "Productos",
    render: (p) =>
      p.detalles.map((d) => `${d.producto.nombre} ×${d.cantidad}`).join(", "),
  },
  {
    id: "total",
    name: "Total",
    render: (p) => (
      <span className="font-semibold text-accent">{fmtCRC(totalPedido(p))}</span>
    ),
  },
  {
    id: "saldo",
    name: "Saldo",
    render: (p) => {
      const total = totalPedido(p);
      const pagado = p.abonos.reduce((acc, a) => acc + a.monto, 0);
      const saldo = total - pagado;
      if (saldo <= 0) {
        return (
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
            Pagado
          </span>
        );
      }
      const href = waLink(p.cliente.celular, mensajeRecordatorio(p, saldo, negocio));
      return (
        <span className="inline-flex items-center gap-1.5">
          <span className="rounded-full bg-danger-soft px-2 py-0.5 text-xs text-danger">
            Debe {fmtCRC(saldo)}
          </span>
          {href && <WaRecordatorioButton href={href} />}
        </span>
      );
    },
  },
  {
    id: "estado",
    name: "Estado",
    render: (p) => {
      const total = totalPedido(p);
      const pagado = p.abonos.reduce((acc, a) => acc + a.monto, 0);
      const saldo = total - pagado;
      const [texto, cls] =
        saldo <= 0
          ? ["Cancelado", "bg-accent text-accent-foreground"]
          : pagado > 0
            ? ["Abonando", "bg-accent-soft text-accent"]
            : ["Debiendo", "bg-default text-muted"];
      return (
        <span className={`rounded-full px-2 py-0.5 text-xs ${cls}`}>{texto}</span>
      );
    },
  },
  {
    id: "pago",
    name: "Pago",
    render: (p) => p.metodoPago?.nombre ?? "—",
  },
];

export function EntregadoCheck({pedido}: {pedido: {idPedido: string; entregado: boolean}}) {
  const [marcado, setMarcado] = useState(pedido.entregado);
  const [, startTransition] = useTransition();

  useEffect(() => setMarcado(pedido.entregado), [pedido.entregado]);

  return (
    <Checkbox
      aria-label={marcado ? "Marcar como no entregado" : "Marcar como entregado"}
      isSelected={marcado}
      onChange={(v) => {
        setMarcado(v);
        startTransition(() => marcarEntregado(pedido.idPedido, v));
      }}
    >
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Content>
    </Checkbox>
  );
}

function estadoPagoDe(p: PedidoLista): "debiendo" | "abonando" | "cancelado" {
  const pagado = p.abonos.reduce((acc, a) => acc + a.monto, 0);
  const saldo = totalPedido(p) - pagado;
  return saldo <= 0 ? "cancelado" : pagado > 0 ? "abonando" : "debiendo";
}

const ESTADOS_FILTRO = [
  {id: "debiendo", nombre: "Debiendo"},
  {id: "abonando", nombre: "Abonando"},
  {id: "cancelado", nombre: "Cancelado"},
];

function FiltroSelect({
  ariaLabel,
  placeholder,
  items,
  value,
  onChange,
}: {
  ariaLabel: string;
  placeholder: string;
  items: {id: string; nombre: string}[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <Select
      aria-label={ariaLabel}
      placeholder={placeholder}
      selectedKey={value}
      onSelectionChange={(key) =>
        onChange(key == null || key === "todos" ? null : String(key))
      }
    >
      <Select.Trigger
        className={`w-full min-w-0 overflow-hidden ${value ? "bg-accent-soft text-accent" : ""}`}
      >
        <Select.Value className="truncate" />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          <ListBox.Item id="todos" textValue={placeholder}>
            {placeholder}
          </ListBox.Item>
          {items.map((i) => (
            <ListBox.Item key={i.id} id={i.id} textValue={i.nombre}>
              {i.nombre}
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

export function PedidosView({
  idEmprendimiento,
  nombreEmprendimiento,
  pedidos,
  clientes,
  eventos,
  metodosPago,
  tiposVenta,
  residencias,
}: {
  idEmprendimiento: string;
  nombreEmprendimiento: string;
  pedidos: PedidoLista[];
  clientes: ClienteModel[];
  eventos: EventoConProductos[];
  metodosPago: MetodoPagoModel[];
  tiposVenta: TipoVentaModel[];
  residencias: ResidenciaModel[];
}) {
  const [fSesion, setFSesion] = useState<string | null>(null);
  const [fCliente, setFCliente] = useState<string | null>(null);
  const [fEntrega, setFEntrega] = useState<string | null>(null);
  const [fEstado, setFEstado] = useState<string | null>(null);

  const hayFiltro = !!(fSesion || fCliente || fEntrega || fEstado);

  const pedidosFiltrados = useMemo(
    () =>
      pedidos.filter((p) => {
        if (fSesion && p.idEvento !== fSesion) return false;
        if (fCliente && p.idCliente !== fCliente) return false;
        if (fEntrega && p.cliente.idResidencia !== fEntrega) return false;
        if (fEstado && estadoPagoDe(p) !== fEstado) return false;
        return true;
      }),
    [pedidos, fSesion, fCliente, fEntrega, fEstado],
  );

  return (
    <div className="p-4 md:p-6">
      <div className="mb-4">
        <PageBreadcrumbs items={[{label: "Inicio", href: "/"}, {label: "Pedidos"}]} />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Card>
          <Card.Header>
            <Card.Title className="text-base font-semibold">Crear pedido</Card.Title>
          </Card.Header>
          <Card.Content>
            <PedidoForm
              idEmprendimiento={idEmprendimiento}
              clientes={clientes}
              eventos={eventos}
              pedidos={pedidos}
              metodosPago={metodosPago}
              tiposVenta={tiposVenta}
            />
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <DataTable
              title="Lista"
              description={
                hayFiltro
                  ? `${pedidosFiltrados.length} de ${pedidos.length} registrados`
                  : `${pedidos.length} registrados`
              }
              columns={[
                ...columns(nombreEmprendimiento),
                {
                  id: "acciones",
                  name: "Acciones",
                  align: "center",
                  render: (p) => (
                    <PedidoAcciones
                      pedido={p}
                      clientes={clientes}
                      eventos={eventos}
                      pedidos={pedidos}
                      metodosPago={metodosPago}
                      tiposVenta={tiposVenta}
                      negocio={nombreEmprendimiento}
                    />
                  ),
                },
              ]}
              toolbarExtras={(visibles) => (
                <div className="flex items-center gap-1.5">
                  <div className="w-28 sm:w-36">
                    <FiltroSelect
                      ariaLabel="Filtrar por sesión de venta"
                      placeholder="Sesión"
                      items={eventos.map((e) => ({id: e.idEvento, nombre: e.nombre}))}
                      value={fSesion}
                      onChange={setFSesion}
                    />
                  </div>
                  <div className="w-28 sm:w-36">
                    <FiltroSelect
                      ariaLabel="Filtrar por cliente"
                      placeholder="Cliente"
                      items={clientes.map((c) => ({
                        id: c.idCliente,
                        nombre: `${c.nombre} ${c.apellido ?? ""}`.trim(),
                      }))}
                      value={fCliente}
                      onChange={setFCliente}
                    />
                  </div>
                  <div className="w-24 sm:w-32">
                    <FiltroSelect
                      ariaLabel="Filtrar por entrega"
                      placeholder="Entrega"
                      items={residencias.map((r) => ({id: r.idResidencia, nombre: r.nombre}))}
                      value={fEntrega}
                      onChange={setFEntrega}
                    />
                  </div>
                  <div className="w-24 sm:w-32">
                    <FiltroSelect
                      ariaLabel="Filtrar por estado"
                      placeholder="Estado"
                      items={ESTADOS_FILTRO}
                      value={fEstado}
                      onChange={setFEstado}
                    />
                  </div>
                  {hayFiltro && (
                    <Button
                      variant="tertiary"
                      isIconOnly
                      size="sm"
                      aria-label="Limpiar filtros"
                      onPress={() => {
                        setFSesion(null);
                        setFCliente(null);
                        setFEntrega(null);
                        setFEstado(null);
                      }}
                    >
                      <FunnelXmark className="size-4" />
                    </Button>
                  )}
                  <CsvButton
                    filename="pedidos.csv"
                    headers={[
                      "Sesión",
                      "Cliente",
                      "Entrega",
                      "Productos",
                      "Total",
                      "Abonado",
                      "Saldo",
                      "Estado",
                      "Método de pago",
                      "Entregado",
                    ]}
                    rows={visibles.map((p) => {
                      const total = totalPedido(p);
                      const pagado = p.abonos.reduce((a, x) => a + x.monto, 0);
                      const saldo = total - pagado;
                      return [
                        p.evento.nombre,
                        `${p.cliente.nombre} ${p.cliente.apellido ?? ""}`.trim(),
                        p.lugarEntrega ?? p.cliente.residencia?.nombre ?? "",
                        p.detalles
                          .map((d) => `${d.producto.nombre} x${d.cantidad}`)
                          .join(", "),
                        total,
                        pagado,
                        Math.max(saldo, 0),
                        saldo <= 0 ? "Cancelado" : pagado > 0 ? "Abonando" : "Debiendo",
                        p.metodoPago?.nombre ?? "",
                        p.entregado ? "Sí" : "No",
                      ];
                    })}
                  />
                </div>
              )}
              rows={pedidosFiltrados}
              getRowKey={(p) => p.idPedido}
              emptyMessage="No hay pedidos. Crea el primero arriba."
              searchText={(p) => [
                p.evento.nombre,
                p.cliente.nombre,
                p.cliente.apellido,
                ...p.detalles.map((d) => d.producto.nombre),
                p.cliente.residencia?.nombre,
                p.lugarEntrega,
                p.metodoPago?.nombre,
              ]}
              searchPlaceholder="Buscar pedido…"
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
