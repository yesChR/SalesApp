"use client";

import Link from "next/link";

import {useEffect, useState} from "react";

import {Card, ListBox, Select} from "@heroui/react";
import {
  Box,
  Clock,
  MapPin,
  Persons,
  Plus,
  Receipt,
  ShoppingCart,
  Wallet,
} from "@gravity-ui/icons";

import {waLink} from "@/lib/whatsapp";

import {EntregadoCheck, WaRecordatorioButton} from "./pedidos/PedidosView";
import {fmtCRC} from "./eventos/ProductosSelector";

export type RepartoItem = {
  idPedido: string;
  entregado: boolean;
  clienteNombre: string;
  clienteCelular: string | null;
  eventoNombre: string;
  residencia: string | null;
  lugarEntrega: string | null;
  saldo: number;
  resumen: string;
};

export type MesDato = {etiqueta: string; ventas: number; cobros: number};
export type EstadoPedidoStat = {etiqueta: string; cantidad: number; monto: number};
export type BarraH = {nombre: string; valor: number};
export type ClienteTop = {nombre: string; cantidad: number; total: number};

export type Stats = {
  ventasTotales: number;
  pedidosCount: number;
  cobrado: number;
  abonosCount: number;
  porCobrar: number;
  invertido: number;
  sesionesCount: number;
  clientesCount: number;
  productosCount: number;
  gastosMes: number;
  gastosCount: number;
  netoMes: number;
};

export type CajaDia = {
  cobrosEfectivo: number;
  cobrosOtros: number;
  cobrosCount: number;
  gastos: number;
  gastosCount: number;
  neto: number;
};

const PALETA = [
  "var(--accent)",
  "#d946ef",
  "#22d3ee",
  "#a3e635",
  "#f59e0b",
  "#94a3b8",
];

function StatCard({
  icon: Icon,
  color,
  titulo,
  valor,
  detalle,
}: {
  icon: React.ComponentType<{className?: string}>;
  color: string;
  titulo: string;
  valor: string;
  detalle: string;
}) {
  return (
    <Card className="relative overflow-hidden">
      <div
        className="absolute inset-y-0 left-0 w-1"
        style={{backgroundColor: color}}
      />
      <Card.Content className="flex items-center gap-3 py-4 pl-5">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-field"
          style={{backgroundColor: `color-mix(in oklab, ${color} 14%, transparent)`, color}}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
            {titulo}
          </p>
          <p className="truncate text-xl font-bold" style={{color}}>
            {valor}
          </p>
          <p className="text-[11px] text-muted">{detalle}</p>
        </div>
      </Card.Content>
    </Card>
  );
}

function BarrasMes({datos}: {datos: MesDato[]}) {
  const w = 600;
  const h = 200;
  const base = h - 34;
  const max = Math.max(...datos.flatMap((d) => [d.ventas, d.cobros]), 1);
  const anchoGrupo = w / datos.length;
  const maxDia = datos.reduce(
    (best, d) => (d.cobros > best.cobros ? d : best),
    datos[0],
  );

  return (
    <div>
      <div className="mb-2 flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-accent" /> Ventas
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#f59e0b]" /> Cobros
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{height: 190}}>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1="0" x2={w}
            y1={base - f * (base - 20)} y2={base - f * (base - 20)}
            stroke="var(--separator)" strokeDasharray="3 4"
          />
        ))}
        {datos.map((d, i) => {
          const cx = i * anchoGrupo + anchoGrupo / 2;
          const hv = (d.ventas / max) * (base - 20);
          const hc = (d.cobros / max) * (base - 20);
          const esMejor = d === maxDia && d.cobros > 0;
          return (
            <g key={d.etiqueta}>
              <rect
                x={cx - 16} y={base - hv} width="13" height={Math.max(hv, 2)}
                rx="3" fill="var(--accent)" opacity={esMejor ? 1 : 0.85}
              >
                <title>{`${d.etiqueta} · Ventas ${fmtCRC(d.ventas)}`}</title>
              </rect>
              <rect
                x={cx + 3} y={base - hc} width="13" height={Math.max(hc, 2)}
                rx="3" fill="#f59e0b"
              >
                <title>{`${d.etiqueta} · Cobros ${fmtCRC(d.cobros)}`}</title>
              </rect>
              <text
                x={cx} y={base + 16} textAnchor="middle"
                className="fill-muted text-[10px]"
              >
                {d.etiqueta}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Donut({
  datos,
  centro,
  soloNombre = false,
}: {
  datos: ClienteTop[];
  centro: string;
  soloNombre?: boolean;
}) {
  const total = datos.reduce((a, d) => a + d.total, 0) || 1;
  const r = 40;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0">
        <svg viewBox="0 0 100 100" className="size-40 -rotate-90">
          {datos.map((d, i) => {
            const frac = d.total / total;
            const el = (
              <circle
                key={d.nombre}
                cx="50" cy="50" r={r} fill="none"
                stroke={PALETA[i % PALETA.length]}
                strokeWidth="15"
                strokeDasharray={`${frac * c} ${c}`}
                strokeDashoffset={-offset}
              />
            );
            offset += frac * c;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold">{fmtCRC(total)}</span>
          <span className="text-[10px] uppercase tracking-wide text-muted">{centro}</span>
        </div>
      </div>
      <ul className="flex min-w-0 flex-1 flex-col gap-2.5">
        {datos.map((d, i) => (
          <li key={d.nombre} className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 text-xs">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{backgroundColor: PALETA[i % PALETA.length]}}
              />
              <span className="min-w-0 flex-1 truncate">{d.nombre}</span>
              {!soloNombre && (
                <>
                  <span className="shrink-0 text-muted">×{d.cantidad}</span>
                  <span className="shrink-0 font-semibold">{fmtCRC(d.total)}</span>
                </>
              )}
            </div>
            <div className="ml-4 h-1 overflow-hidden rounded-full bg-default">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(d.total / total) * 100}%`,
                  backgroundColor: PALETA[i % PALETA.length],
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarrasH({datos, colores}: {datos: BarraH[]; colores?: string[]}) {
  const max = Math.max(...datos.map((d) => d.valor), 1);
  return (
    <div className="flex flex-col gap-3">
      {datos.map((d, i) => (
        <div key={d.nombre} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-1.5 font-medium">
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{backgroundColor: colores?.[i % colores.length] ?? "var(--accent)"}}
              />
              <span className="truncate">{d.nombre}</span>
            </span>
            <span className="shrink-0 text-muted">{fmtCRC(d.valor)}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-default/70">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(d.valor / max) * 100}%`,
                background: `linear-gradient(90deg, ${colores?.[i % colores.length] ?? "var(--accent)"}, color-mix(in oklab, ${colores?.[i % colores.length] ?? "var(--accent)"} 55%, transparent))`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Anillo({
  porcentaje,
  centro,
  detalle,
  color = "var(--accent)",
}: {
  porcentaje: number;
  centro: string;
  detalle: string;
  color?: string;
}) {
  const r = 40;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg viewBox="0 0 100 100" className="size-36 -rotate-90">
          <circle
            cx="50" cy="50" r={r} fill="none"
            stroke="var(--separator)" strokeWidth="12"
          />
          <circle
            cx="50" cy="50" r={r} fill="none"
            stroke={color} strokeWidth="12" strokeLinecap="round"
            strokeDasharray={`${(porcentaje / 100) * c} ${c}`}
            className="transition-all"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold">{centro}</span>
        </div>
      </div>
      <p className="text-center text-xs text-muted">{detalle}</p>
    </div>
  );
}

function DonutSvg({
  segmentos,
  centro,
  sub,
}: {
  segmentos: {valor: number; color: string}[];
  centro: string;
  sub: string;
}) {
  const total = segmentos.reduce((a, s) => a + s.valor, 0) || 1;
  const r = 40;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="relative mx-auto w-fit">
      <svg viewBox="0 0 100 100" className="size-32 -rotate-90">
        {segmentos.map((s, i) => {
          const f = s.valor / total;
          const el = (
            <circle
              key={i}
              cx="50" cy="50" r={r} fill="none"
              stroke={s.color} strokeWidth="15"
              strokeDasharray={`${f * c} ${c}`}
              strokeDashoffset={-offset}
            />
          );
          offset += f * c;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold">{centro}</span>
        <span className="text-[9px] uppercase tracking-wide text-muted">{sub}</span>
      </div>
    </div>
  );
}

function MiniArea({datos}: {datos: {etiqueta: string; valor: number}[]}) {
  const w = 400;
  const h = 80;
  const max = Math.max(...datos.map((d) => d.valor), 1);
  const puntos = datos.map((d, i) => {
    const x = (i / (datos.length - 1)) * w;
    const y = h - 8 - (d.valor / max) * (h - 16);
    return {x, y, d};
  });
  const linea = puntos.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${linea} L${w},${h} L0,${h} Z`;
  const total = datos.reduce((a, d) => a + d.valor, 0);
  return (
    <div>
      <p className="mb-1 text-right text-xs font-semibold">{fmtCRC(total)}</p>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{height: 70}} preserveAspectRatio="none">
        <defs>
          <linearGradient id="miniarea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#miniarea)" />
        <path d={linea} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
        {puntos.map((p) => (
          <circle key={p.d.etiqueta} cx={p.x} cy={p.y} r="6" fill="transparent">
            <title>{`${p.d.etiqueta}: ${fmtCRC(p.d.valor)}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex justify-between text-[9px] text-muted">
        <span>{datos[0]?.etiqueta}</span>
        <span>{datos[datos.length - 1]?.etiqueta}</span>
      </div>
    </div>
  );
}

export type ProductoCalc = {id: string; nombre: string; precio: number};

function CajaRapida({productos}: {productos: ProductoCalc[]}) {
  const [lineas, setLineas] = useState<
    {id: string; nombre: string; precio: number; cantidad: number; subtotal: number}[]
  >([]);
  const [cantStr, setCantStr] = useState("");
  const [pagaStr, setPagaStr] = useState("");
  const [modo, setModo] = useState<"cant" | "paga">("cant");
  const [prodSel, setProdSel] = useState<string | null>(null);

  const total = lineas.reduce((a, l) => a + l.subtotal, 0);
  const pagaCon = Number(pagaStr || 0);
  const vuelto = pagaCon > 0 ? pagaCon - total : null;
  const cant = Math.max(parseInt(cantStr) || 1, 1);
  const prod = productos.find((p) => p.id === prodSel) ?? null;

  const actual = modo === "cant" ? cantStr : pagaStr;
  const setActual = modo === "cant" ? setCantStr : setPagaStr;

  const tecla = (t: string) => {
    if (t === "C") return setActual("");
    if (t === "⌫") return setActual(actual.slice(0, -1));
    if (actual.length >= 9 || (t === "0" && actual === "")) return;
    setActual(actual + t);
  };

  const agregar = () => {
    if (!prod) return;
    setLineas((ls) =>
      ls.some((l) => l.id === prod.id)
        ? ls.map((l) =>
            l.id === prod.id
              ? {...l, cantidad: l.cantidad + cant, subtotal: (l.cantidad + cant) * l.precio}
              : l,
          )
        : [...ls, {id: prod.id, nombre: prod.nombre, precio: prod.precio, cantidad: cant, subtotal: cant * prod.precio}],
    );
    setCantStr("");
  };

  const quitar = (id: string) => setLineas((ls) => ls.filter((l) => l.id !== id));
  const reiniciar = () => {
    setLineas([]);
    setCantStr("");
    setPagaStr("");
    setModo("cant");
    setProdSel(null);
  };

  return (
    <div className="w-full overflow-hidden rounded-3xl border border-separator bg-default/40 p-4">
      {/* PANTALLA */}
      <div className="rounded-2xl border border-separator bg-surface px-4 py-3 font-mono">
        <div className="flex min-h-8 flex-col justify-end gap-0.5 text-[11px] text-muted">
          {lineas.slice(-2).map((l) => (
            <div key={l.id} className="flex justify-between">
              <span className="truncate">
                {l.nombre} ×{l.cantidad}
              </span>
              <span>{fmtCRC(l.subtotal)}</span>
            </div>
          ))}
          {lineas.length === 0 && (
            <span className="text-muted/60">— ticket vacío —</span>
          )}
        </div>
        <div className="mt-1.5 flex items-end justify-between border-t border-separator pt-1.5">
          <span className="pb-1 text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
            Total
          </span>
          <p className="text-[34px] font-semibold leading-none tracking-tight">
            {fmtCRC(total)}
          </p>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-accent/25 bg-accent-soft/50 px-3 py-2">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-accent">
              {modo === "cant" ? "Cantidad" : "Paga con"}
            </p>
            <p className="mt-0.5 text-xl font-semibold leading-none">
              {modo === "paga" ? fmtCRC(Number(actual || 0)) : actual || "1"}
              <span className="ml-0.5 animate-pulse text-accent">▌</span>
            </p>
          </div>
          <div className="flex flex-col justify-center rounded-xl border border-separator bg-default/60 px-3 py-2 text-right">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">
              Vuelto
            </p>
            {vuelto === null ? (
              <p className="mt-0.5 text-xl font-semibold leading-none text-muted">—</p>
            ) : vuelto >= 0 ? (
              <p className="mt-0.5 text-xl font-semibold leading-none text-accent">
                {fmtCRC(vuelto)}
              </p>
            ) : (
              <p className="mt-0.5 text-base font-semibold leading-none text-danger">
                Faltan {fmtCRC(-vuelto)}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {/* PRODUCTO + TICKET */}
        <div className="flex min-w-0 flex-col gap-2.5">
          <Select
            aria-label="Producto"
            placeholder="Elegí un producto…"
            selectedKey={prodSel}
            onSelectionChange={(k) => setProdSel(k == null ? null : String(k))}
          >
            <Select.Trigger className="w-full min-w-0 overflow-hidden">
              <Select.Value className="truncate" />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {productos.map((p) => (
                  <ListBox.Item key={p.id} id={p.id} textValue={p.nombre}>
                    {p.nombre} — {fmtCRC(p.precio)}
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
          <p className="min-h-4 text-[11px] text-muted">
            {prod
              ? `${cant} × ${prod.nombre} = ${fmtCRC(cant * prod.precio)} — tocá ＋ Agregar`
              : "Elegí el producto, tecleá la cantidad y tocá ＋ Agregar"}
          </p>
          <div className="flex max-h-44 flex-col gap-1.5 overflow-y-auto pr-1">
            {lineas.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between rounded-xl border border-separator bg-surface px-3 py-2 text-xs"
              >
                <span className="truncate">{l.nombre} ×{l.cantidad}</span>
                <span className="flex shrink-0 items-center gap-2.5">
                  <span className="font-mono text-muted">{fmtCRC(l.subtotal)}</span>
                  <button
                    onClick={() => quitar(l.id)}
                    className="text-muted transition-colors hover:text-danger"
                    aria-label={`Quitar ${l.nombre}`}
                  >
                    ✕
                  </button>
                </span>
              </div>
            ))}
            {lineas.length === 0 && (
              <p className="rounded-xl border border-dashed border-separator py-4 text-center text-[11px] text-muted">
                Acá aparece el ticket
              </p>
            )}
          </div>
        </div>

        {/* TECLADO */}
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => setModo("cant")}
              className={`h-9 rounded-lg text-[11px] font-semibold transition-colors ${
                modo === "cant"
                  ? "bg-accent text-white"
                  : "bg-surface text-muted ring-1 ring-separator hover:bg-accent-soft hover:text-accent"
              }`}
            >
              × Cant
            </button>
            <button
              onClick={() => setModo("paga")}
              className={`h-9 rounded-lg text-[11px] font-semibold transition-colors ${
                modo === "paga"
                  ? "bg-accent text-white"
                  : "bg-surface text-muted ring-1 ring-separator hover:bg-accent-soft hover:text-accent"
              }`}
            >
              ₡ Paga
            </button>
            <button
              onClick={reiniciar}
              className="h-9 rounded-lg bg-danger-soft text-[11px] font-semibold text-danger transition-colors hover:opacity-80"
            >
              AC
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", "00", "⌫"].map((t) => (
              <button
                key={t}
                onClick={() => tecla(t)}
                className={`h-11 rounded-lg text-base font-medium transition-all active:scale-95 ${
                  t === "⌫"
                    ? "bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20 hover:bg-amber-500/20"
                    : "bg-surface ring-1 ring-separator hover:bg-accent-soft hover:text-accent"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            onClick={agregar}
            disabled={!prod}
            className="h-11 rounded-lg bg-accent text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95 disabled:opacity-30"
          >
            ＋ Agregar
          </button>
        </div>
      </div>
    </div>
  );
}

function saludoPorHora(): string {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 18) return "Buenas tardes";
  return "Buenas noches";
}

export function InicioView({
  stats,
  caja,
  porEntregar,
  reparto,
  meses,
  topProductos,
  topClientes,
  productosCalc,
  estadosPedidos,
  ventasMetodo,
  entregas,
  ventasSesion,
  cobrosDias,
  nombreEmprendimiento,
}: {
  stats: Stats;
  caja: CajaDia;
  porEntregar: number;
  reparto: RepartoItem[];
  meses: MesDato[];
  topProductos: ClienteTop[];
  topClientes: ClienteTop[];
  productosCalc: ProductoCalc[];
  estadosPedidos: EstadoPedidoStat[];
  ventasMetodo: BarraH[];
  entregas: {entregados: number; total: number};
  ventasSesion: BarraH[];
  cobrosDias: {etiqueta: string; valor: number}[];
  nombreEmprendimiento: string;
}) {
  const [saludo, setSaludo] = useState("");
  useEffect(() => setSaludo(saludoPorHora()), []);

  const hoy = new Date().toLocaleDateString("es-CR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const sinPendientes = reparto.length === 0;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6">
      {/* BANNER */}
      <div className="relative overflow-hidden rounded-[28px] bg-accent px-6 py-5 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-6 size-48 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">
              {saludo || "Hola"} — {nombreEmprendimiento}
            </h1>
            <p className="mt-1 text-sm text-white/80">
              Tu negocio de un vistazo — ventas, cobros y reparto del día
            </p>
            <div className="mt-3 flex gap-2">
              <Link
                href="/pedidos"
                className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-[var(--accent)] hover:bg-white/90"
              >
                <Plus className="size-4" /> Pedido
              </Link>
              <Link
                href="/eventos"
                className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-white/30"
              >
                <Plus className="size-4" /> Sesión
              </Link>
            </div>
          </div>
          <div className="hidden shrink-0 text-right sm:block">
            <p className="text-4xl font-bold">{new Date().getDate()}</p>
            <p className="text-sm capitalize text-white/80">{hoy}</p>
          </div>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard
          icon={Receipt}
          color="#3b82f6"
          titulo="Ventas totales"
          valor={fmtCRC(stats.ventasTotales)}
          detalle={`${stats.pedidosCount} pedidos`}
        />
        <StatCard
          icon={Wallet}
          color="#10b981"
          titulo="Cobrado"
          valor={fmtCRC(stats.cobrado)}
          detalle={`${stats.abonosCount} abonos`}
        />
        <StatCard
          icon={Clock}
          color="#ef4444"
          titulo="Por cobrar"
          valor={fmtCRC(stats.porCobrar)}
          detalle="Saldos pendientes"
        />
        <StatCard
          icon={ShoppingCart}
          color="#f59e0b"
          titulo="Invertido"
          valor={fmtCRC(stats.invertido)}
          detalle={`${stats.sesionesCount} sesiones`}
        />
        <StatCard
          icon={Persons}
          color="#d946ef"
          titulo="Clientes"
          valor={String(stats.clientesCount)}
          detalle="En el catálogo"
        />
        <StatCard
          icon={Box}
          color="#8b5cf6"
          titulo="Gastos del mes"
          valor={fmtCRC(stats.gastosMes)}
          detalle={`${stats.gastosCount} registros · neto ${fmtCRC(stats.netoMes)}`}
        />
      </div>

      {/* CIERRE DE CAJA */}
      <Card>
        <Card.Content className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4">
          <div className="flex items-center gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-field bg-accent-soft text-accent">
              <Wallet className="size-5" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Cierre de caja · hoy
              </p>
              <p className={`text-2xl font-bold ${caja.neto >= 0 ? "text-accent" : "text-danger"}`}>
                {fmtCRC(caja.neto)}
              </p>
              <p className="text-[11px] text-muted">efectivo que deberías tener en caja</p>
            </div>
          </div>
          <div className="flex flex-col gap-0.5 text-xs">
            <p className="flex justify-between gap-6">
              <span className="text-muted">Cobros en efectivo</span>
              <span className="font-medium">
                {fmtCRC(caja.cobrosEfectivo)}
                <span className="ml-1 text-muted">
                  ({caja.cobrosCount} cobro{caja.cobrosCount !== 1 ? "s" : ""})
                </span>
              </span>
            </p>
            <p className="flex justify-between gap-6">
              <span className="text-muted">Otros medios (SINPE…)</span>
              <span className="font-medium">{fmtCRC(caja.cobrosOtros)}</span>
            </p>
            <p className="flex justify-between gap-6">
              <span className="text-muted">Gastos del día</span>
              <span className="font-medium text-danger">
                −{fmtCRC(caja.gastos)}
                <span className="ml-1 text-muted">({caja.gastosCount})</span>
              </span>
            </p>
          </div>
        </Card.Content>
      </Card>

      {/* GRÁFICOS */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Card.Header className="pb-0">
            <Card.Title className="text-sm font-semibold">
              Ventas vs Cobros · últimos 6 meses
            </Card.Title>
          </Card.Header>
          <Card.Content>
            {meses.some((m) => m.ventas > 0 || m.cobros > 0) ? (
              <BarrasMes datos={meses} />
            ) : (
              <p className="py-12 text-center text-sm text-muted">
                Sin movimientos todavía
              </p>
            )}
          </Card.Content>
        </Card>
        <Card>
          <Card.Header className="pb-0">
            <Card.Title className="text-sm font-semibold">
              Lo más vendido <span className="font-normal text-muted">por cantidad</span>
            </Card.Title>
          </Card.Header>
          <Card.Content className="flex items-center">
            {topProductos.length > 0 ? (
              <Donut datos={topProductos} centro="vendido" soloNombre />
            ) : (
              <p className="w-full py-12 text-center text-sm text-muted">
                Sin ventas registradas
              </p>
            )}
          </Card.Content>
        </Card>
      </div>

      {/* MINI GRÁFICOS */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <Card.Header className="pb-0">
            <Card.Title className="text-sm font-semibold">
              Ventas por método <span className="font-normal text-muted">de pago</span>
            </Card.Title>
          </Card.Header>
          <Card.Content className="pt-4">
            {ventasMetodo.length > 0 ? (
              <BarrasH datos={ventasMetodo} colores={PALETA} />
            ) : (
              <p className="py-8 text-center text-sm text-muted">Sin ventas</p>
            )}
          </Card.Content>
        </Card>
        <Card>
          <Card.Header className="pb-0">
            <Card.Title className="text-sm font-semibold">
              Entregas <span className="font-normal text-muted">pedidos despachados</span>
            </Card.Title>
          </Card.Header>
          <Card.Content className="flex items-center justify-center pt-4">
            {entregas.total > 0 ? (
              <Anillo
                porcentaje={(entregas.entregados / entregas.total) * 100}
                centro={`${Math.round((entregas.entregados / entregas.total) * 100)}%`}
                detalle={`${entregas.entregados} de ${entregas.total} pedidos entregados`}
              />
            ) : (
              <p className="py-8 text-center text-sm text-muted">Sin pedidos</p>
            )}
          </Card.Content>
        </Card>
        <Card className="sm:col-span-2 lg:col-span-1">
          <Card.Header className="pb-0">
            <Card.Title className="text-sm font-semibold">
              Ventas por sesión <span className="font-normal text-muted">en colones</span>
            </Card.Title>
          </Card.Header>
          <Card.Content className="pt-4">
            {ventasSesion.length > 0 ? (
              <BarrasH datos={ventasSesion} />
            ) : (
              <p className="py-8 text-center text-sm text-muted">Sin sesiones con ventas</p>
            )}
          </Card.Content>
        </Card>
      </div>

      {/* CAJA RÁPIDA + CLIENTES Y COBRANZA */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <Card.Header className="pb-2">
            <Card.Title className="text-sm font-semibold">
              Caja rápida{" "}
              <span className="font-normal text-muted">
                cuentas al vuelo, sin crear pedido
              </span>
            </Card.Title>
          </Card.Header>
          <Card.Content>
            <CajaRapida productos={productosCalc} />
          </Card.Content>
        </Card>
        <Card className="lg:col-span-3">
          <Card.Header className="pb-0">
            <Card.Title className="text-sm font-semibold">
              Clientes y cobranza
            </Card.Title>
          </Card.Header>
          <Card.Content className="flex h-full flex-col justify-between gap-6 pt-4">
            <div className="flex flex-col gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Top clientes · por compras
              </p>
              {topClientes.length > 0 ? (
                <div className="grid grid-cols-[1fr_auto] items-center gap-4">
                <div className="flex flex-col gap-4">
                  {topClientes.map((c, i) => {
                    const maxC = Math.max(...topClientes.map((x) => x.total), 1);
                    const color = PALETA[i % PALETA.length];
                    return (
                      <div key={c.nombre} className="flex flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="flex min-w-0 items-center gap-2 font-medium">
                            <span
                              className="size-2 shrink-0 rounded-full"
                              style={{backgroundColor: color}}
                            />
                            <span className="truncate">{c.nombre}</span>
                          </span>
                          <span className="shrink-0 text-muted">
                            {c.cantidad} items · <span className="font-semibold text-foreground">{fmtCRC(c.total)}</span>
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-default/70">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${(c.total / maxC) * 100}%`,
                              background: `linear-gradient(90deg, ${color}, color-mix(in oklab, ${color} 55%, transparent))`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <DonutSvg
                  segmentos={topClientes.map((c, i) => ({
                    valor: c.total,
                    color: PALETA[i % PALETA.length],
                  }))}
                  centro={fmtCRC(topClientes.reduce((a, c) => a + c.total, 0))}
                  sub="comprado"
                />
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-muted">
                  Sin clientes con compras
                </p>
              )}
            </div>
            <div className="flex flex-col border-t border-separator pt-4">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
                Cobros · últimos 14 días
              </p>
              <MiniArea datos={cobrosDias} />
            </div>
            <div className="flex flex-col border-t border-separator pt-4">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-wide text-muted">
                Cobranza · estado de pedidos
              </p>
              <div className="grid grid-cols-[1fr_auto] items-center gap-4">
              <div className="flex flex-col gap-4">
                {estadosPedidos.map((e, i) => {
                  const totalN = estadosPedidos.reduce((a, x) => a + x.cantidad, 0) || 1;
                  const color = ["#10b981", "#f59e0b", "#ef4444"][i];
                  return (
                    <div key={e.etiqueta} className="flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium">
                          <span
                            className="size-2 rounded-full"
                            style={{backgroundColor: color}}
                          />
                          {e.etiqueta}
                        </span>
                        <span className="text-muted">
                          {e.cantidad} pedido{e.cantidad !== 1 ? "s" : ""} · {fmtCRC(e.monto)}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-default/70">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${(e.cantidad / totalN) * 100}%`,
                            background: `linear-gradient(90deg, ${color}, color-mix(in oklab, ${color} 55%, transparent))`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <Anillo
                porcentaje={
                  stats.ventasTotales > 0
                    ? (stats.cobrado / stats.ventasTotales) * 100
                    : 0
                }
                centro={`${stats.ventasTotales > 0 ? Math.round((stats.cobrado / stats.ventasTotales) * 100) : 0}%`}
                detalle={`${fmtCRC(stats.cobrado)} cobrado de ${fmtCRC(stats.ventasTotales)}`}
                color="#10b981"
              />
              </div>
            </div>
          </Card.Content>
        </Card>
      </div>

      {/* REPARTO */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <Card.Title className="text-base font-semibold">
              Reparto de hoy{" "}
              <span className="text-sm font-normal text-muted">
                ({porEntregar} pendiente{porEntregar !== 1 ? "s" : ""})
              </span>
            </Card.Title>
            <Link href="/pedidos" className="text-sm font-medium text-accent">
              Ver todos →
            </Link>
          </div>
        </Card.Header>
        {reparto.length > 0 ? (
          <Card.Content className="flex flex-col gap-1 pt-0">
            {reparto.map((p) => (
              <div
                key={p.idPedido}
                className="flex items-start gap-3 rounded-field px-1 py-2 transition-colors hover:bg-default"
              >
                <div className="pt-1">
                  <EntregadoCheck pedido={{idPedido: p.idPedido, entregado: p.entregado}} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium">
                    {p.clienteNombre}
                    {p.residencia && (
                      <span className="font-normal text-muted"> — {p.residencia}</span>
                    )}
                  </span>
                  <span className="text-xs text-muted">{p.resumen}</span>
                  {p.lugarEntrega && (
                    <span className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                      <MapPin className="size-3 shrink-0" />
                      {p.lugarEntrega}
                    </span>
                  )}
                </div>
                {p.saldo > 0 ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="rounded-full bg-danger-soft px-2 py-0.5 text-xs text-danger">
                      Debe {fmtCRC(p.saldo)}
                    </span>
                    {(() => {
                      const href = waLink(
                        p.clienteCelular,
                        `Hola ${p.clienteNombre}, te recuerdo tu saldo de ${fmtCRC(p.saldo)} por tu pedido de la ${p.eventoNombre}: ${p.resumen}. ¡Gracias! — ${nombreEmprendimiento}`,
                      );
                      return href ? <WaRecordatorioButton href={href} /> : null;
                    })()}
                  </span>
                ) : (
                  <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
                    Pagado
                  </span>
                )}
              </div>
            ))}
          </Card.Content>
        ) : (
          <Card.Content className="pt-0">
            <div className="flex flex-col items-center gap-1 py-8 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-accent-soft text-2xl">
                🎉
              </span>
              <p className="text-sm font-medium">Todo entregado</p>
              <p className="text-xs text-muted">No hay pedidos pendientes de reparto</p>
            </div>
          </Card.Content>
        )}
      </Card>
    </main>
  );
}
