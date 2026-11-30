"use client";

import {Link, Modal, useOverlayState} from "@heroui/react";
import {ArrowDownToLine} from "@gravity-ui/icons";

export function ImagenLightbox({
  src,
  nombre,
  className = "size-10",
}: {
  src: string;
  nombre: string;
  className?: string;
}) {
  const modal = useOverlayState();
  const extension = src.split(".").pop();

  return (
    <>
      <button type="button" onClick={() => modal.open()} className="cursor-zoom-in">
        <img src={src} alt={nombre} className={`${className} rounded-lg object-cover`} />
      </button>

      <Modal>
        <Modal.Backdrop isOpen={modal.isOpen} onOpenChange={modal.setOpen}>
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-[560px]">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>{nombre}</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <div className="flex flex-col gap-4">
                  <img
                    src={src}
                    alt={nombre}
                    className="max-h-[70vh] w-full rounded-lg object-contain"
                  />
                  <Link
                    href={src}
                    download={`${nombre}.${extension}`}
                    className="flex w-full items-center justify-center gap-2 rounded-field bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
                  >
                    <ArrowDownToLine className="size-4" />
                    Descargar imagen
                  </Link>
                </div>
              </Modal.Body>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}
