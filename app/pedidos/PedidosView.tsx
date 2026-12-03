"use client";

import {Card} from "@heroui/react";

import type {
  ClienteModel,
  MetodoPagoModel,
  TipoVentaModel,
} from "@/lib/generated/prisma/models";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {PedidoAcciones} from "./PedidoAcciones";
import {PedidoForm} from "./PedidoForm";
import {totalPedido, type EventoConProductos, type PedidoLista} from "./types";
import {fmtCRC} from "../eventos/ProductosSelector";

const columns: DataTableColumn<PedidoLista>[] = [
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
    id: "residencia",
    name: "Residencia",
    render: (p) => p.cliente.residencia?.nombre ?? "—",
  },
  {
    id: "lugar",
    name: "Lugar de entrega",
    render: (p) => p.lugarEntrega ?? "—",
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
      return saldo <= 0 ? (
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
          Pagado
        </span>
      ) : (
        <span className="rounded-full bg-danger-soft px-2 py-0.5 text-xs text-danger">
          Debe {fmtCRC(saldo)}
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

export function PedidosView({
  idEmprendimiento,
  pedidos,
  clientes,
  eventos,
  metodosPago,
  tiposVenta,
}: {
  idEmprendimiento: string;
  pedidos: PedidoLista[];
  clientes: ClienteModel[];
  eventos: EventoConProductos[];
  metodosPago: MetodoPagoModel[];
  tiposVenta: TipoVentaModel[];
}) {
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
              description={`${pedidos.length} registrados`}
              columns={[
                ...columns,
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
                    />
                  ),
                },
              ]}
              rows={pedidos}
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
