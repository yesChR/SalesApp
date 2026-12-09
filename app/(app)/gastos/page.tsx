import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getEventos} from "@/lib/services/eventos";
import {getGastos} from "@/lib/services/gastos";

import {GastosView, type GastoItem} from "./GastosView";

async function GastosLista() {
  const emprendimiento = await getEmprendimientoActual();
  const [gastos, eventos] = await Promise.all([
    getGastos(emprendimiento.idEmprendimiento),
    getEventos(emprendimiento.idEmprendimiento),
  ]);

  const items: GastoItem[] = gastos.map((g) => ({
    idGasto: g.idGasto,
    monto: Number(g.monto),
    categoria: g.categoria,
    descripcion: g.descripcion,
    fecha: g.fecha,
    eventoNombre: g.evento?.nombre ?? null,
    archivo: g.archivo ? {ruta: g.archivo.ruta ?? "", tipo: g.archivo.tipo} : null,
  }));

  return (
    <GastosView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      eventos={eventos
        .filter((e) => !e.cancelada)
        .map((e) => ({idEvento: e.idEvento, nombre: e.nombre}))}
      gastos={items}
    />
  );
}

export default function GastosPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando gastos…</p>}>
      <GastosLista />
    </Suspense>
  );
}
