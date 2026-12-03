"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerNombre, type CatalogoFormState } from "./helpers";

async function existeNombre(idEmprendimiento: string, nombre: string, excludeId?: string) {
  const found = await prisma.tipoVenta.findFirst({
    where: {
      idEmprendimiento,
      nombre: { equals: nombre, mode: "insensitive" },
      ...(excludeId ? { idTipoVenta: { not: excludeId } } : {}),
    },
    select: { idTipoVenta: true },
  });
  return found !== null;
}

export async function getTipoVentas(idEmprendimiento: string) {
  return prisma.tipoVenta.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearTipoVenta(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };
  if (await existeNombre(idEmprendimiento, nombre)) {
    return { error: `Ya existe un tipo de venta llamado "${nombre}"` };
  }

  await prisma.tipoVenta.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/configuracion/tipos-venta");
  return {ok: true};
}

export async function actualizarTipoVenta(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };

  const actual = await prisma.tipoVenta.findUnique({
    where: { idTipoVenta: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "El tipo de venta no existe" };
  if (await existeNombre(actual.idEmprendimiento, nombre, id)) {
    return { error: `Ya existe otro tipo de venta llamado "${nombre}"` };
  }

  await prisma.tipoVenta.update({ where: { idTipoVenta: id }, data: { nombre } });
  revalidatePath("/configuracion/tipos-venta");
  return {ok: true};
}

export async function cambiarRequiereDireccion(id: string, requiereDireccion: boolean) {
  await prisma.tipoVenta.update({ where: { idTipoVenta: id }, data: { requiereDireccion } });
  revalidatePath("/configuracion/tipos-venta");
}

export async function cambiarEstadoTipoVenta(id: string, estado: boolean) {
  await prisma.tipoVenta.update({ where: { idTipoVenta: id }, data: { estado } });
  revalidatePath("/configuracion/tipos-venta");
}

export async function eliminarTipoVenta(id: string) {
  await prisma.tipoVenta.delete({ where: { idTipoVenta: id } });
  revalidatePath("/configuracion/tipos-venta");
  return {ok: true};
}
