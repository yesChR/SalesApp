"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getEstadoEventos(idEmprendimiento: string) {
  return prisma.estadoEvento.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearEstadoEvento(idEmprendimiento: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.estadoEvento.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/estado-eventos");
}

export async function actualizarEstadoEvento(id: string, formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return;

  await prisma.estadoEvento.update({ where: { idEstadoEvento: id }, data: { nombre } });
  revalidatePath("/estado-eventos");
}

export async function eliminarEstadoEvento(id: string) {
  await prisma.estadoEvento.delete({ where: { idEstadoEvento: id } });
  revalidatePath("/estado-eventos");
}
