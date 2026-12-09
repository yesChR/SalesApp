import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getClientes} from "@/lib/services/clientes";
import {getResidencias} from "@/lib/services/residencias";

import {ClientesView} from "./ClientesView";

async function ClientesLista() {
  const emprendimiento = await getEmprendimientoActual();
  const [clientes, residencias] = await Promise.all([
    getClientes(emprendimiento.idEmprendimiento),
    getResidencias(emprendimiento.idEmprendimiento),
  ]);

  return (
    <ClientesView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      clientes={clientes}
      residencias={residencias.filter((r) => r.estado)}
    />
  );
}

export default function ClientesPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando clientes…</p>}>
      <ClientesLista />
    </Suspense>
  );
}
