import { cacheTag } from "next/cache";

import { prisma } from "@/lib/prisma";

export async function getEmprendimientoCached() {
  "use cache";
  cacheTag("emprendimiento");
  return prisma.emprendimiento.findFirst();
}
