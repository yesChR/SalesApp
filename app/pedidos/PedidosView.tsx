"use client";

import {Button, Card} from "@heroui/react";
import {Check} from "@gravity-ui/icons";

import type {
  ClienteModel,
  EstadoPedidoModel,
  MetodoPagoModel,
  TipoVentaModel,
} from "@/lib/generated/prisma/models";
import {DataTable, type DataTableColumn} from "@/components/ui/DataTable";
import {marcarEntregado} from "@/lib/services/pedidos";
import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";

import {PedidoAcciones} from "./PedidoAcciones";
import {PedidoForm} from "./PedidoForm";
import type {EventoConProductos, PedidoLista} from "./types";
import {fmtCRC} from "../eventos/ProductosSelector";

const columns: DataTableColumn<PedidoLista>[] = [
  {
    id: "evento",
    name: "Evento",
    render: (p) => p.evento.nombre,
  },
  {
    id: "cliente",
    name: "Cliente",
    render: (p) => `${p.cliente.nombre} ${p.cliente.apellido ?? ""}`.trim(),
  },
  {id: "producto", name: "Producto", render: (p) => p.producto.nombre},
  {id: "cantidad", name: "Cant.", align: "center", render: (p) => p.cantidad},
  {
    id: "total",
    name: "Total",
    render: (p) => (
      <span className="font-semibold text-accent">
        {fmtCRC(p.producto.precio * p.cantidad)}
      </span>
    ),
  },
  {
    id: "saldo",
    name: "Saldo",
    render: (p) => {
      const total = p.producto.precio * p.cantidad;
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
    id: "entregado",
    name: "Entregado",
    align: "center",
    render: (p) => (
      <Button
        variant="tertiary"
        isIconOnly
        size="sm"
        aria-label={p.entregado ? "Marcar no entregado" : "Marcar entregado"}
        onPress={() => marcarEntregado(p.idPedido, !p.entregado)}
        className={p.entregado ? "text-accent" : "text-muted"}
      >
        <Check className="size-4" />
      </Button>
    ),
  },
  {
    id: "estado",
    name: "Estado",
    render: (p) =>
      p.estadoPedido ? (
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
          {p.estadoPedido.nombre}
        </span>
      ) : (
        <span className="text-muted">—</span>
      ),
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
  estadosPedido,
  metodosPago,
  tiposVenta,
}: {
  idEmprendimiento: string;
  pedidos: PedidoLista[];
  clientes: ClienteModel[];
  eventos: EventoConProductos[];
  estadosPedido: EstadoPedidoModel[];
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
              estadosPedido={estadosPedido}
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
                      estadosPedido={estadosPedido}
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
                p.producto.nombre,
                p.estadoPedido?.nombre,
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
