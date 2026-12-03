"use client";

import {useRef, useState} from "react";

import {Button, SearchField} from "@heroui/react";
import {Check, ChevronLeft, ChevronRight, Minus, Plus} from "@gravity-ui/icons";

export type ProductoEvento = {
  idProducto: string;
  nombre: string;
  precio: number;
  imagen?: string | null;
  disponible?: number;
};
export type ProductosSeleccion = Record<string, {sel: boolean; qty: number}>;

export const fmtCRC = (n: number) =>
  `₡${n.toLocaleString("es-CR", {maximumFractionDigits: 2})}`;

export function seleccionInicial(
  productos: ProductoEvento[],
  actuales: {idProducto: string; cantidadTotal: number}[] = [],
) {
  const inicial: ProductosSeleccion = {};
  for (const p of productos) {
    const ep = actuales.find((x) => x.idProducto === p.idProducto);
    inicial[p.idProducto] = {sel: !!ep, qty: ep?.cantidadTotal ?? 0};
  }
  return inicial;
}

export function seleccionAItems(seleccion: ProductosSeleccion) {
  return Object.entries(seleccion)
    .filter(([, v]) => v.sel)
    .map(([idProducto, v]) => ({idProducto, cantidadTotal: v.qty}));
}

export function ProductosSelector({
  productos,
  value,
  onChange,
  totalLabel = "Venta potencial",
}: {
  productos: ProductoEvento[];
  value: ProductosSeleccion;
  onChange: (v: ProductosSeleccion) => void;
  totalLabel?: string;
}) {
  const [query, setQuery] = useState("");
  const carruselRef = useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase();
  const visibles = productos.filter((p) => p.nombre.toLowerCase().includes(q));
  const seleccionados = productos.filter((p) => value[p.idProducto]?.sel);
  const total = seleccionados.reduce(
    (acc, p) => acc + p.precio * (value[p.idProducto]?.qty ?? 0),
    0,
  );

  const setItem = (idProducto: string, item: {sel: boolean; qty: number}) =>
    onChange({...value, [idProducto]: item});
  const toggle = (p: ProductoEvento) => {
    const item = value[p.idProducto];
    setItem(p.idProducto, item?.sel ? {sel: false, qty: 0} : {sel: true, qty: 1});
  };
  const restar = (p: ProductoEvento) => {
    const item = value[p.idProducto];
    if (!item) return;
    setItem(p.idProducto, item.qty > 1 ? {sel: true, qty: item.qty - 1} : {sel: false, qty: 0});
  };
  const sumar = (p: ProductoEvento) => {
    const item = value[p.idProducto];
    if (item) {
      const tope = p.disponible ?? Number.POSITIVE_INFINITY;
      setItem(p.idProducto, {sel: true, qty: Math.min(item.qty + 1, tope)});
    }
  };

  if (productos.length === 0) {
    return <p className="text-sm text-muted">No hay productos activos.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <SearchField value={query} onChange={setQuery} className="flex-1">
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="Buscar producto…" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label="Anterior"
          onPress={() => carruselRef.current?.scrollBy({left: -300, behavior: "smooth"})}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label="Siguiente"
          onPress={() => carruselRef.current?.scrollBy({left: 300, behavior: "smooth"})}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <div
        ref={carruselRef}
        className="scrollbar-thin flex snap-x gap-2 overflow-x-auto p-1"
      >
        {visibles.map((p) => {
          const item = value[p.idProducto];
          const sel = !!item?.sel;
          const agotado = p.disponible !== undefined && p.disponible <= 0 && !sel;

          return (
            <div
              key={p.idProducto}
              role="button"
              tabIndex={agotado ? -1 : 0}
              onClick={() => !agotado && toggle(p)}
              onKeyDown={(e) => e.key === "Enter" && !agotado && toggle(p)}
              className={`group relative flex w-32 shrink-0 snap-start select-none flex-col gap-1.5 rounded-xl border p-2 text-left transition-all duration-150 ${
                agotado
                  ? "cursor-not-allowed border-separator bg-surface opacity-50"
                  : sel
                    ? "cursor-pointer border-accent bg-accent-soft shadow-sm ring-1 ring-accent"
                    : "cursor-pointer border-separator bg-surface hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-md"
              }`}
            >
              {sel && (
                <span className="absolute right-1.5 top-1.5 z-10 flex size-5 items-center justify-center rounded-full bg-accent text-accent-foreground shadow">
                  <Check className="size-3" />
                </span>
              )}

              <div className="flex h-16 items-center justify-center overflow-hidden rounded-lg bg-default text-xl font-bold text-muted">
                {p.imagen ? (
                  <img src={p.imagen} alt={p.nombre} className="h-full w-full object-cover" />
                ) : (
                  p.nombre.slice(0, 1).toUpperCase()
                )}
              </div>

              <span className="line-clamp-2 min-h-8 text-xs font-medium leading-tight">
                {p.nombre}
              </span>

              {p.disponible !== undefined && (
                <span className={`text-[10px] ${p.disponible > 0 ? "text-muted" : "text-danger"}`}>
                  {p.disponible > 0 ? `quedan ${p.disponible}` : "agotado"}
                </span>
              )}

              <div className="mt-auto flex items-center justify-between">
                <span className="text-xs text-muted">{fmtCRC(p.precio)}</span>
                {sel && (
                  <span className="text-xs font-bold text-accent">
                    {fmtCRC(p.precio * (item?.qty ?? 0))}
                  </span>
                )}
              </div>

              {sel && (
                <div
                  className="flex items-center justify-between rounded-lg bg-surface px-1 py-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label="Quitar uno"
                    onClick={() => restar(p)}
                    className="flex size-6 items-center justify-center rounded-md text-muted transition-colors hover:bg-default hover:text-foreground"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    aria-label={`Cantidad de ${p.nombre}`}
                    value={item?.qty ? item.qty : ""}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === "") {
                        setItem(p.idProducto, {sel: true, qty: 0});
                        return;
                      }
                      const n = Math.floor(Number(raw));
                      const tope = p.disponible ?? Number.POSITIVE_INFINITY;
                      if (n > 0) setItem(p.idProducto, {sel: true, qty: Math.min(n, tope)});
                    }}
                    className="w-10 bg-transparent text-center text-sm font-bold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    aria-label="Agregar uno"
                    onClick={() => sumar(p)}
                    className="flex size-6 items-center justify-center rounded-md text-muted transition-colors hover:bg-default hover:text-foreground"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {visibles.length === 0 && (
        <p className="text-sm text-muted">Sin resultados para esa búsqueda.</p>
      )}

      {seleccionados.length > 0 && (
        <div className="sticky bottom-0 flex items-center justify-between rounded-xl bg-accent px-3 py-2 text-accent-foreground shadow-lg">
          <span className="text-sm">
            {seleccionados.length} producto{seleccionados.length !== 1 && "s"}
          </span>
          <span className="text-sm font-bold">
            {totalLabel}: {fmtCRC(total)}
          </span>
        </div>
      )}
    </div>
  );
}
