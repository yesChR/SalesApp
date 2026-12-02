"use server";

import { revalidatePath, updateTag } from "next/cache";

import { prisma } from "@/lib/prisma";

export async function getEmprendimientoActual() {
  const existente = await prisma.emprendimiento.findFirst();
  if (existente) return existente;

  return prisma.emprendimiento.create({ data: { nombre: "Mi emprendimiento" } });
}

export async function guardarColorMarca(idEmprendimiento: string, colorMarca: string) {
  if (!/^#[0-9a-fA-F]{6}$/.test(colorMarca)) {
    return { error: "Color inválido" };
  }
  await prisma.emprendimiento.update({
    where: { idEmprendimiento },
    data: { colorMarca },
  });
  updateTag("emprendimiento");
  revalidatePath("/", "layout");
  return { ok: true };
}
