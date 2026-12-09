import {Suspense} from "react";

import {getClientes} from "@/lib/services/clientes";
import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getEventos} from "@/lib/services/eventos";
import {getMetodosPago} from "@/lib/services/metodosPago";
import {getResidencias} from "@/lib/services/residencias";
import {getPedidos} from "@/lib/services/pedidos";
import {getTipoVentas} from "@/lib/services/tipoVentas";

import {PedidosView} from "./PedidosView";

async function PedidosLista() {
  const emprendimiento = await getEmprendimientoActual();
  const [pedidos, clientes, eventos, metodosPago, tiposVenta, residencias] =
    await Promise.all([
      getPedidos(emprendimiento.idEmprendimiento),
      getClientes(emprendimiento.idEmprendimiento),
      getEventos(emprendimiento.idEmprendimiento),
      getMetodosPago(emprendimiento.idEmprendimiento),
      getTipoVentas(emprendimiento.idEmprendimiento),
      getResidencias(emprendimiento.idEmprendimiento),
    ]);

  return (
    <PedidosView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      nombreEmprendimiento={emprendimiento.nombre}
      pedidos={pedidos.map(({detalles, ...p}) => ({
        ...p,
        evento: {
          ...p.evento,
          inversion:
            p.evento.inversion == null ? null : Number(p.evento.inversion),
        },
        detalles: detalles.map((d) => ({
          idDetalle: d.idDetalle,
          idProducto: d.idProducto,
          cantidad: d.cantidad,
          producto: {
            idProducto: d.eventoProducto.producto.idProducto,
            nombre: d.eventoProducto.producto.nombre,
            precio: Number(d.eventoProducto.producto.precio),
          },
        })),
        abonos: p.abonos.map((a) => ({
          ...a,
          monto: Number(a.monto),
          recibido: Number(a.recibido),
        })),
      }))}
      clientes={clientes.filter((c) => c.estado)}
      eventos={eventos.map(({pedidos: _pedidos, _count, ...e}) => ({
        ...e,
        inversion: e.inversion == null ? null : Number(e.inversion),
        eventoProductos: e.eventoProductos.map((ep) => ({
          idProducto: ep.idProducto,
          cantidadTotal: ep.cantidadTotal,
          producto: {
            idProducto: ep.producto.idProducto,
            nombre: ep.producto.nombre,
            precio: Number(ep.producto.precio),
            imagen: ep.producto.archivo?.ruta ?? null,
          },
        })),
      }))}
      metodosPago={metodosPago.filter((m) => m.estado)}
      tiposVenta={tiposVenta.filter((t) => t.estado)}
      residencias={residencias.filter((r) => r.estado)}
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
