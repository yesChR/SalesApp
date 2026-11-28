"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getMetodosPago(idEmprendimiento: string) {
  return prisma.metodoPago.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearMetodoPago(idEmprendimiento: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.metodoPago.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/metodos-pago");
}

export async function actualizarMetodoPago(id: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.metodoPago.update({ where: { idMetodoPago: id }, data: { nombre } });
  revalidatePath("/metodos-pago");
}

export async function eliminarMetodoPago(id: string) {
  await prisma.metodoPago.delete({ where: { idMetodoPago: id } });
  revalidatePath("/metodos-pago");
}
