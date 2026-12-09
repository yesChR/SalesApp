"use server";

import {revalidatePath} from "next/cache";

import {prisma} from "@/lib/prisma";

import {leerCampo, type CatalogoFormState} from "./helpers";

export async function getInsumos(idEmprendimiento: string) {
  return prisma.insumo.findMany({
    where: {idEmprendimiento},
    orderBy: {nombre: "asc"},
  });
}

function leerInsumo(formData: FormData) {
  const nombre = leerCampo(formData, "nombre");
  const unidad = leerCampo(formData, "unidad");
  const costo = Number(leerCampo(formData, "costoUnitario").replace(/,/g, ""));
  return {nombre, unidad, costo};
}

export async function crearInsumo(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const {nombre, unidad, costo} = leerInsumo(formData);
  if (!nombre) return {error: "El nombre es obligatorio"};
  if (!unidad) return {error: "La unidad es obligatoria (kg, g, ud, ml…)"};
  if (!costo || costo <= 0) return {error: "El costo unitario debe ser mayor a 0"};

  const existe = await prisma.insumo.findFirst({
    where: {idEmprendimiento, nombre: {equals: nombre, mode: "insensitive"}},
    select: {idInsumo: true},
  });
  if (existe) return {error: `Ya existe un insumo llamado "${nombre}"`};

  await prisma.insumo.create({
    data: {nombre, unidad, costoUnitario: costo, idEmprendimiento},
  });
  revalidatePath("/insumos");
  return {ok: true};
}

export async function actualizarInsumo(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const {nombre, unidad, costo} = leerInsumo(formData);
  if (!nombre) return {error: "El nombre es obligatorio"};
  if (!unidad) return {error: "La unidad es obligatoria (kg, g, ud, ml…)"};
  if (!costo || costo <= 0) return {error: "El costo unitario debe ser mayor a 0"};

  const actual = await prisma.insumo.findUnique({
    where: {idInsumo: id},
    select: {idEmprendimiento: true},
  });
  if (!actual) return {error: "El insumo no existe"};

  const existe = await prisma.insumo.findFirst({
    where: {
      idEmprendimiento: actual.idEmprendimiento,
      nombre: {equals: nombre, mode: "insensitive"},
      idInsumo: {not: id},
    },
    select: {idInsumo: true},
  });
  if (existe) return {error: `Ya existe otro insumo llamado "${nombre}"`};

  await prisma.insumo.update({
    where: {idInsumo: id},
    data: {nombre, unidad, costoUnitario: costo},
  });
  revalidatePath("/insumos");
  revalidatePath("/productos");
  return {ok: true};
}

export async function cambiarEstadoInsumo(id: string, estado: boolean) {
  await prisma.insumo.update({where: {idInsumo: id}, data: {estado}});
  revalidatePath("/insumos");
  return {ok: true};
}

export async function eliminarInsumo(id: string) {
  await prisma.insumo.delete({where: {idInsumo: id}});
  revalidatePath("/insumos");
  revalidatePath("/productos");
  return {ok: true};
}

// ---- Receta (producto ↔ insumos) ----

export async function agregarInsumoAProducto(
  idProducto: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const idInsumo = leerCampo(formData, "idInsumo");
  const cantidad = Number(leerCampo(formData, "cantidad").replace(/,/g, ""));
  if (!idInsumo) return {error: "Elegí un insumo"};
  if (!cantidad || cantidad <= 0) return {error: "La cantidad debe ser mayor a 0"};

  await prisma.productoInsumo.upsert({
    where: {idProducto_idInsumo: {idProducto, idInsumo}},
    create: {idProducto, idInsumo, cantidad},
    update: {cantidad},
  });
  revalidatePath("/productos");
  return {ok: true};
}

export async function quitarInsumoDeProducto(idProducto: string, idInsumo: string) {
  await prisma.productoInsumo.delete({
    where: {idProducto_idInsumo: {idProducto, idInsumo}},
  });
  revalidatePath("/productos");
  return {ok: true};
}
