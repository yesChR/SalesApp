"use client";

import {useActionState, useEffect} from "react";

import {Button, Input, Label, Modal, TextField, useOverlayState} from "@heroui/react";
import {Pencil} from "@gravity-ui/icons";

import type {ResidenciaModel} from "@/lib/generated/prisma/models";
import {actualizarResidencia} from "@/lib/services/residencias";

export function EditarResidenciaModal({residencia}: {residencia: ResidenciaModel}) {
  const modal = useOverlayState();
  const [state, formAction] = useActionState(
    actualizarResidencia.bind(null, residencia.idResidencia),
    undefined,
  );

  useEffect(() => {
    if (state?.ok) modal.close();
  }, [state]);

  return (
    <Modal>
      <Button variant="tertiary" isIconOnly size="sm" aria-label="Editar">
        <Pencil className="size-4" />
      </Button>
      <Modal.Backdrop isOpen={modal.isOpen} onOpenChange={modal.setOpen}>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[400px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Editar residencia</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <form action={formAction} className="flex flex-col gap-4">
                <TextField name="nombre" isRequired isInvalid={!!state?.error}>
                  <Label>Nombre</Label>
                  <Input defaultValue={residencia.nombre} />
                  {state?.error && <p className="mt-1 text-xs text-danger">{state.error}</p>}
                </TextField>
                <Button type="submit" variant="primary" className="rounded-field">
                  Guardar
                </Button>
              </form>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
