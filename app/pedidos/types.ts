import type {
  ArchivoModel,
  ClienteModel,
  EstadoPedidoModel,
  EventoModel,
  MetodoPagoModel,
  PedidoModel,
  ProductoModel,
  TipoVentaModel,
} from "@/lib/generated/prisma/models";

export type ProductoDeEvento = {
  idProducto: string;
  cantidadTotal: number;
  producto: {idProducto: string; nombre: string; precio: number};
};

export type EventoConProductos = Omit<EventoModel, "inversion"> & {
  inversion: number | null;
  eventoProductos: ProductoDeEvento[];
};

export type ProductoSimple = Omit<ProductoModel, "precio"> & {precio: number};

export type EventoSimple = Omit<EventoModel, "inversion"> & {inversion: number | null};

export type PedidoLista = Omit<PedidoModel, "idArchivo"> & {
  cliente: ClienteModel;
  producto: ProductoSimple;
  evento: EventoSimple;
  estadoPedido: EstadoPedidoModel | null;
  metodoPago: MetodoPagoModel | null;
  tipoVenta: TipoVentaModel | null;
  archivo: ArchivoModel | null;
  abonos: {idAbono: string; monto: number; recibido: number; fecha: Date}[];
};
