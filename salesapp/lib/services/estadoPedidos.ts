"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getEstadoPedidos(idEmprendimiento: string) {
  return prisma.estadoPedido.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearEstadoPedido(idEmprendimiento: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.estadoPedido.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/estado-pedidos");
}

export async function actualizarEstadoPedido(id: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.estadoPedido.update({ where: { idEstadoPedido: id }, data: { nombre } });
  revalidatePath("/estado-pedidos");
}

export async function eliminarEstadoPedido(id: string) {
  await prisma.estadoPedido.delete({ where: { idEstadoPedido: id } });
  revalidatePath("/estado-pedidos");
}
