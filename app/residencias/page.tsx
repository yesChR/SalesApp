import {Suspense} from "react";

import {getResidencias} from "@/lib/services/residencias";

import {ResidenciasView} from "./ResidenciasView";

async function ResidenciasLista() {
  const residencias = await getResidencias();

  return <ResidenciasView residencias={residencias} />;
}

export default function ResidenciasPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando residencias…</p>}>
      <ResidenciasLista />
    </Suspense>
  );
}
