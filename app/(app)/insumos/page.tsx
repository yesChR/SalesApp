import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getInsumos} from "@/lib/services/insumos";

import {InsumosView} from "./InsumosView";

async function InsumosLista() {
  const emprendimiento = await getEmprendimientoActual();
  const insumos = await getInsumos(emprendimiento.idEmprendimiento);

  return (
    <InsumosView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      insumos={insumos.map((i) => ({...i, costoUnitario: Number(i.costoUnitario)}))}
    />
  );
}

export default function InsumosPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando insumos…</p>}>
      <InsumosLista />
    </Suspense>
  );
}
