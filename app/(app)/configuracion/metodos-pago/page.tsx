import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getMetodosPago} from "@/lib/services/metodosPago";

import {MetodosPagoView} from "./MetodosPagoView";

async function MetodosPagoLista() {
  const emprendimiento = await getEmprendimientoActual();
  const metodosPago = await getMetodosPago(emprendimiento.idEmprendimiento);

  return (
    <MetodosPagoView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      metodosPago={metodosPago}
    />
  );
}

export default function MetodosPagoPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando métodos de pago…</p>}>
      <MetodosPagoLista />
    </Suspense>
  );
}
