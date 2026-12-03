"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { leerCampo, type CatalogoFormState } from "./helpers";

async function existeNombre(idEmprendimiento: string, nombre: string, excludeId?: string) {
  const found = await prisma.sesionVenta.findFirst({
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

const fmtFecha = (d: Date) =>
  `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;

function nombreAutomatico(fechaInicio: Date | null, fechaFin: Date | null): string {
  const ini = fechaInicio ?? fechaFin;
  if (ini && fechaInicio && fechaFin && ini.getTime() !== fechaFin.getTime()) {
    return `Sesión del ${fmtFecha(fechaInicio)} al ${fmtFecha(fechaFin)}`;
  }
  return `Sesión del ${fmtFecha(ini ?? new Date())}`;
}

async function nombreUnico(idEmprendimiento: string, fechaInicio: Date | null, fechaFin: Date | null) {
  const base = nombreAutomatico(fechaInicio, fechaFin);
  let nombre = base;
  for (let i = 2; await existeNombre(idEmprendimiento, nombre); i++) {
    nombre = `${base} (${i})`;
  }
  return nombre;
}

function leerEventoData(formData: FormData) {
  return {
    fechaInicio: leerFecha(formData, "fechaInicio"),
    fechaFin: leerFecha(formData, "fechaFin"),
    inversion: leerInversion(formData),
  };
}

export async function getEventos(idEmprendimiento: string) {
  return prisma.sesionVenta.findMany({
    where: { idEmprendimiento },
    include: {
      eventoProductos: {include: {producto: {include: {archivo: true}}}},
      _count: {select: {pedidos: true}},
      pedidos: {
        select: {
          detalles: {
            select: {
              cantidad: true,
              eventoProducto: {select: {producto: {select: {precio: true}}}},
            },
          },
        },
      },
    },
    orderBy: { fechaInicio: { sort: "desc", nulls: "last" } },
  });
}

export async function crearEvento(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const data = leerEventoData(formData);
  const nombre = await nombreUnico(idEmprendimiento, data.fechaInicio, data.fechaFin);

  const productos = leerProductos(formData);
  await prisma.$transaction(async (tx) => {
    const evento = await tx.sesionVenta.create({ data: { ...data, nombre, idEmprendimiento } });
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

  const actual = await prisma.sesionVenta.findUnique({
    where: { idEvento: id },
    select: { idEmprendimiento: true },
  });
  if (!actual) return { error: "La sesión de venta no existe" };

  await prisma.sesionVenta.update({ where: { idEvento: id }, data });
  revalidatePath("/eventos");
  return {ok: true};
}

export async function guardarProductosEvento(
  idEvento: string,
  items: {idProducto: string; cantidadTotal: number}[],
) {
  const evento = await prisma.sesionVenta.findUnique({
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

export async function toggleCancelarEvento(id: string) {
  const evento = await prisma.sesionVenta.findUnique({
    where: { idEvento: id },
    select: { cancelada: true },
  });
  if (!evento) return;
  await prisma.sesionVenta.update({
    where: { idEvento: id },
    data: { cancelada: !evento.cancelada },
  });
  revalidatePath("/eventos");
  return {ok: true};
}

export async function eliminarEvento(id: string) {
  const evento = await prisma.sesionVenta.findUnique({
    where: { idEvento: id },
    select: { _count: {select: {pedidos: true}} },
  });
  if (!evento) return {error: "La sesión de venta no existe"};
  if (evento._count.pedidos > 0) {
    return {error: "Tiene pedidos registrados. Usá «Cancelar sesión» en vez de eliminarla."};
  }
  await prisma.sesionVenta.delete({ where: { idEvento: id } });
  revalidatePath("/eventos");
  return {ok: true};
}
