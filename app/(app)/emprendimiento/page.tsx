import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";

import {EmprendimientoView} from "./EmprendimientoView";

async function EmprendimientoDetalle() {
  const emprendimiento = await getEmprendimientoActual();

  return <EmprendimientoView nombre={emprendimiento.nombre} />;
}

export default function EmprendimientoPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando emprendimiento…</p>}>
      <EmprendimientoDetalle />
    </Suspense>
  );
}
