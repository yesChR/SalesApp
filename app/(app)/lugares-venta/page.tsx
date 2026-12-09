import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getResidencias} from "@/lib/services/residencias";

import {ResidenciasView} from "./ResidenciasView";

async function LugaresLista() {
  const emprendimiento = await getEmprendimientoActual();
  const residencias = await getResidencias(emprendimiento.idEmprendimiento);

  return (
    <ResidenciasView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      residencias={residencias}
    />
  );
}

export default function LugaresVentaPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando lugares de venta…</p>}>
      <LugaresLista />
    </Suspense>
  );
}
