import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getEstadoPedidos} from "@/lib/services/estadoPedidos";

import {EstadosPedidoView} from "./EstadosPedidoView";

async function EstadosPedidoLista() {
  const emprendimiento = await getEmprendimientoActual();
  const estadosPedido = await getEstadoPedidos(emprendimiento.idEmprendimiento);

  return (
    <EstadosPedidoView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      estadosPedido={estadosPedido}
    />
  );
}

export default function EstadosPedidoPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando estados de pedido…</p>}>
      <EstadosPedidoLista />
    </Suspense>
  );
}
