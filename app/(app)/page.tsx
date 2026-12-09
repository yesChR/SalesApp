import {Suspense} from "react";

import {connection} from "next/server";

import {getClientes} from "@/lib/services/clientes";
import {getEmprendimientoActual} from "@/lib/services/emprendimientos";
import {getEventos} from "@/lib/services/eventos";
import {getGastos} from "@/lib/services/gastos";
import {getPedidos} from "@/lib/services/pedidos";
import {getProductos} from "@/lib/services/productos";

import {
  InicioView,
  type CajaDia,
  type ClienteTop,
  type MesDato,
  type RepartoItem,
  type Stats,
} from "./InicioView";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

async function MiDia() {
  await connection();
  const emprendimiento = await getEmprendimientoActual();
  const idEmprendimiento = emprendimiento.idEmprendimiento;
  const [pedidos, eventos, clientes, productos, gastos] = await Promise.all([
    getPedidos(idEmprendimiento),
    getEventos(idEmprendimiento),
    getClientes(idEmprendimiento),
    getProductos(idEmprendimiento),
    getGastos(idEmprendimiento),
  ]);

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const totalDe = (p: (typeof pedidos)[number]) =>
    p.detalles.reduce(
      (acc, d) => acc + d.cantidad * Number(d.eventoProducto.producto.precio),
      0,
    );
  const pagadoDe = (p: (typeof pedidos)[number]) =>
    p.abonos.reduce((acc, a) => acc + Number(a.monto), 0);

  const gastosDelMes = gastos.filter(
    (g) =>
      g.fecha.getFullYear() === hoy.getFullYear() && g.fecha.getMonth() === hoy.getMonth(),
  );
  const cobradoMes = pedidos
    .flatMap((p) => p.abonos)
    .filter(
      (a) =>
        a.fecha.getFullYear() === hoy.getFullYear() && a.fecha.getMonth() === hoy.getMonth(),
    )
    .reduce((acc, a) => acc + Number(a.monto), 0);
  const gastosMes = gastosDelMes.reduce((acc, g) => acc + Number(g.monto), 0);

  const esHoy = (d: Date) =>
    d.getFullYear() === hoy.getFullYear() &&
    d.getMonth() === hoy.getMonth() &&
    d.getDate() === hoy.getDate();
  const abonosDeHoy = pedidos
    .flatMap((p) =>
      p.abonos
        .filter((a) => esHoy(a.fecha))
        .map((a) => ({monto: Number(a.monto), metodo: p.metodoPago?.nombre ?? ""})),
    );
  const esEfectivo = (m: string) => /efectivo/i.test(m);
  const cobrosEfectivo = abonosDeHoy
    .filter((a) => esEfectivo(a.metodo))
    .reduce((acc, a) => acc + a.monto, 0);
  const cobrosOtros = abonosDeHoy
    .filter((a) => !esEfectivo(a.metodo))
    .reduce((acc, a) => acc + a.monto, 0);
  const gastosHoy = gastos.filter((g) => esHoy(g.fecha));
  const gastosHoyTotal = gastosHoy.reduce((acc, g) => acc + Number(g.monto), 0);
  const caja: CajaDia = {
    cobrosEfectivo,
    cobrosOtros,
    cobrosCount: abonosDeHoy.filter((a) => esEfectivo(a.metodo)).length,
    gastos: gastosHoyTotal,
    gastosCount: gastosHoy.length,
    neto: cobrosEfectivo - gastosHoyTotal,
  };

  const stats: Stats = {
    ventasTotales: pedidos.reduce((acc, p) => acc + totalDe(p), 0),
    pedidosCount: pedidos.length,
    cobrado: pedidos.reduce((acc, p) => acc + pagadoDe(p), 0),
    abonosCount: pedidos.reduce((acc, p) => acc + p.abonos.length, 0),
    porCobrar: pedidos.reduce(
      (acc, p) => acc + Math.max(totalDe(p) - pagadoDe(p), 0),
      0,
    ),
    invertido: eventos.reduce((acc, e) => acc + Number(e.inversion ?? 0), 0),
    sesionesCount: eventos.length,
    clientesCount: clientes.filter((c) => c.estado).length,
    productosCount: productos.filter((p) => p.estado).length,
    gastosMes,
    gastosCount: gastosDelMes.length,
    netoMes: cobradoMes - gastosMes,
  };

  const meses: MesDato[] = [];
  for (let i = 5; i >= 0; i--) {
    const ref = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
    const y = ref.getFullYear();
    const m = ref.getMonth();
    const ventas = pedidos
      .filter(
        (p) =>
          p.creadoEn.getFullYear() === y && p.creadoEn.getMonth() === m,
      )
      .reduce((acc, p) => acc + totalDe(p), 0);
    const cobros = pedidos
      .flatMap((p) => p.abonos)
      .filter(
        (a) => a.fecha.getFullYear() === y && a.fecha.getMonth() === m,
      )
      .reduce((acc, a) => acc + Number(a.monto), 0);
    meses.push({etiqueta: `${MESES[m]} ${String(y).slice(2)}`, ventas, cobros});
  }

  const porProducto = new Map<string, {cantidad: number; total: number}>();
  for (const p of pedidos) {
    for (const d of p.detalles) {
      const nombre = d.eventoProducto.producto.nombre;
      const precio = Number(d.eventoProducto.producto.precio);
      const actual = porProducto.get(nombre) ?? {cantidad: 0, total: 0};
      porProducto.set(nombre, {
        cantidad: actual.cantidad + d.cantidad,
        total: actual.total + d.cantidad * precio,
      });
    }
  }
  const prodsOrdenados = [...porProducto.entries()].sort(
    (a, b) => b[1].cantidad - a[1].cantidad,
  );
  const topProductos: ClienteTop[] = prodsOrdenados
    .slice(0, 5)
    .map(([nombre, v]) => ({nombre, cantidad: v.cantidad, total: v.total}));
  const restoProds = prodsOrdenados.slice(5);
  if (restoProds.length) {
    topProductos.push({
      nombre: "Otros",
      cantidad: restoProds.reduce((a, [, v]) => a + v.cantidad, 0),
      total: restoProds.reduce((a, [, v]) => a + v.total, 0),
    });
  }

  const porCliente = new Map<string, {cantidad: number; total: number}>();
  for (const p of pedidos) {
    const nombre = `${p.cliente.nombre} ${p.cliente.apellido ?? ""}`.trim();
    const total = totalDe(p);
    const items = p.detalles.reduce((a, d) => a + d.cantidad, 0);
    const actual = porCliente.get(nombre) ?? {cantidad: 0, total: 0};
    porCliente.set(nombre, {
      cantidad: actual.cantidad + items,
      total: actual.total + total,
    });
  }
  const ordenados = [...porCliente.entries()].sort(
    (a, b) => b[1].total - a[1].total,
  );
  const topClientes: ClienteTop[] = ordenados
    .slice(0, 5)
    .map(([nombre, v]) => ({nombre, cantidad: v.cantidad, total: v.total}));
  const resto = ordenados.slice(5);
  if (resto.length) {
    topClientes.push({
      nombre: "Otros",
      cantidad: resto.reduce((a, [, v]) => a + v.cantidad, 0),
      total: resto.reduce((a, [, v]) => a + v.total, 0),
    });
  }

  const estadosPedidos = ["Cancelados", "Abonando", "Debiendo"].map((etiqueta) => {
    const grupo = pedidos.filter((p) => {
      const t = totalDe(p);
      const pag = pagadoDe(p);
      return etiqueta === "Cancelados"
        ? t > 0 && pag >= t
        : etiqueta === "Abonando"
          ? pag > 0 && pag < t
          : pag === 0 || t === 0;
    });
    return {
      etiqueta,
      cantidad: grupo.length,
      monto: grupo.reduce((acc, p) => acc + totalDe(p), 0),
    };
  });

  const porMetodo = new Map<string, number>();
  const porSesion = new Map<string, number>();
  for (const p of pedidos) {
    const total = totalDe(p);
    const metodo = p.metodoPago?.nombre ?? "Sin método";
    porMetodo.set(metodo, (porMetodo.get(metodo) ?? 0) + total);
    const sesion = p.evento?.nombre ?? "Sin sesión";
    porSesion.set(sesion, (porSesion.get(sesion) ?? 0) + total);
  }
  const ventasMetodo = [...porMetodo.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([nombre, valor]) => ({nombre, valor}));
  const ventasSesion = [...porSesion.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([nombre, valor]) => ({nombre, valor}));
  const entregas = {
    entregados: pedidos.filter((p) => p.entregado).length,
    total: pedidos.length,
  };

  const cobrosDias = Array.from({length: 14}, (_, i) => {
    const d = new Date(hoy);
    d.setDate(d.getDate() - (13 - i));
    const valor = pedidos
      .flatMap((p) => p.abonos)
      .filter(
        (a) =>
          a.fecha.getFullYear() === d.getFullYear() &&
          a.fecha.getMonth() === d.getMonth() &&
          a.fecha.getDate() === d.getDate(),
      )
      .reduce((acc, a) => acc + Number(a.monto), 0);
    return {etiqueta: `${d.getDate()}/${d.getMonth() + 1}`, valor};
  });

  const reparto: RepartoItem[] = pedidos
    .filter((p) => !p.entregado)
    .sort((a, b) => {
      const ra = a.cliente.residencia?.nombre ?? "￿";
      const rb = b.cliente.residencia?.nombre ?? "￿";
      return ra.localeCompare(rb) || a.cliente.nombre.localeCompare(b.cliente.nombre);
    })
    .map((p) => ({
      idPedido: p.idPedido,
      entregado: p.entregado,
      clienteNombre: `${p.cliente.nombre} ${p.cliente.apellido ?? ""}`.trim(),
      clienteCelular: p.cliente.celular,
      eventoNombre: p.evento?.nombre ?? "",
      residencia: p.cliente.residencia?.nombre ?? null,
      lugarEntrega: p.lugarEntrega,
      saldo: Math.max(totalDe(p) - pagadoDe(p), 0),
      resumen: p.detalles
        .map((d) => `${d.eventoProducto.producto.nombre} ×${d.cantidad}`)
        .join(", "),
    }));

  return (
    <InicioView
      stats={stats}
      caja={caja}
      porEntregar={reparto.length}
      reparto={reparto}
      meses={meses}
      topProductos={topProductos}
      topClientes={topClientes}
      productosCalc={productos
        .filter((p) => p.estado)
        .map((p) => ({
          id: p.idProducto,
          nombre: p.nombre,
          precio: Number(p.precio),
        }))}
      estadosPedidos={estadosPedidos}
      ventasMetodo={ventasMetodo}
      entregas={entregas}
      ventasSesion={ventasSesion}
      cobrosDias={cobrosDias}
      nombreEmprendimiento={emprendimiento.nombre}
    />
  );
}

export default function Home() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando tu día…</p>}>
      <MiDia />
    </Suspense>
  );
}
