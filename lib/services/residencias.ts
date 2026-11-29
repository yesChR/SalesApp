"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerNombre, type CatalogoFormState } from "./helpers";

async function existeNombre(nombre: string, excludeId?: string) {
  const found = await prisma.residencia.findFirst({
    where: {
      nombre: { equals: nombre, mode: "insensitive" },
      ...(excludeId ? { idResidencia: { not: excludeId } } : {}),
    },
    select: { idResidencia: true },
  });
  return found !== null;
}

export async function getResidencias() {
  return prisma.residencia.findMany({ orderBy: { nombre: "asc" } });
}

export async function crearResidencia(
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };
  if (await existeNombre(nombre)) {
    return { error: `Ya existe una residencia llamada "${nombre}"` };
  }

  await prisma.residencia.create({ data: { nombre } });
  revalidatePath("/residencias");
  return {ok: true};
}

export async function actualizarResidencia(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };
  if (await existeNombre(nombre, id)) {
    return { error: `Ya existe otra residencia llamada "${nombre}"` };
  }

  await prisma.residencia.update({ where: { idResidencia: id }, data: { nombre } });
  revalidatePath("/residencias");
  return {ok: true};
}

export async function cambiarEstadoResidencia(id: string, estado: boolean) {
  await prisma.residencia.update({ where: { idResidencia: id }, data: { estado } });
  revalidatePath("/residencias");
  return {ok: true};
}

export async function eliminarResidencia(id: string) {
  await prisma.residencia.delete({ where: { idResidencia: id } });
  revalidatePath("/residencias");
  return {ok: true};
}
