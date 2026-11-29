"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerNombre, type CatalogoFormState } from "./helpers";

async function existeNombre(idEmprendimiento: string, nombre: string, excludeId?: string) {
  const found = await prisma.estadoEvento.findFirst({
    where: {
      idEmprendimiento,
      nombre: { equals: nombre, mode: "insensitive" },
      ...(excludeId ? { idEstadoEvento: { not: excludeId } } : {}),
    },
    select: { idEstadoEvento: true },
  });
  return found !== null;
}

export async function getEstadoEventos(idEmprendimiento: string) {
  return prisma.estadoEvento.findMany({
    where: { idEmprendimiento },
    orderBy: { nombre: "asc" },
  });
}

export async function crearEstadoEvento(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };
  if (await existeNombre(idEmprendimiento, nombre)) {
    return { error: `Ya existe un estado de evento llamado "${nombre}"` };
  }

  await prisma.estadoEvento.create({ data: { nombre, idEmprendimiento } });
  revalidatePath("/configuracion/estados-evento");
  return {ok: true};
}

export async function actualizarEstadoEvento(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerNombre(formData);
  if (!nombre) return { error: "El nombre es obligatorio" };

  const actual = await prisma.estadoEvento.findUnique({
    where: { idEstadoEvento: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "El estado de evento no existe" };
  if (await existeNombre(actual.idEmprendimiento, nombre, id)) {
    return { error: `Ya existe otro estado de evento llamado "${nombre}"` };
  }

  await prisma.estadoEvento.update({ where: { idEstadoEvento: id }, data: { nombre } });
  revalidatePath("/configuracion/estados-evento");
  return {ok: true};
}

export async function cambiarEstadoEstadoEvento(id: string, estado: boolean) {
  await prisma.estadoEvento.update({ where: { idEstadoEvento: id }, data: { estado } });
  revalidatePath("/configuracion/estados-evento");
}

export async function eliminarEstadoEvento(id: string) {
  await prisma.estadoEvento.delete({ where: { idEstadoEvento: id } });
  revalidatePath("/configuracion/estados-evento");
  return {ok: true};
}
