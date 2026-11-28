"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getTipoVentas(idEmprendimiento: string) {
  return prisma.tipoVenta.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearTipoVenta(idEmprendimiento: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.tipoVenta.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/tipo-ventas");
}

export async function actualizarTipoVenta(id: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.tipoVenta.update({ where: { idTipoVenta: id }, data: { nombre } });
  revalidatePath("/tipo-ventas");
}

export async function eliminarTipoVenta(id: string) {
  await prisma.tipoVenta.delete({ where: { idTipoVenta: id } });
  revalidatePath("/tipo-ventas");
}
