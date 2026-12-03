"use client";

import Link from "next/link";

import {useEffect, useState} from "react";

import {Card} from "@heroui/react";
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

import {EntregadoCheck} from "./pedidos/PedidosView";
import {fmtCRC} from "./eventos/ProductosSelector";

export type RepartoItem = {
  idPedido: string;
  entregado: boolean;
  clienteNombre: string;
  residencia: string | null;
  lugarEntrega: string | null;
  saldo: number;
  resumen: string;
};

export type MesDato = {etiqueta: string; ventas: number; cobros: number};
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

function saludoPorHora(): string {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 18) return "Buenas tardes";
  return "Buenas noches";
}

export function InicioView({
  stats,
  porEntregar,
  reparto,
  meses,
  topProductos,
  topClientes,
  nombreEmprendimiento,
}: {
  stats: Stats;
  porEntregar: number;
  reparto: RepartoItem[];
  meses: MesDato[];
  topProductos: ClienteTop[];
  topClientes: ClienteTop[];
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
      <div className="bg-brand-gradient relative overflow-hidden rounded-[28px] px-6 py-5 text-white shadow-lg">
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
          titulo="Productos"
          valor={String(stats.productosCount)}
          detalle="En el catálogo"
        />
      </div>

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

      {/* CLIENTES + REPARTO */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <Card.Header className="pb-0">
            <Card.Title className="text-sm font-semibold">
              Top clientes <span className="font-normal text-muted">por compras</span>
            </Card.Title>
          </Card.Header>
          <Card.Content className="flex items-center">
            {topClientes.length > 0 ? (
              <Donut datos={topClientes} centro="comprado" />
            ) : (
              <p className="w-full py-12 text-center text-sm text-muted">
                Sin clientes con compras
              </p>
            )}
          </Card.Content>
        </Card>
        <Card className="lg:col-span-2">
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
                  <span className="rounded-full bg-danger-soft px-2 py-0.5 text-xs text-danger">
                    Debe {fmtCRC(p.saldo)}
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
      </div>
    </main>
  );
}
