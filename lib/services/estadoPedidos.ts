"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerNombre, type CatalogoFormState } from "./helpers";

async function existeNombre(idEmprendimiento: string, nombre: string, excludeId?: string) {
  const found = await prisma.estadoPedido.findFirst({
    where: {
      idEmprendimiento,
      nombre: { equals: nombre, mode: "insensitive" },
      ...(excludeId ? { idEstadoPedido: { not: excludeId } } : {}),
    },
    select: { idEstadoPedido: true },
  });
  return found !== null;
}

export async function getEstadoPedidos(idEmprendimiento: string) {
  return prisma.estadoPedido.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearEstadoPedido(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };
  if (await existeNombre(idEmprendimiento, nombre)) {
    return { error: `Ya existe un estado de pedido llamado "${nombre}"` };
  }

  await prisma.estadoPedido.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/configuracion/estados-pedido");
  return {ok: true};
}

export async function actualizarEstadoPedido(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };

  const actual = await prisma.estadoPedido.findUnique({
    where: { idEstadoPedido: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "El estado de pedido no existe" };
  if (await existeNombre(actual.idEmprendimiento, nombre, id)) {
    return { error: `Ya existe otro estado de pedido llamado "${nombre}"` };
  }

  await prisma.estadoPedido.update({ where: { idEstadoPedido: id }, data: { nombre } });
  revalidatePath("/configuracion/estados-pedido");
  return {ok: true};
}

export async function cambiarEstadoEstadoPedido(id: string, estado: boolean) {
  await prisma.estadoPedido.update({ where: { idEstadoPedido: id }, data: { estado } });
  revalidatePath("/configuracion/estados-pedido");
}

export async function eliminarEstadoPedido(id: string) {
  await prisma.estadoPedido.delete({ where: { idEstadoPedido: id } });
  revalidatePath("/configuracion/estados-pedido");
  return {ok: true};
}
