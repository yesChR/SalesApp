import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getTipoVentas} from "@/lib/services/tipoVentas";

import {TiposVentaView} from "./TiposVentaView";

async function TiposVentaLista() {
  const emprendimiento = await getEmprendimientoActual();
  const tiposVenta = await getTipoVentas(emprendimiento.idEmprendimiento);

  return (
    <TiposVentaView idEmprendimiento={emprendimiento.idEmprendimiento} tiposVenta={tiposVenta} />
  );
}

export default function TiposVentaPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando tipos de venta…</p>}>
      <TiposVentaLista />
    </Suspense>
  );
}
