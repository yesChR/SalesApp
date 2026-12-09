"use client";

import {useActionState, useEffect, useRef} from "react";

import {Button} from "@heroui/react";

import {FormModal} from "@/components/ui/FormModal";
import {PasswordField} from "@/components/ui/PasswordField";
import {cambiarPassword} from "@/lib/services/auth";

export function CambiarPasswordModal({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const [state, formAction, pending] = useActionState(cambiarPassword, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <FormModal title="Cambiar contraseña" isOpen={isOpen} onOpenChange={onOpenChange}>
      <form ref={formRef} action={formAction} className="flex flex-col gap-3">
        <PasswordField
          name="actual"
          label="Contraseña actual"
          placeholder="••••••••"
          autoComplete="current-password"
        />
        <PasswordField
          name="password"
          label="Nueva contraseña"
          placeholder="Mínimo 8 caracteres, letras y números"
          autoComplete="new-password"
        />
        <PasswordField
          name="confirmar"
          label="Confirmar contraseña"
          placeholder="Repetí la nueva contraseña"
          autoComplete="new-password"
        />
        {state?.error && <p className="text-sm text-danger">{state.error}</p>}
        {state?.ok && (
          <p className="rounded-field bg-success-soft px-3 py-2 text-sm font-medium text-success">
            Contraseña actualizada correctamente
          </p>
        )}
        <Button
          type="submit"
          variant="primary"
          isPending={pending}
          className="mt-1 rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
        >
          Guardar contraseña
        </Button>
      </form>
    </FormModal>
  );
}
