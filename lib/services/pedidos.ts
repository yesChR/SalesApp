"use server";

import {revalidatePath} from "next/cache";

import {prisma} from "@/lib/prisma";

import {eliminarImagen, guardarImagen} from "./archivos";
import {leerCampo, type CatalogoFormState} from "./helpers";

export async function getPedidos(idEmprendimiento: string) {
  return prisma.pedido.findMany({
    where: {idEmprendimiento},
    include: {
      cliente: true,
      eventoProducto: {include: {evento: true, producto: true}},
      estadoPedido: true,
      metodoPago: true,
      tipoVenta: true,
      archivo: true,
      abonos: {orderBy: {fecha: "desc"}},
    },
    orderBy: [{eventoProducto: {evento: {nombre: "asc"}}}, {cliente: {nombre: "asc"}}],
  });
}

function leerDatosPedido(formData: FormData) {
  const idEvento = leerCampo(formData, "idEvento");
  const idCliente = leerCampo(formData, "idCliente");
  const idProducto = leerCampo(formData, "idProducto");
  const cantidad = Math.floor(Number(leerCampo(formData, "cantidad") || "1"));

  if (!idEvento) return {error: "Seleccioná un evento"};
  if (!idCliente) return {error: "Seleccioná un cliente"};
  if (!idProducto) return {error: "Seleccioná un producto"};
  if (!Number.isFinite(cantidad) || cantidad < 1) {
    return {error: "La cantidad debe ser al menos 1"};
  }

  return {
    idEvento,
    idCliente,
    idProducto,
    cantidad,
    idEstadoPedido: leerCampo(formData, "idEstadoPedido") || null,
    idMetodoPago: leerCampo(formData, "idMetodoPago") || null,
    idTipoVenta: leerCampo(formData, "idTipoVenta") || null,
  };
}

async function validarStock(
  idEvento: string,
  idProducto: string,
  cantidad: number,
  excludePedidoId?: string,
): Promise<string | null> {
  const ep = await prisma.eventoProducto.findUnique({
    where: {idEvento_idProducto: {idEvento, idProducto}},
    include: {producto: {select: {nombre: true}}},
  });
  if (!ep) return "Ese producto no está asignado al evento";

  const vendidos = await prisma.pedido.aggregate({
    _sum: {cantidad: true},
    where: {
      idEvento,
      idProducto,
      ...(excludePedidoId ? {idPedido: {not: excludePedidoId}} : {}),
    },
  });
  const disponible = ep.cantidadTotal - (vendidos._sum.cantidad ?? 0);
  if (cantidad > disponible) {
    return `Solo quedan ${disponible} unidades de "${ep.producto.nombre}" en ese evento`;
  }
  return null;
}

export async function crearPedido(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const datos = leerDatosPedido(formData);
  if ("error" in datos) return {error: datos.error};

  const errorStock = await validarStock(datos.idEvento, datos.idProducto, datos.cantidad);
  if (errorStock) return {error: errorStock};

  const montoAbono = Number(leerCampo(formData, "montoAbono").replace(",", "."));
  const esAbono =
    datos.idEstadoPedido != null &&
    (await prisma.estadoPedido.findUnique({
      where: {idEstadoPedido: datos.idEstadoPedido},
      select: {nombre: true},
    }))?.nombre
      .toLowerCase()
      .includes("abono");

  let abono = 0;
  if (esAbono && Number.isFinite(montoAbono) && montoAbono > 0) {
    const ep = await prisma.eventoProducto.findUnique({
      where: {idEvento_idProducto: {idEvento: datos.idEvento, idProducto: datos.idProducto}},
      select: {producto: {select: {precio: true}}},
    });
    const total = Number(ep?.producto.precio ?? 0) * datos.cantidad;
    if (montoAbono > total) {
      return {error: `El abono no puede superar el total (₡${total.toLocaleString("es-CR")})`};
    }
    abono = montoAbono;
  }

  const pedido = await prisma.pedido.create({
    data: {...datos, idEmprendimiento},
  });
  if (abono > 0) {
    await prisma.abono.create({
      data: {monto: abono, recibido: abono, idPedido: pedido.idPedido},
    });
  }
  revalidatePath("/pedidos");
  return {ok: true};
}

export async function actualizarPedido(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const datos = leerDatosPedido(formData);
  if ("error" in datos) return {error: datos.error};

  const actual = await prisma.pedido.findUnique({
    where: {idPedido: id},
    select: {idArchivo: true},
  });
  if (!actual) return {error: "El pedido no existe"};

  const errorStock = await validarStock(
    datos.idEvento,
    datos.idProducto,
    datos.cantidad,
    id,
  );
  if (errorStock) return {error: errorStock};

  await prisma.pedido.update({
    where: {idPedido: id},
    data: datos,
  });
  revalidatePath("/pedidos");
  return {ok: true};
}

export async function guardarComprobante(
  id: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const imagen = formData.get("imagen");
  if (!(imagen instanceof File) || imagen.size === 0) {
    return {error: "Seleccioná una imagen"};
  }

  const actual = await prisma.pedido.findUnique({
    where: {idPedido: id},
    select: {idArchivo: true},
  });
  if (!actual) return {error: "El pedido no existe"};

  const res = await guardarImagen(imagen);
  if ("error" in res) return {error: res.error};

  await prisma.pedido.update({
    where: {idPedido: id},
    data: {idArchivo: res.idArchivo},
  });
  await eliminarImagen(actual.idArchivo);
  revalidatePath("/pedidos");
  return {ok: true};
}

export async function registrarAbono(
  idPedido: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const monto = Number(leerCampo(formData, "monto").replace(",", "."));
  const recibido = Number(leerCampo(formData, "recibido").replace(",", "."));
  if (!Number.isFinite(monto) || monto <= 0) {
    return {error: "El monto debe ser mayor a 0"};
  }
  if (!Number.isFinite(recibido) || recibido <= 0) {
    return {error: "Indicá con cuánto te pagaron"};
  }
  if (recibido < monto) {
    return {error: "El monto entregado es menor al abono"};
  }

  const pedido = await prisma.pedido.findUnique({
    where: {idPedido},
    select: {cantidad: true, eventoProducto: {select: {producto: {select: {precio: true}}}}, abonos: {select: {monto: true}}},
  });
  if (!pedido) return {error: "El pedido no existe"};

  const total = Number(pedido.eventoProducto.producto.precio) * pedido.cantidad;
  const pagado = pedido.abonos.reduce((acc, a) => acc + Number(a.monto), 0);
  const saldo = total - pagado;
  if (monto > saldo) {
    return {error: `El abono supera el saldo pendiente (₡${saldo.toLocaleString("es-CR")})`};
  }

  await prisma.abono.create({data: {monto, recibido, idPedido}});
  revalidatePath("/pedidos");
  return {ok: true};
}

export async function eliminarAbono(idAbono: string) {
  await prisma.abono.delete({where: {idAbono}});
  revalidatePath("/pedidos");
  return {ok: true};
}

export async function marcarEntregado(id: string, entregado: boolean) {
  await prisma.pedido.update({where: {idPedido: id}, data: {entregado}});
  revalidatePath("/pedidos");
}

export async function eliminarPedido(id: string) {
  const pedido = await prisma.pedido.findUnique({
    where: {idPedido: id},
    select: {idArchivo: true},
  });
  await prisma.pedido.delete({where: {idPedido: id}});
  await eliminarImagen(pedido?.idArchivo);
  revalidatePath("/pedidos");
  return {ok: true};
}
