import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getEstadoEventos} from "@/lib/services/estadoEventos";

import {EstadosEventoView} from "./EstadosEventoView";

async function EstadosEventoLista() {
  const emprendimiento = await getEmprendimientoActual();
  const estadosEvento = await getEstadoEventos(emprendimiento.idEmprendimiento);

  return (
    <EstadosEventoView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      estadosEvento={estadosEvento}
    />
  );
}

export default function EstadosEventoPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando estados de evento…</p>}>
      <EstadosEventoLista />
    </Suspense>
  );
}
