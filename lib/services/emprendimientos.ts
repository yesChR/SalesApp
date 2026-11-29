"use server";

import { prisma } from "@/lib/prisma";

export async function getEmprendimientoActual() {
  const existente = await prisma.emprendimiento.findFirst();
  if (existente) return existente;

  return prisma.emprendimiento.create({ data: { nombre: "Mi emprendimiento" } });
}
