"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getResidencias() {
  return prisma.residencia.findMany({ orderBy: { nombre: "asc" } });
}

export async function crearResidencia(formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.residencia.create({ data: { nombre } });
  revalidatePath("/residencias");
}

export async function actualizarResidencia(id: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.residencia.update({ where: { idResidencia: id }, data: { nombre } });
  revalidatePath("/residencias");
}

export async function eliminarResidencia(id: string) {
  await prisma.residencia.delete({ where: { idResidencia: id } });
  revalidatePath("/residencias");
}
