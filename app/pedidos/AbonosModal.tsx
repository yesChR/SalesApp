"use client";

import {useActionState, useEffect, useState} from "react";

import {Button, Input, Label, Separator, TextField} from "@heroui/react";
import {TrashBin} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import {eliminarAbono, registrarAbono} from "@/lib/services/pedidos";

import {fmtCRC} from "../eventos/ProductosSelector";
import type {PedidoLista} from "./types";

const fmtFecha = (d: Date) =>
  new Date(d).toISOString().slice(0, 10).split("-").reverse().join("/");

export function AbonosModal({
  pedido,
  isOpen,
  onOpenChange,
}: {
  pedido: PedidoLista;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [state, formAction] = useActionState(
    registrarAbono.bind(null, pedido.idPedido),
    undefined,
  );
  const [formKey, setFormKey] = useState(0);
  const [monto, setMonto] = useState(0);
  const [meDan, setMeDan] = useState(0);

  useEffect(() => {
    if (state?.ok) {
      setMonto(0);
      setMeDan(0);
      setFormKey((k) => k + 1);
    }
  }, [state]);

  const total = pedido.producto.precio * pedido.cantidad;
  const pagado = pedido.abonos.reduce((acc, a) => acc + a.monto, 0);
  const saldo = total - pagado;
  const vuelto = meDan > 0 ? meDan - monto : null;
  const nombreCliente = `${pedido.cliente.nombre} ${pedido.cliente.apellido ?? ""}`.trim();

  return (
    <FormModal
      title={`Abonos — ${nombreCliente}`}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between rounded-xl bg-default px-3 py-2 text-sm">
          <span>Total: <b>{fmtCRC(total)}</b></span>
          <span>Pagado: <b>{fmtCRC(pagado)}</b></span>
          <span className={saldo > 0 ? "text-danger" : "text-accent"}>
            {saldo > 0 ? <>Debe: <b>{fmtCRC(saldo)}</b></> : <b>Pagado</b>}
          </span>
        </div>

        {pedido.abonos.length > 0 ? (
          <div className="flex flex-col gap-1">
            {pedido.abonos.map((a) => {
              const vueltoAbono = a.recibido - a.monto;
              return (
                <div key={a.idAbono} className="flex items-center justify-between text-sm">
                  <span className="text-muted">{fmtFecha(a.fecha)}</span>
                  <span className="flex items-center gap-2">
                    {vueltoAbono > 0 ? (
                      <span className="text-muted">
                        recibió {fmtCRC(a.recibido)} · vuelto {fmtCRC(vueltoAbono)}
                      </span>
                    ) : (
                      <span className="text-muted">pago exacto</span>
                    )}
                    <b>{fmtCRC(a.monto)}</b>
                    <button
                      type="button"
                      aria-label="Eliminar abono"
                      onClick={() => eliminarAbono(a.idAbono)}
                      className="text-muted transition-colors hover:text-danger"
                    >
                      <TrashBin className="size-3.5" />
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted">Sin abonos registrados.</p>
        )}

        {saldo > 0 && (
          <>
            <Separator />
            <form key={formKey} action={formAction} className="flex flex-col gap-3">
              <TextField name="monto" isRequired>
                <Label>Monto del abono</Label>
                <Input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max={saldo}
                  step="0.01"
                  placeholder={String(saldo)}
                  onChange={(e) =>
                    setMonto(Math.max(0, Number(e.target.value) || 0))
                  }
                />
              </TextField>
              <TextField name="recibido" isRequired>
                <Label>Me entregan (con cuánto pagan)</Label>
                <Input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  placeholder="10000"
                  onChange={(e) =>
                    setMeDan(Math.max(0, Number(e.target.value) || 0))
                  }
                />
              </TextField>

              {vuelto != null && (
                <p className={`text-sm ${vuelto < 0 ? "text-danger" : ""}`}>
                  {vuelto < 0 ? (
                    <>Faltan {fmtCRC(-vuelto)} para cubrir el abono</>
                  ) : vuelto === 0 ? (
                    <span className="text-accent">Pago exacto — no hay vuelto</span>
                  ) : (
                    <>
                      Vuelto:{" "}
                      <span className="text-base font-bold text-accent">
                        {fmtCRC(vuelto)}
                      </span>
                    </>
                  )}
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
              >
                Registrar abono
              </Button>
              {state?.error && <p className="text-xs text-danger">{state.error}</p>}
            </form>
          </>
        )}
      </div>
    </FormModal>
  );
}
