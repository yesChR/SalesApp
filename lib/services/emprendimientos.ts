"use server";

import { revalidatePath, updateTag } from "next/cache";

import { requireUsuario } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getEmprendimientoActual() {
  const usuario = await requireUsuario();
  return usuario.emprendimiento;
}

export async function guardarColorMarca(idEmprendimiento: string, colorMarca: string) {
  if (!/^#[0-9a-fA-F]{6}$/.test(colorMarca)) {
    return { error: "Color inválido" };
  }
  await prisma.emprendimiento.update({
    where: { idEmprendimiento },
    data: { colorMarca },
  });
  updateTag(`emprendimiento-${idEmprendimiento}`);
  revalidatePath("/", "layout");
  return { ok: true };
}
