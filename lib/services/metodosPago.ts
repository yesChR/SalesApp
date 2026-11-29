"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerNombre, type CatalogoFormState } from "./helpers";

async function existeNombre(idEmprendimiento: string, nombre: string, excludeId?: string) {
  const found = await prisma.metodoPago.findFirst({
    where: {
      idEmprendimiento,
      nombre: { equals: nombre, mode: "insensitive" },
      ...(excludeId ? { idMetodoPago: { not: excludeId } } : {}),
    },
    select: { idMetodoPago: true },
  });
  return found !== null;
}

export async function getMetodosPago(idEmprendimiento: string) {
  return prisma.metodoPago.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearMetodoPago(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };
  if (await existeNombre(idEmprendimiento, nombre)) {
    return { error: `Ya existe un método de pago llamado "${nombre}"` };
  }

  await prisma.metodoPago.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/configuracion/metodos-pago");
  return {ok: true};
}

export async function actualizarMetodoPago(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };

  const actual = await prisma.metodoPago.findUnique({
    where: { idMetodoPago: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "El método de pago no existe" };
  if (await existeNombre(actual.idEmprendimiento, nombre, id)) {
    return { error: `Ya existe otro método de pago llamado "${nombre}"` };
  }

  await prisma.metodoPago.update({ where: { idMetodoPago: id }, data: { nombre } });
  revalidatePath("/configuracion/metodos-pago");
  return {ok: true};
}

export async function cambiarEstadoMetodoPago(id: string, estado: boolean) {
  await prisma.metodoPago.update({ where: { idMetodoPago: id }, data: { estado } });
  revalidatePath("/configuracion/metodos-pago");
}

export async function eliminarMetodoPago(id: string) {
  await prisma.metodoPago.delete({ where: { idMetodoPago: id } });
  revalidatePath("/configuracion/metodos-pago");
  return {ok: true};
}
