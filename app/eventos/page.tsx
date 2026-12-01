import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getEventos} from "@/lib/services/eventos";
import {getEstadoEventos} from "@/lib/services/estadoEventos";
import {getProductos} from "@/lib/services/productos";

import {EventosView} from "./EventosView";

async function EventosLista() {
  const emprendimiento = await getEmprendimientoActual();
  const idEmprendimiento = emprendimiento.idEmprendimiento;
  const [eventos, estadosEvento, productos] = await Promise.all([
    getEventos(idEmprendimiento),
    getEstadoEventos(idEmprendimiento),
    getProductos(idEmprendimiento),
  ]);

  return (
    <EventosView
      idEmprendimiento={idEmprendimiento}
      eventos={eventos.map((e) => ({
        ...e,
        inversion: e.inversion ? Number(e.inversion) : null,
        eventoProductos: e.eventoProductos.map((ep) => ({
          idProducto: ep.idProducto,
          cantidadTotal: ep.cantidadTotal,
          nombre: ep.producto.nombre,
          precio: Number(ep.producto.precio),
        })),
      }))}
      estadosEvento={estadosEvento.filter((s) => s.estado)}
      productos={productos
        .filter((p) => p.estado)
        .map((p) => ({
          idProducto: p.idProducto,
          nombre: p.nombre,
          precio: Number(p.precio),
          imagen: p.archivo?.ruta ?? null,
        }))}
    />
  );
}

export default function EventosPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando eventos…</p>}>
      <EventosLista />
    </Suspense>
  );
}
