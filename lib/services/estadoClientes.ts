"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerNombre, type CatalogoFormState } from "./helpers";

async function existeNombre(idEmprendimiento: string, nombre: string, excludeId?: string) {
  const found = await prisma.estadoCliente.findFirst({
    where: {
      idEmprendimiento,
      nombre: { equals: nombre, mode: "insensitive" },
      ...(excludeId ? { idEstadoCliente: { not: excludeId } } : {}),
    },
    select: { idEstadoCliente: true },
  });
  return found !== null;
}

export async function getEstadoClientes(idEmprendimiento: string) {
  return prisma.estadoCliente.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearEstadoCliente(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };
  if (await existeNombre(idEmprendimiento, nombre)) {
    return { error: `Ya existe un estado de cliente llamado "${nombre}"` };
  }

  await prisma.estadoCliente.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/configuracion/estados-cliente");
  return {ok: true};
}

export async function actualizarEstadoCliente(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };

  const actual = await prisma.estadoCliente.findUnique({
    where: { idEstadoCliente: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "El estado de cliente no existe" };
  if (await existeNombre(actual.idEmprendimiento, nombre, id)) {
    return { error: `Ya existe otro estado de cliente llamado "${nombre}"` };
  }

  await prisma.estadoCliente.update({ where: { idEstadoCliente: id }, data: { nombre } });
  revalidatePath("/configuracion/estados-cliente");
  return {ok: true};
}

export async function eliminarEstadoCliente(id: string) {
  await prisma.estadoCliente.delete({ where: { idEstadoCliente: id } });
  revalidatePath("/configuracion/estados-cliente");
  return {ok: true};
}
