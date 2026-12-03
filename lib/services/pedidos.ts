"use server";

import {revalidatePath} from "next/cache";

import {prisma} from "@/lib/prisma";

import {eliminarImagen, guardarImagen} from "./archivos";
import {leerCampo, type CatalogoFormState} from "./helpers";

export async function getPedidos(idEmprendimiento: string) {
  return prisma.pedido.findMany({
    where: {idEmprendimiento},
    include: {
      cliente: {include: {residencia: true}},
      evento: true,
      detalles: {include: {eventoProducto: {include: {producto: true}}}},
      estadoPedido: true,
      metodoPago: true,
      tipoVenta: true,
      archivo: true,
      abonos: {orderBy: {fecha: "desc"}},
    },
    orderBy: [{evento: {nombre: "asc"}}, {cliente: {nombre: "asc"}}],
  });
}

type DetalleInput = {idProducto: string; cantidad: number};

function leerDatosPedido(formData: FormData) {
  const idEvento = leerCampo(formData, "idEvento");
  const idCliente = leerCampo(formData, "idCliente");

  if (!idEvento) return {error: "Seleccioná una sesión de venta"} as const;
  if (!idCliente) return {error: "Seleccioná un cliente"} as const;

  // Filas dinámicas: getAll conserva el orden del documento por nombre
  const productos = formData.getAll("detalleProducto").map(String).filter(Boolean);
  const cantidades = formData.getAll("detalleCantidad").map(String);

  const porProducto = new Map<string, number>();
  productos.forEach((idProducto, i) => {
    const c = Math.floor(Number(cantidades[i] || "1"));
    porProducto.set(idProducto, (porProducto.get(idProducto) ?? 0) + (c > 0 ? c : 1));
  });
  const detalles: DetalleInput[] = [...porProducto.entries()].map(
    ([idProducto, cantidad]) => ({idProducto, cantidad}),
  );

  if (detalles.length === 0) return {error: "Agregá al menos un producto"} as const;

  return {
    idEvento,
    idCliente,
    detalles,
    idMetodoPago: leerCampo(formData, "idMetodoPago") || null,
    idTipoVenta: leerCampo(formData, "idTipoVenta") || null,
    lugarEntrega: leerCampo(formData, "lugarEntrega") || null,
  };
}

async function esTipoDomicilio(idTipoVenta: string | null) {
  if (!idTipoVenta) return false;
  const tipo = await prisma.tipoVenta.findUnique({
    where: {idTipoVenta},
    select: {requiereDireccion: true},
  });
  return tipo?.requiereDireccion ?? false;
}

async function validarStock(
  idEvento: string,
  detalles: DetalleInput[],
  excludePedidoId?: string,
): Promise<string | null> {
  for (const d of detalles) {
    const ep = await prisma.eventoProducto.findUnique({
      where: {idEvento_idProducto: {idEvento, idProducto: d.idProducto}},
      include: {producto: {select: {nombre: true}}},
    });
    if (!ep) return "Ese producto no está asignado a la sesión de venta";

    const vendidos = await prisma.pedidoDetalle.aggregate({
      _sum: {cantidad: true},
      where: {
        idEvento,
        idProducto: d.idProducto,
        ...(excludePedidoId ? {idPedido: {not: excludePedidoId}} : {}),
      },
    });
    const disponible = ep.cantidadTotal - (vendidos._sum.cantidad ?? 0);
    if (d.cantidad > disponible) {
      return `Solo quedan ${disponible} unidades de "${ep.producto.nombre}" en esa sesión de venta`;
    }
  }
  return null;
}

async function totalDeDetalles(idEvento: string, detalles: DetalleInput[]) {
  const eps = await prisma.eventoProducto.findMany({
    where: {idEvento, idProducto: {in: detalles.map((d) => d.idProducto)}},
    select: {idProducto: true, producto: {select: {precio: true}}},
  });
  return detalles.reduce(
    (acc, d) =>
      acc +
      Number(eps.find((e) => e.idProducto === d.idProducto)?.producto.precio ?? 0) *
        d.cantidad,
    0,
  );
}

export async function crearPedido(
  idEmprendimiento: string,
  _prev: CatalogoFormState,
  formData: FormData,
): Promise<CatalogoFormState> {
  const datos = leerDatosPedido(formData);
  if ("error" in datos) return {error: datos.error};

  const errorStock = await validarStock(datos.idEvento, datos.detalles);
  if (errorStock) return {error: errorStock};

  if ((await esTipoDomicilio(datos.idTipoVenta)) && !datos.lugarEntrega) {
    return {error: "Indicá el lugar de entrega para pedidos a domicilio"};
  }

  const montoAbono = Number(leerCampo(formData, "montoAbono").replace(",", "."));

  const total = await totalDeDetalles(datos.idEvento, datos.detalles);
  const recibidoInput = Number(leerCampo(formData, "recibidoAbono").replace(",", "."));

  let abono = 0;
  let recibidoAbono = 0;
  if (Number.isFinite(montoAbono) && montoAbono > 0) {
    if (montoAbono > total) {
      return {error: `El abono no puede superar el total (₡${total.toLocaleString("es-CR")})`};
    }
    abono = montoAbono;
    recibidoAbono = Number.isFinite(recibidoInput) && recibidoInput > 0 ? recibidoInput : abono;
    if (recibidoAbono < abono) {
      return {error: "El monto entregado es menor al abono"};
    }
  } else if (Number.isFinite(recibidoInput) && recibidoInput > 0) {
    abono = Math.min(recibidoInput, total);
    recibidoAbono = recibidoInput;
  }

  const pedido = await prisma.pedido.create({
    data: {
      idEvento: datos.idEvento,
      idCliente: datos.idCliente,
      idMetodoPago: datos.idMetodoPago,
      idTipoVenta: datos.idTipoVenta,
      lugarEntrega: datos.lugarEntrega,
      idEmprendimiento,
      detalles: {
        create: datos.detalles.map((d) => ({
          idEvento: datos.idEvento,
          idProducto: d.idProducto,
          cantidad: d.cantidad,
        })),
      },
    },
  });
  if (abono > 0) {
    await prisma.abono.create({
      data: {monto: abono, recibido: recibidoAbono, idPedido: pedido.idPedido},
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
    select: {idPedido: true},
  });
  if (!actual) return {error: "El pedido no existe"};

  const errorStock = await validarStock(datos.idEvento, datos.detalles, id);
  if (errorStock) return {error: errorStock};

  if ((await esTipoDomicilio(datos.idTipoVenta)) && !datos.lugarEntrega) {
    return {error: "Indicá el lugar de entrega para pedidos a domicilio"};
  }

  await prisma.$transaction([
    prisma.pedidoDetalle.deleteMany({where: {idPedido: id}}),
    prisma.pedido.update({
      where: {idPedido: id},
      data: {
        idEvento: datos.idEvento,
        idCliente: datos.idCliente,
        idMetodoPago: datos.idMetodoPago,
        idTipoVenta: datos.idTipoVenta,
        lugarEntrega: datos.lugarEntrega,
        detalles: {
          create: datos.detalles.map((d) => ({
            idEvento: datos.idEvento,
            idProducto: d.idProducto,
            cantidad: d.cantidad,
          })),
        },
      },
    }),
  ]);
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
    select: {
      detalles: {
        select: {
          cantidad: true,
          eventoProducto: {select: {producto: {select: {precio: true}}}},
        },
      },
      abonos: {select: {monto: true}},
    },
  });
  if (!pedido) return {error: "El pedido no existe"};

  const total = pedido.detalles.reduce(
    (acc, d) => acc + Number(d.eventoProducto.producto.precio) * d.cantidad,
    0,
  );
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
