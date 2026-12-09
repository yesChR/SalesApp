"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerNombre, type CatalogoFormState } from "./helpers";

const PATH = "/lugares-venta";

async function existeNombre(idEmprendimiento: string, nombre: string, excludeId?: string) {
  const found = await prisma.residencia.findFirst({
    where: {
      idEmprendimiento,
      nombre: { equals: nombre, mode: "insensitive" },
      ...(excludeId ? { idResidencia: { not: excludeId } } : {}),
    },
    select: { idResidencia: true },
  });
  return found !== null;
}

export async function getResidencias(idEmprendimiento: string) {
  return prisma.residencia.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearResidencia(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };
  if (await existeNombre(idEmprendimiento, nombre)) {
    return { error: `Ya existe un lugar de venta llamado "${nombre}"` };
  }

  await prisma.residencia.create({ data: { nombre, idEmprendimiento } });
  revalidatePath(PATH);
  return {ok: true};
}

export async function actualizarResidencia(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };

  const actual = await prisma.residencia.findUnique({
    where: { idResidencia: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "El lugar de venta no existe" };
  if (await existeNombre(actual.idEmprendimiento, nombre, id)) {
    return { error: `Ya existe otro lugar de venta llamado "${nombre}"` };
  }

  await prisma.residencia.update({ where: { idResidencia: id }, data: { nombre } });
  revalidatePath(PATH);
  return {ok: true};
}

export async function cambiarEstadoResidencia(id: string, estado: boolean) {
  await prisma.residencia.update({ where: { idResidencia: id }, data: { estado } });
  revalidatePath(PATH);
  return {ok: true};
}

export async function eliminarResidencia(id: string) {
  await prisma.residencia.delete({ where: { idResidencia: id } });
  revalidatePath(PATH);
  return {ok: true};
}
