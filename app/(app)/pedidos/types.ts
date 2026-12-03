import type {
  ArchivoModel,
  ClienteModel,
  EstadoPedidoModel,
  SesionVentaModel,
  MetodoPagoModel,
  PedidoModel,
  ProductoModel,
  ResidenciaModel,
  TipoVentaModel,
} from "@/lib/generated/prisma/models";

export type ProductoDeEvento = {
  idProducto: string;
  cantidadTotal: number;
  producto: {idProducto: string; nombre: string; precio: number; imagen?: string | null};
};

export type EventoConProductos = Omit<SesionVentaModel, "inversion"> & {
  inversion: number | null;
  eventoProductos: ProductoDeEvento[];
};

export type ProductoSimple = Omit<ProductoModel, "precio"> & {precio: number};

export type EventoSimple = Omit<SesionVentaModel, "inversion"> & {inversion: number | null};

export type DetallePedido = {
  idDetalle: string;
  idProducto: string;
  cantidad: number;
  producto: {idProducto: string; nombre: string; precio: number};
};

export type PedidoLista = Omit<PedidoModel, "idArchivo"> & {
  cliente: ClienteModel & {residencia: ResidenciaModel | null};
  evento: EventoSimple;
  detalles: DetallePedido[];
  estadoPedido: EstadoPedidoModel | null;
  metodoPago: MetodoPagoModel | null;
  tipoVenta: TipoVentaModel | null;
  archivo: ArchivoModel | null;
  abonos: {idAbono: string; monto: number; recibido: number; fecha: Date}[];
};

export const totalPedido = (p: PedidoLista) =>
  p.detalles.reduce((acc, d) => acc + d.producto.precio * d.cantidad, 0);
