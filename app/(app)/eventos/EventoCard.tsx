"use client";

import {Card, Disclosure} from "@heroui/react";
import {ChevronDown} from "@gravity-ui/icons";

import {EventoAcciones, type EventoLista} from "./EventoAcciones";
import {fmtCRC, type ProductoEvento} from "./ProductosSelector";

const fmtFecha = (d: Date | null) =>
  d ? new Date(d).toISOString().slice(0, 10).split("-").reverse().join("/") : "";

function estadoDelEvento(e: EventoLista): {label: string; clase: string} {
  if (e.cancelada) {
    return {label: "Cancelada", clase: "bg-danger-soft text-danger"};
  }
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const ini = e.fechaInicio ? new Date(e.fechaInicio) : null;
  const fin = e.fechaFin ? new Date(e.fechaFin) : null;

  if (fin && hoy > fin) {
    return {label: "Finalizado", clase: "bg-default text-muted"};
  }
  if (ini && hoy < ini) {
    return {label: "Programado", clase: "bg-accent-soft text-accent"};
  }
  if (ini || fin) {
    return {label: "En curso", clase: "bg-accent text-accent-foreground"};
  }
  return {label: "Sin fecha", clase: "bg-default text-muted"};
}

export function EventoCard({
  evento,
  productos,
}: {
  evento: EventoLista;
  productos: ProductoEvento[];
}) {
  const estado = estadoDelEvento(evento);
  const ventaPotencial = evento.eventoProductos.reduce(
    (acc, ep) => acc + ep.precio * ep.cantidadTotal,
    0,
  );

  return (
    <Card className="relative overflow-hidden">
      <div className="bg-brand-gradient absolute inset-x-0 top-0 h-1.5" />
      <Card.Content className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold leading-tight">{evento.nombre}</h3>
            <div className="flex flex-wrap gap-1">
              <span className={`rounded-full px-2 py-0.5 text-xs ${estado.clase}`}>
                {estado.label}
              </span>
            </div>
          </div>
          <EventoAcciones evento={evento} productos={productos} />
        </div>

        <p className="text-sm text-muted">
          {evento.fechaInicio || evento.fechaFin
            ? `${fmtFecha(evento.fechaInicio) || "?"} – ${fmtFecha(evento.fechaFin) || "?"}`
            : "Sin fechas"}
          {evento.inversion != null && ` · Inversión: ${fmtCRC(evento.inversion)}`}
        </p>

        {evento.eventoProductos.length > 0 ? (
          <Disclosure>
            <Disclosure.Heading>
              <Disclosure.Trigger className="flex w-full items-center justify-between rounded-field bg-default px-3 py-2 text-sm">
                <span>
                  {evento.eventoProductos.length} producto
                  {evento.eventoProductos.length !== 1 && "s"}
                </span>
                <ChevronDown className="size-4 transition-transform [[data-expanded]_&]:rotate-180" />
              </Disclosure.Trigger>
            </Disclosure.Heading>
            <Disclosure.Content>
              <Disclosure.Body>
                <div className="flex flex-col gap-1 pt-2">
                  {evento.eventoProductos.map((ep) => (
                    <div key={ep.idProducto} className="flex items-baseline justify-between text-sm">
                      <span>
                        {ep.nombre}
                        <span className="text-muted"> ×{ep.cantidadTotal}</span>
                      </span>
                      <span className="font-medium">
                        <span className="mr-1 text-xs text-muted">{fmtCRC(ep.precio)}</span>
                        {fmtCRC(ep.precio * ep.cantidadTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              </Disclosure.Body>
            </Disclosure.Content>
          </Disclosure>
        ) : (
          <p className="text-sm text-muted">Sin productos asignados</p>
        )}

        <div className="mt-auto flex flex-col gap-1 border-t border-separator pt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted">Venta potencial</span>
            <span className="text-lg font-bold text-accent">{fmtCRC(ventaPotencial)}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted">Vendido</span>
            <span className="text-sm font-semibold">{fmtCRC(evento.ventaReal)}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted">Restante</span>
            <span className="text-sm font-medium text-muted">
              {fmtCRC(Math.max(ventaPotencial - evento.ventaReal, 0))}
            </span>
          </div>
        </div>
      </Card.Content>
    </Card>
  );
}
