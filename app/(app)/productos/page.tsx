import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getInsumos} from "@/lib/services/insumos";
import {getProductos} from "@/lib/services/productos";

import {ProductosView} from "./ProductosView";

async function ProductosLista() {
  const emprendimiento = await getEmprendimientoActual();
  const [productos, insumos] = await Promise.all([
    getProductos(emprendimiento.idEmprendimiento),
    getInsumos(emprendimiento.idEmprendimiento),
  ]);

  return (
    <ProductosView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      productos={productos.map((p) => {
        const {productoInsumos, ...resto} = p;
        const receta = productoInsumos.map((pi) => ({
          idInsumo: pi.idInsumo,
          nombre: pi.insumo.nombre,
          unidad: pi.insumo.unidad,
          costoUnitario: Number(pi.insumo.costoUnitario),
          cantidad: Number(pi.cantidad),
        }));
        return {
          ...resto,
          precio: Number(p.precio),
          receta,
          costo: receta.length
            ? receta.reduce((t, r) => t + r.costoUnitario * r.cantidad, 0)
            : null,
        };
      })}
      insumos={insumos
        .filter((i) => i.estado)
        .map((i) => ({
          idInsumo: i.idInsumo,
          nombre: i.nombre,
          unidad: i.unidad,
          costoUnitario: Number(i.costoUnitario),
        }))}
    />
  );
}

export default function ProductosPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando productos…</p>}>
      <ProductosLista />
    </Suspense>
  );
}
