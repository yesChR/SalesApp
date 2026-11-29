import {Suspense} from "react";

import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getProductos} from "@/lib/services/productos";

import {ProductosView} from "./ProductosView";

async function ProductosLista() {
  const emprendimiento = await getEmprendimientoActual();
  const productos = await getProductos(emprendimiento.idEmprendimiento);

  return (
    <ProductosView
      idEmprendimiento={emprendimiento.idEmprendimiento}
      productos={productos.map((p) => ({...p, precio: Number(p.precio)}))}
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
