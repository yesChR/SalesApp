"use client";

import {useActionState, useEffect} from "react";

import {
  Button,
  Description,
  Dropdown,
  Input,
  Label,
  Separator,
  TextField,
  useOverlayState,
} from "@heroui/react";
import {EllipsisVertical, Pencil, Power, TrashBin} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import type {EstadoPedidoModel} from "@/lib/generated/prisma/models";
import {
  actualizarEstadoPedido,
  cambiarEstadoEstadoPedido,
  eliminarEstadoPedido,
} from "@/lib/services/estadoPedidos";

export function EstadoPedidoAcciones({estadoPedido}: {estadoPedido: EstadoPedidoModel}) {
  const editModal = useOverlayState();
  const [state, formAction] = useActionState(
    actualizarEstadoPedido.bind(null, estadoPedido.idEstadoPedido),
    undefined,
  );

  useEffect(() => {
    if (state?.ok) editModal.close();
  }, [state]);

  const onMenuAction = (key: React.Key) => {
    if (key === "editar") editModal.open();
    if (key === "estado") cambiarEstadoEstadoPedido(estadoPedido.idEstadoPedido, !estadoPedido.estado);
    if (key === "eliminar") eliminarEstadoPedido(estadoPedido.idEstadoPedido);
  };

  return (
    <div className="flex justify-center gap-1">
      <div className="hidden md:flex gap-1">
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label="Editar"
          onPress={() => editModal.open()}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          variant="tertiary"
          isIconOnly
          size="sm"
          aria-label={estadoPedido.estado ? "Desactivar" : "Activar"}
          onPress={() =>
            cambiarEstadoEstadoPedido(estadoPedido.idEstadoPedido, !estadoPedido.estado)
          }
        >
          <Power className="size-4" />
        </Button>
        <Button
          variant="danger-soft"
          isIconOnly
          size="sm"
          aria-label="Eliminar"
          onPress={() => eliminarEstadoPedido(estadoPedido.idEstadoPedido)}
        >
          <TrashBin className="size-4" />
        </Button>
      </div>

      <div className="md:hidden">
        <Dropdown>
          <Button isIconOnly aria-label="Acciones" variant="secondary" size="sm">
            <EllipsisVertical className="size-4" />
          </Button>
          <Dropdown.Popover>
            <Dropdown.Menu onAction={onMenuAction}>
              <Dropdown.Item id="editar" textValue="Editar">
                <div className="flex h-8 items-start justify-center pt-px">
                  <Pencil className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>Editar</Label>
                  <Description>Cambiar el nombre</Description>
                </div>
              </Dropdown.Item>
              <Dropdown.Item
                id="estado"
                textValue={estadoPedido.estado ? "Desactivar" : "Activar"}
              >
                <div className="flex h-8 items-start justify-center pt-px">
                  <Power className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>{estadoPedido.estado ? "Desactivar" : "Activar"}</Label>
                  <Description>
                    {estadoPedido.estado ? "Ocultar en formularios" : "Volver a mostrar"}
                  </Description>
                </div>
              </Dropdown.Item>
              <Separator />
              <Dropdown.Item id="eliminar" textValue="Eliminar" variant="danger">
                <div className="flex h-8 items-start justify-center pt-px">
                  <TrashBin className="size-4 shrink-0 text-danger" />
                </div>
                <div className="flex flex-col">
                  <Label>Eliminar</Label>
                  <Description>Borrar permanentemente</Description>
                </div>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>

      <FormModal
        title="Editar estado de pedido"
        isOpen={editModal.isOpen}
        onOpenChange={editModal.setOpen}
      >
        <form action={formAction} className="flex flex-col gap-4">
          <TextField name="nombre" isRequired isInvalid={!!state?.error} defaultValue={estadoPedido.nombre}>
            <Label>Nombre</Label>
            <Input />
            {state?.error && <p className="mt-1 text-xs text-danger">{state.error}</p>}
          </TextField>
          <Button type="submit" variant="primary" className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover">
            Guardar
          </Button>
        </form>
      </FormModal>
    </div>
  );
}
