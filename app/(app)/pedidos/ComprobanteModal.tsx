"use client";

import {useState} from "react";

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

type LineaOp = {
  kind: "center" | "row" | "dash" | "gap";
  a?: string;
  b?: string;
  bold?: boolean;
};

function opsDeComprobante(c: ReturnType<typeof datosComprobante>): LineaOp[] {
  return [
    {kind: "center", a: c.negocio, bold: true},
    {kind: "center", a: "Comprobante de pedido"},
    {kind: "gap"},
    {kind: "row", a: "Pedido", b: `#${c.numero}`},
    {kind: "row", a: "Fecha", b: c.fecha},
    {kind: "row", a: "Sesión", b: c.sesion},
    {kind: "row", a: "Cliente", b: c.cliente},
    ...(c.entrega ? [{kind: "row" as const, a: "Entrega", b: c.entrega}] : []),
    {kind: "dash"},
    ...c.lineas.map(
      (l): LineaOp => ({kind: "row", a: l.texto, b: fmtCRC(l.monto)}),
    ),
    {kind: "dash"},
    {kind: "row", a: "TOTAL", b: fmtCRC(c.total), bold: true},
    {kind: "row", a: "Pagado", b: fmtCRC(c.pagado)},
    ...(c.saldo > 0
      ? [{kind: "row" as const, a: "SALDO", b: fmtCRC(c.saldo), bold: true}]
      : []),
    ...(c.metodo ? [{kind: "row" as const, a: "Método", b: c.metodo}] : []),
    {kind: "gap"},
    {kind: "center", a: "¡Gracias por su compra!"},
  ];
}

function comprobantePng(c: ReturnType<typeof datosComprobante>): Promise<Blob> {
  const W = 420;
  const pad = 24;
  const lh = 20;
  const gapH = 14;
  const dashH = 16;
  const ops = opsDeComprobante(c);
  const H =
    pad * 2 +
    ops.reduce(
      (h, o) => h + (o.kind === "gap" ? gapH : o.kind === "dash" ? dashH : lh),
      0,
    ) +
    6;

  const canvas = document.createElement("canvas");
  const escala = 2;
  canvas.width = W * escala;
  canvas.height = H * escala;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(escala, escala);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#111111";
  ctx.textBaseline = "top";

  let y = pad;
  for (const op of ops) {
    if (op.kind === "gap") {
      y += gapH;
      continue;
    }
    if (op.kind === "dash") {
      ctx.strokeStyle = "#111111";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pad, y + dashH / 2);
      ctx.lineTo(W - pad, y + dashH / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      y += dashH;
      continue;
    }
    ctx.font = `${op.bold ? "bold " : ""}${op.bold && op.kind === "center" ? 16 : 13}px "Courier New", monospace`;
    if (op.kind === "center") {
      ctx.textAlign = "center";
      ctx.fillText(op.a ?? "", W / 2, y);
    } else {
      ctx.textAlign = "left";
      let texto = op.a ?? "";
      const maxIzq = W - pad * 2 - 110;
      while (ctx.measureText(texto).width > maxIzq && texto.length > 4) {
        texto = `${texto.slice(0, -2)}…`;
      }
      ctx.fillText(texto, pad, y);
      ctx.textAlign = "right";
      ctx.fillText(op.b ?? "", W - pad, y);
    }
    y += lh;
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("sin blob"))), "image/png"),
  );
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
  const [waEstado, setWaEstado] = useState<
    "copiado" | "descargado" | "error" | null
  >(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const imprimir = () => {
    const w = window.open("", "_blank", "width=360,height=560");
    if (!w) return;
    w.document.write(htmlImpresion(c));
    w.document.close();
  };

  const enviarImagen = async () => {
    setEnviando(true);
    setWaEstado(null);
    try {
      const blob = await comprobantePng(c);
      const file = new File([blob], `comprobante-${c.numero}.png`, {
        type: "image/png",
      });
      if (navigator.canShare?.({files: [file]})) {
        await navigator.share({files: [file], title: `Comprobante ${c.numero}`});
      } else {
        setPreviewUrl(URL.createObjectURL(blob));
        let copiado = false;
        try {
          await navigator.clipboard.write([
            new ClipboardItem({"image/png": blob}),
          ]);
          copiado = true;
        } catch {
          copiado = false;
        }
        setWaEstado(copiado ? "copiado" : "descargado");
        const link = waLink(pedido.cliente.celular, "");
        if (link) window.open(link, "_blank", "noopener");
      }
    } catch {
      setWaEstado("error");
    }
    setEnviando(false);
  };

  const descargarPng = async () => {
    const blob = await comprobantePng(c);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `comprobante-${c.numero}.png`;
    a.click();
    URL.revokeObjectURL(url);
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
          <Button
            variant="secondary"
            className="flex-1 rounded-field"
            onPress={enviarImagen}
            isPending={enviando}
          >
            <WhatsAppIcon className="size-4 text-[#128C4B]" /> Enviar imagen
          </Button>
        </div>
        {previewUrl && (
          <div className="flex flex-col gap-2 rounded-xl border border-separator p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt={`Comprobante ${c.numero}`}
              className="mx-auto w-full max-w-56 rounded-lg shadow-sm"
            />
            {waEstado === "copiado" && (
              <p className="text-center text-xs text-muted">
                Imagen copiada — pegala en el chat que se abrió (Ctrl+V).{" "}
                <button
                  type="button"
                  onClick={descargarPng}
                  className="font-medium text-accent underline underline-offset-2"
                >
                  o descargala
                </button>
              </p>
            )}
            {waEstado === "descargado" && (
              <p className="text-center text-xs text-muted">
                Tu navegador no permite copiar imágenes.{" "}
                <button
                  type="button"
                  onClick={descargarPng}
                  className="font-medium text-accent underline underline-offset-2"
                >
                  Descargá el PNG
                </button>{" "}
                y adjuntalo en el chat.
              </p>
            )}
          </div>
        )}
        {waEstado === "error" && (
          <p className="text-xs text-danger">
            No se pudo generar la imagen. Probá con Imprimir.
          </p>
        )}
      </div>
    </FormModal>
  );
}
