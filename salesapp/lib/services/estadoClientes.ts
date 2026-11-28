"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getEstadoClientes(idEmprendimiento: string) {
  return prisma.estadoCliente.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearEstadoCliente(idEmprendimiento: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.estadoCliente.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/estado-clientes");
}

export async function actualizarEstadoCliente(id: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.estadoCliente.update({ where: { idEstadoCliente: id }, data: { nombre } });
  revalidatePath("/estado-clientes");
}

export async function eliminarEstadoCliente(id: string) {
  await prisma.estadoCliente.delete({ where: { idEstadoCliente: id } });
  revalidatePath("/estado-clientes");
}
