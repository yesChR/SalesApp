"use server";

import {revalidatePath} from "next/cache";

import {prisma} from "@/lib/prisma";

import {eliminarImagen, guardarImagen} from "./archivos";
import {leerCampo, type CatalogoFormState} from "./helpers";

export async function getGastos(idEmprendimiento: string) {
  return prisma.gasto.findMany({
    where: {idEmprendimiento},
    include: {archivo: true, evento: true},
    orderBy: [{fecha: "desc"}, {creadoEn: "desc"}],
  });
}

export async function crearGasto(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const monto = Number(leerCampo(formData, "monto").replace(/,/g, ""));
  const categoria = leerCampo(formData, "categoria");
  const descripcion = leerCampo(formData, "descripcion") || null;
  const idEvento = leerCampo(formData, "evento") || null;
  const fechaStr = leerCampo(formData, "fecha");

  if (!categoria) return {error: "La categoría es obligatoria"};
  if (!monto || monto <= 0) return {error: "Ingresá un monto mayor a 0"};

  const factura = formData.get("factura");
  let idArchivo: string | null = null;
  if (factura instanceof File && factura.size > 0) {
    const res = await guardarImagen(factura);
    if ("error" in res) return {error: res.error};
    idArchivo = res.idArchivo;
  }

  const fecha = fechaStr ? new Date(`${fechaStr}T12:00:00`) : new Date();
  await prisma.gasto.create({
    data: {monto, categoria, descripcion, fecha, idArchivo, idEvento, idEmprendimiento},
  });
  revalidatePath("/gastos");
  revalidatePath("/");
  return {ok: true};
}

export async function adjuntarFacturaGasto(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const factura = formData.get("factura");
  if (!(factura instanceof File) || factura.size === 0) {
    return {error: "Elegí un archivo primero"};
  }
  const res = await guardarImagen(factura);
  if ("error" in res) return {error: res.error};

  const actual = await prisma.gasto.findUnique({
    where: {idGasto: id},
    select: {idArchivo: true},
  });
  await prisma.gasto.update({
    where: {idGasto: id},
    data: {idArchivo: res.idArchivo},
  });
  await eliminarImagen(actual?.idArchivo);
  revalidatePath("/gastos");
  return {ok: true};
}

export async function quitarFacturaGasto(id: string) {
  const gasto = await prisma.gasto.update({
    where: {idGasto: id},
    data: {idArchivo: null},
  });
  await eliminarImagen(gasto.idArchivo);
  revalidatePath("/gastos");
  return {ok: true};
}

export async function eliminarGasto(id: string) {
  const gasto = await prisma.gasto.delete({where: {idGasto: id}});
  await eliminarImagen(gasto.idArchivo);
  revalidatePath("/gastos");
  revalidatePath("/");
  return {ok: true};
}
