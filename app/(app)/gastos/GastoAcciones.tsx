"use client";

import {useActionState, useEffect} from "react";

import {Button, Link, useOverlayState} from "@heroui/react";
import {FileArrowUp, Paperclip, TrashBin} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import {ImagenLightbox} from "@/components/ui/ImagenLightbox";
import {adjuntarFacturaGasto, eliminarGasto, quitarFacturaGasto} from "@/lib/services/gastos";

export function GastoAcciones({
  gasto,
}: {
  gasto: {
    idGasto: string;
    categoria: string;
    archivo: {ruta: string; tipo: string | null} | null;
  };
}) {
  const facturaModal = useOverlayState();
  const [state, formAction, pending] = useActionState(
    adjuntarFacturaGasto.bind(null, gasto.idGasto),
    undefined,
  );

  useEffect(() => {
    if (state?.ok) facturaModal.close();
  }, [state]);

  const quitar = async () => {
    await quitarFacturaGasto(gasto.idGasto);
    facturaModal.close();
  };

  return (
    <div className="flex justify-center gap-1">
      <Button
        variant="tertiary"
        isIconOnly
        size="sm"
        aria-label="Factura"
        onPress={() => facturaModal.open()}
      >
        <Paperclip className="size-4" />
      </Button>
      <Button
        variant="danger-soft"
        isIconOnly
        size="sm"
        aria-label="Eliminar"
        onPress={() => eliminarGasto(gasto.idGasto)}
      >
        <TrashBin className="size-4" />
      </Button>

      <FormModal
        title="Factura del gasto"
        isOpen={facturaModal.isOpen}
        onOpenChange={facturaModal.setOpen}
      >
        <div className="flex flex-col gap-4">
          {gasto.archivo ? (
            gasto.archivo.tipo?.startsWith("image/") ? (
              <ImagenLightbox
                src={gasto.archivo.ruta}
                nombre={`Factura · ${gasto.categoria}`}
                className="w-full max-h-48 object-contain"
              />
            ) : (
              <Link
                href={gasto.archivo.ruta}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent"
              >
                <FileArrowUp className="size-4" />
                Ver PDF adjunto
              </Link>
            )
          ) : (
            <p className="text-sm text-muted">Este gasto no tiene factura adjunta.</p>
          )}

          <form action={formAction} className="flex flex-col gap-3">
            <input
              type="file"
              name="factura"
              accept="image/*,.pdf"
              required
              className="block w-full text-sm text-muted file:mr-3 file:rounded-field file:border-0 file:bg-default file:px-3 file:py-1.5 file:text-sm file:font-medium"
            />
            {state?.error && <p className="text-xs text-danger">{state.error}</p>}
            <div className="flex gap-2">
              <Button
                type="submit"
                variant="primary"
                isPending={pending}
                className="flex-1 rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
              >
                {gasto.archivo ? "Cambiar factura" : "Adjuntar factura"}
              </Button>
              {gasto.archivo && (
                <Button variant="danger-soft" onPress={quitar}>
                  Quitar
                </Button>
              )}
            </div>
          </form>
        </div>
      </FormModal>
    </div>
  );
}
