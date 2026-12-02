import {Suspense} from "react";

import {getClientes} from "@/lib/services/clientes";
import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getEstadoPedidos} from "@/lib/services/estadoPedidos";
import {getEventos} from "@/lib/services/eventos";
import {getMetodosPago} from "@/lib/services/metodosPago";
import {getPedidos} from "@/lib/services/pedidos";
import {getTipoVentas} from "@/lib/services/tipoVentas";

import {PedidosView} from "./PedidosView";

async function PedidosLista() {
  const emprendimiento = await getEmprendimientoActual();
  const [pedidos, clientes, eventos, estadosPedido, metodosPago, tiposVenta] =
    await Promise.all([
      getPedidos(emprendimiento.idEmprendimiento),
      getClientes(emprendimiento.idEmprendimiento),
      getEventos(emprendimiento.idEmprendimiento),
      getEstadoPedidos(emprendimiento.idEmprendimiento),
      getMetodosPago(emprendimiento.idEmprendimiento),
      getTipoVentas(emprendimiento.idEmprendimiento),
    ]);

  return (
    <PedidosView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      pedidos={pedidos.map(({eventoProducto, ...p}) => ({
        ...p,
        evento: {
          ...eventoProducto.evento,
          inversion:
            eventoProducto.evento.inversion == null
              ? null
              : Number(eventoProducto.evento.inversion),
        },
        producto: {
          ...eventoProducto.producto,
          precio: Number(eventoProducto.producto.precio),
        },
        abonos: p.abonos.map((a) => ({
          ...a,
          monto: Number(a.monto),
          recibido: Number(a.recibido),
        })),
      }))}
      clientes={clientes.filter((c) => c.estado)}
      eventos={eventos.map((e) => ({
        ...e,
        inversion: e.inversion == null ? null : Number(e.inversion),
        eventoProductos: e.eventoProductos.map((ep) => ({
          idProducto: ep.idProducto,
          cantidadTotal: ep.cantidadTotal,
          producto: {
            idProducto: ep.producto.idProducto,
            nombre: ep.producto.nombre,
            precio: Number(ep.producto.precio),
          },
        })),
      }))}
      estadosPedido={estadosPedido.filter((e) => e.estado)}
      metodosPago={metodosPago.filter((m) => m.estado)}
      tiposVenta={tiposVenta.filter((t) => t.estado)}
    />
  );
}

export default function PedidosPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando pedidos…</p>}>
      <PedidosLista />
    </Suspense>
  );
}
