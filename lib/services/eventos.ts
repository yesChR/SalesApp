"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerCampo, type CatalogoFormState } from "./helpers";

async function existeNombre(idEmprendimiento: string, nombre: string, excludeId?: string) {
  const found = await prisma.evento.findFirst({
    where: {
      idEmprendimiento,
      nombre: { equals: nombre, mode: "insensitive" },
      ...(excludeId ? { idEvento: { not: excludeId } } : {}),
    },
    select: { idEvento: true },
  });
  return found !== null;
}

function leerFecha(formData: FormData, campo: string): Date | null {
  const raw = leerCampo(formData, campo);
  if (!raw) return null;
  const [y, m, d] = raw.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function leerInversion(formData: FormData): string | null {
  const raw = leerCampo(formData, "inversion").replace(",", ".");
  if (!raw) return null;
  const valor = Number(raw);
  return Number.isFinite(valor) && valor >= 0 ? raw : null;
}

function leerProductos(formData: FormData): {idProducto: string; cantidadTotal: number}[] {
  try {
    const raw = JSON.parse(leerCampo(formData, "productos") || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((p) => typeof p?.idProducto === "string")
      .map((p) => ({idProducto: p.idProducto, cantidadTotal: Math.max(0, Math.floor(Number(p.cantidadTotal) || 0))}));
  } catch {
    return [];
  }
}

function leerEventoData(formData: FormData) {
  return {
    nombre: leerCampo(formData, "nombre"),
    fechaInicio: leerFecha(formData, "fechaInicio"),
    fechaFin: leerFecha(formData, "fechaFin"),
    inversion: leerInversion(formData),
    idEstadoEvento: leerCampo(formData, "idEstadoEvento") || null,
  };
}

export async function getEventos(idEmprendimiento: string) {
  return prisma.evento.findMany({
    where: { idEmprendimiento },
    include: { estadoEvento: true, eventoProductos: { include: { producto: true } } },
    orderBy: { fechaInicio: { sort: "desc", nulls: "last" } },
  });
}

export async function crearEvento(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const data = leerEventoData(formData);
  if (!data.nombre) return { error: "El nombre es obligatorio" };
  if (await existeNombre(idEmprendimiento, data.nombre)) {
    return { error: `Ya existe un evento llamado "${data.nombre}"` };
  }

  const productos = leerProductos(formData);
  await prisma.$transaction(async (tx) => {
    const evento = await tx.evento.create({ data: { ...data, idEmprendimiento } });
    if (productos.length) {
      await tx.eventoProducto.createMany({
        data: productos.map((p) => ({
          idEvento: evento.idEvento,
          idProducto: p.idProducto,
          cantidadTotal: p.cantidadTotal,
          idEmprendimiento,
        })),
      });
    }
  });
  revalidatePath("/eventos");
  return {ok: true};
}

export async function actualizarEvento(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const data = leerEventoData(formData);
  if (!data.nombre) return { error: "El nombre es obligatorio" };

  const actual = await prisma.evento.findUnique({
    where: { idEvento: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "El evento no existe" };
  if (await existeNombre(actual.idEmprendimiento, data.nombre, id)) {
    return { error: `Ya existe otro evento llamado "${data.nombre}"` };
  }

  await prisma.evento.update({ where: { idEvento: id }, data });
  revalidatePath("/eventos");
  return {ok: true};
}

export async function guardarProductosEvento(
  idEvento: string,
  items: {idProducto: string; cantidadTotal: number}[],
) {
  const evento = await prisma.evento.findUnique({
    where: { idEvento },
    select: { idEmprendimiento: true },
  });
  if (!evento) return;

  await prisma.$transaction([
    prisma.eventoProducto.deleteMany({ where: { idEvento } }),
    prisma.eventoProducto.createMany({
      data: items.map((i) => ({
        idEvento,
        idProducto: i.idProducto,
        cantidadTotal: Math.max(0, Math.floor(i.cantidadTotal)),
        idEmprendimiento: evento.idEmprendimiento,
      })),
    }),
  ]);
  revalidatePath("/eventos");
  return {ok: true};
}

export async function eliminarEvento(id: string) {
  await prisma.evento.delete({ where: { idEvento: id } });
  revalidatePath("/eventos");
  return {ok: true};
}
