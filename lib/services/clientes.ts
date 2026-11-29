"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerCampo, type CatalogoFormState } from "./helpers";

async function existeCliente(
  idEmprendimiento: string,
  nombre: string,
  apellido: string | null,
  excludeId?: string,
) {
  const found = await prisma.cliente.findFirst({
    where: {
      idEmprendimiento,
      nombre: { equals: nombre, mode: "insensitive" },
      apellido: apellido ? { equals: apellido, mode: "insensitive" } : null,
      ...(excludeId ? { idCliente: { not: excludeId } } : {}),
    },
    select: { idCliente: true },
  });
  return found !== null;
}

export async function getClientes(idEmprendimiento: string) {
  return prisma.cliente.findMany({
    where: { idEmprendimiento },
    include: { residencia: true },
    orderBy: { nombre: "asc" },
  });
}

export async function crearCliente(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerCampo(formData, "nombre");
  const apellido = leerCampo(formData, "apellido") || null;
  const celular = leerCampo(formData, "celular") || null;
  const sinpe = leerCampo(formData, "sinpe") || null;
  const idResidencia = leerCampo(formData, "idResidencia") || null;

  if (!nombre) return { error: "El nombre es obligatorio" };
  const nombreCompleto = `${nombre} ${apellido ?? ""}`.trim();
  if (await existeCliente(idEmprendimiento, nombre, apellido)) {
    return { error: `Ya existe un cliente llamado "${nombreCompleto}"` };
  }

  await prisma.cliente.create({
    data: { nombre, apellido, celular, sinpe, idResidencia, idEmprendimiento },
  });
  revalidatePath("/clientes");
  return {ok: true};
}

export async function actualizarCliente(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const nombre = leerCampo(formData, "nombre");
  const apellido = leerCampo(formData, "apellido") || null;
  const celular = leerCampo(formData, "celular") || null;
  const sinpe = leerCampo(formData, "sinpe") || null;
  const idResidencia = leerCampo(formData, "idResidencia") || null;

  if (!nombre) return { error: "El nombre es obligatorio" };

  const actual = await prisma.cliente.findUnique({
    where: { idCliente: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "El cliente no existe" };
  const nombreCompleto = `${nombre} ${apellido ?? ""}`.trim();
  if (await existeCliente(actual.idEmprendimiento, nombre, apellido, id)) {
    return { error: `Ya existe otro cliente llamado "${nombreCompleto}"` };
  }

  await prisma.cliente.update({
    where: { idCliente: id },
    data: { nombre, apellido, celular, sinpe, idResidencia },
  });
  revalidatePath("/clientes");
  return {ok: true};
}

export async function cambiarEstadoCliente(id: string, estado: boolean) {
  await prisma.cliente.update({ where: { idCliente: id }, data: { estado } });
  revalidatePath("/clientes");
}

export async function eliminarCliente(id: string) {
  await prisma.cliente.delete({ where: { idCliente: id } });
  revalidatePath("/clientes");
  return {ok: true};
}
