"use client";

import {Button} from "@heroui/react";
import {Printer} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import {WhatsAppIcon} from "@/components/ui/WhatsAppIcon";
import {waLink} from "@/lib/whatsapp";

import {fmtCRC} from "../eventos/ProductosSelector";
import {totalPedido, type PedidoLista} from "./types";

const fmtFechaHora = (d: Date) =>
  new Date(d).toLocaleDateString("es-CR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function datosComprobante(p: PedidoLista, negocio: string) {
  const total = totalPedido(p);
  const pagado = p.abonos.reduce((a, x) => a + x.monto, 0);
  const saldo = Math.max(total - pagado, 0);
  return {
    negocio: negocio.toUpperCase(),
    numero: p.idPedido.slice(0, 8).toUpperCase(),
    fecha: fmtFechaHora(p.creadoEn),
    sesion: p.evento.nombre,
    cliente: `${p.cliente.nombre} ${p.cliente.apellido ?? ""}`.trim(),
    entrega: p.lugarEntrega ?? p.cliente.residencia?.nombre ?? null,
    lineas: p.detalles.map((d) => ({
      texto: `${d.producto.nombre} ×${d.cantidad}`,
      monto: d.producto.precio * d.cantidad,
    })),
    total,
    pagado,
    saldo,
    metodo: p.metodoPago?.nombre ?? null,
  };
}

function textoWhatsApp(c: ReturnType<typeof datosComprobante>) {
  const lineas = c.lineas.map((l) => `• ${l.texto} — ${fmtCRC(l.monto)}`).join("\n");
  return [
    `🧾 *${c.negocio}*`,
    `Pedido #${c.numero} — ${c.sesion}`,
    `Cliente: ${c.cliente}`,
    c.entrega ? `Entrega: ${c.entrega}` : null,
    "",
    lineas,
    "",
    `*Total: ${fmtCRC(c.total)}*`,
    `Pagado: ${fmtCRC(c.pagado)}`,
    c.saldo > 0 ? `Saldo: ${fmtCRC(c.saldo)}` : "Pagado completo",
    "",
    "¡Gracias por su compra!",
  ]
    .filter((l) => l !== null)
    .join("\n");
}

function htmlImpresion(c: ReturnType<typeof datosComprobante>) {
  const fila = (izq: string, der: string, bold = false) =>
    `<tr><td style="padding:1px 0;${bold ? "font-weight:bold" : ""}">${izq}</td><td style="text-align:right;${bold ? "font-weight:bold" : ""}">${der}</td></tr>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Comprobante ${c.numero}</title></head>
<body style="font-family:'Courier New',monospace;font-size:12px;width:280px;margin:16px auto;color:#000">
  <p style="text-align:center;font-size:15px;font-weight:bold;margin:0">${c.negocio}</p>
  <p style="text-align:center;margin:2px 0 8px">Comprobante de pedido</p>
  <table style="width:100%;border-collapse:collapse">
    ${fila("Pedido", `#${c.numero}`)}
    ${fila("Fecha", c.fecha)}
    ${fila("Sesión", c.sesion)}
    ${fila("Cliente", c.cliente)}
    ${c.entrega ? fila("Entrega", c.entrega) : ""}
  </table>
  <hr style="border:none;border-top:1px dashed #000;margin:8px 0">
  <table style="width:100%;border-collapse:collapse">
    ${c.lineas.map((l) => fila(l.texto, fmtCRC(l.monto))).join("")}
  </table>
  <hr style="border:none;border-top:1px dashed #000;margin:8px 0">
  <table style="width:100%;border-collapse:collapse">
    ${fila("TOTAL", fmtCRC(c.total), true)}
    ${fila("Pagado", fmtCRC(c.pagado))}
    ${c.saldo > 0 ? fila("SALDO", fmtCRC(c.saldo), true) : ""}
    ${c.metodo ? fila("Método", c.metodo) : ""}
  </table>
  <p style="text-align:center;margin:12px 0 0">¡Gracias por su compra!</p>
  <script>window.onload=function(){window.print()}</${"script"}>
</body></html>`;
}

export function ComprobanteModal({
  pedido,
  negocio,
  isOpen,
  onOpenChange,
}: {
  pedido: PedidoLista;
  negocio: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const c = datosComprobante(pedido, negocio);
  const hrefWa = waLink(pedido.cliente.celular, textoWhatsApp(c));

  const imprimir = () => {
    const w = window.open("", "_blank", "width=360,height=560");
    if (!w) return;
    w.document.write(htmlImpresion(c));
    w.document.close();
  };

  return (
    <FormModal
      title={`Comprobante — ${c.cliente}`}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-separator bg-surface p-4 font-mono text-xs">
          <p className="text-center text-sm font-bold">{c.negocio}</p>
          <p className="mb-2 text-center text-muted">Comprobante de pedido</p>
          <div className="flex flex-col gap-0.5 text-muted">
            <p className="flex justify-between"><span>Pedido</span><span>#{c.numero}</span></p>
            <p className="flex justify-between"><span>Fecha</span><span>{c.fecha}</span></p>
            <p className="flex justify-between"><span>Sesión</span><span>{c.sesion}</span></p>
            <p className="flex justify-between"><span>Cliente</span><span>{c.cliente}</span></p>
            {c.entrega && (
              <p className="flex justify-between"><span>Entrega</span><span>{c.entrega}</span></p>
            )}
          </div>
          <div className="my-2 border-t border-dashed border-separator" />
          <div className="flex flex-col gap-0.5">
            {c.lineas.map((l, i) => (
              <p key={i} className="flex justify-between gap-2">
                <span className="truncate">{l.texto}</span>
                <span>{fmtCRC(l.monto)}</span>
              </p>
            ))}
          </div>
          <div className="my-2 border-t border-dashed border-separator" />
          <div className="flex flex-col gap-0.5">
            <p className="flex justify-between font-bold">
              <span>TOTAL</span><span>{fmtCRC(c.total)}</span>
            </p>
            <p className="flex justify-between">
              <span>Pagado</span><span>{fmtCRC(c.pagado)}</span>
            </p>
            {c.saldo > 0 && (
              <p className="flex justify-between font-bold text-danger">
                <span>SALDO</span><span>{fmtCRC(c.saldo)}</span>
              </p>
            )}
            {c.metodo && (
              <p className="flex justify-between text-muted">
                <span>Método</span><span>{c.metodo}</span>
              </p>
            )}
          </div>
          <p className="mt-3 text-center text-muted">¡Gracias por su compra!</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="primary"
            className="flex-1 rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
            onPress={imprimir}
          >
            <Printer className="size-4" /> Imprimir
          </Button>
          {hrefWa && (
            <Button
              variant="secondary"
              className="flex-1 rounded-field"
              onPress={() => window.open(hrefWa, "_blank", "noopener")}
            >
              <WhatsAppIcon className="size-4 text-[#128C4B]" /> WhatsApp
            </Button>
          )}
        </div>
      </div>
    </FormModal>
  );
}
