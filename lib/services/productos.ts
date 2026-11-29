"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerCampo, type CatalogoFormState } from "./helpers";

async function existeNombre(idEmprendimiento: string, nombre: string, excludeId?: string) {
  const found = await prisma.producto.findFirst({
    where: {
      idEmprendimiento,
      nombre: { equals: nombre, mode: "insensitive" },
      ...(excludeId ? { idProducto: { not: excludeId } } : {}),
    },
    select: { idProducto: true },
  });
  return found !== null;
}

function leerPrecio(formData: FormData): string | null {
  const raw = leerCampo(formData, "precio").replace(",", ".");
  const valor = Number(raw);
  return raw !== "" && Number.isFinite(valor) && valor >= 0 ? raw : null;
}

export async function getProductos(idEmprendimiento: string) {
  return prisma.producto.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearProducto(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerCampo(formData, "nombre");
  const precio = leerPrecio(formData);

  if (!nombre) return { error: "El nombre es obligatorio" };
  if (!precio) return { error: "El precio debe ser un número mayor o igual a 0" };
  if (await existeNombre(idEmprendimiento, nombre)) {
    return { error: `Ya existe un producto llamado "${nombre}"` };
  }

  await prisma.producto.create({ data: { nombre, precio, idEmprendimiento } });
  revalidatePath("/productos");
  return {ok: true};
}

export async function actualizarProducto(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerCampo(formData, "nombre");
  const precio = leerPrecio(formData);

  if (!nombre) return { error: "El nombre es obligatorio" };
  if (!precio) return { error: "El precio debe ser un número mayor o igual a 0" };

  const actual = await prisma.producto.findUnique({
    where: { idProducto: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "El producto no existe" };
  if (await existeNombre(actual.idEmprendimiento, nombre, id)) {
    return { error: `Ya existe otro producto llamado "${nombre}"` };
  }

  await prisma.producto.update({ where: { idProducto: id }, data: { nombre, precio } });
  revalidatePath("/productos");
  return {ok: true};
}

export async function cambiarEstadoProducto(id: string, estado: boolean) {
  await prisma.producto.update({ where: { idProducto: id }, data: { estado } });
  revalidatePath("/productos");
}

export async function eliminarProducto(id: string) {
  await prisma.producto.delete({ where: { idProducto: id } });
  revalidatePath("/productos");
  return {ok: true};
}
