"use client";

import {useActionState, useEffect} from "react";

import {
  Button,
  Description,
  Dropdown,
  Input,
  Label,
  ListBox,
  Select,
  Separator,
  TextField,
  useOverlayState,
} from "@heroui/react";
import {EllipsisVertical, Pencil, Power, TrashBin} from "@gravity-ui/icons";

import {FormModal} from "@/components/ui/FormModal";
import type {ClienteModel, ResidenciaModel} from "@/lib/generated/prisma/models";
import {
  actualizarCliente,
  cambiarEstadoCliente,
  eliminarCliente,
} from "@/lib/services/clientes";

export type ClienteConResidencia = ClienteModel & {
  residencia: ResidenciaModel | null;
};

export function ClienteAcciones({
  cliente,
  residencias,
}: {
  cliente: ClienteConResidencia;
  residencias: ResidenciaModel[];
}) {
  const editModal = useOverlayState();
  const [state, formAction] = useActionState(
    actualizarCliente.bind(null, cliente.idCliente),
    undefined,
  );

  useEffect(() => {
    if (state?.ok) editModal.close();
  }, [state]);

  const onMenuAction = (key: React.Key) => {
    if (key === "editar") editModal.open();
    if (key === "estado") cambiarEstadoCliente(cliente.idCliente, !cliente.estado);
    if (key === "eliminar") eliminarCliente(cliente.idCliente);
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
          aria-label={cliente.estado ? "Desactivar" : "Activar"}
          onPress={() => cambiarEstadoCliente(cliente.idCliente, !cliente.estado)}
        >
          <Power className="size-4" />
        </Button>
        <Button
          variant="danger-soft"
          isIconOnly
          size="sm"
          aria-label="Eliminar"
          onPress={() => eliminarCliente(cliente.idCliente)}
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
                  <Description>Cambiar los datos del cliente</Description>
                </div>
              </Dropdown.Item>
              <Dropdown.Item
                id="estado"
                textValue={cliente.estado ? "Desactivar" : "Activar"}
              >
                <div className="flex h-8 items-start justify-center pt-px">
                  <Power className="size-4 shrink-0 text-muted" />
                </div>
                <div className="flex flex-col">
                  <Label>{cliente.estado ? "Desactivar" : "Activar"}</Label>
                  <Description>
                    {cliente.estado ? "Ocultar en formularios" : "Volver a mostrar"}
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
        title="Editar cliente"
        isOpen={editModal.isOpen}
        onOpenChange={editModal.setOpen}
      >
        <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField name="nombre" isRequired defaultValue={cliente.nombre}>
            <Label>Nombre</Label>
            <Input />
          </TextField>
          <TextField name="apellido" defaultValue={cliente.apellido ?? ""}>
            <Label>Apellido</Label>
            <Input />
          </TextField>
          <TextField name="celular" defaultValue={cliente.celular ?? ""}>
            <Label>Celular</Label>
            <Input />
          </TextField>
          <TextField name="sinpe" defaultValue={cliente.sinpe ?? ""}>
            <Label>SINPE Móvil</Label>
            <Input />
          </TextField>
          <Select
            name="idResidencia"
            placeholder="Seleccionar lugar de venta"
            defaultSelectedKey={cliente.idResidencia ?? undefined}
            className="sm:col-span-2"
          >
            <Label>Lugar de venta</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {residencias.map((r) => (
                  <ListBox.Item key={r.idResidencia} id={r.idResidencia} textValue={r.nombre}>
                    {r.nombre}
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover w-full">
              Guardar
            </Button>
          </div>
          {state?.error && <p className="text-xs text-danger sm:col-span-2">{state.error}</p>}
        </form>
      </FormModal>
    </div>
  );
}
