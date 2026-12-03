import { cacheTag } from "next/cache";

import { prisma } from "@/lib/prisma";

export async function getEmprendimientoCached(idEmprendimiento: string) {
  "use cache";
  cacheTag(`emprendimiento-${idEmprendimiento}`);
  return prisma.emprendimiento.findUnique({ where: { idEmprendimiento } });
}
