"use client";

import Link from "next/link";

import {useActionState, useEffect, useState} from "react";

import {Button, Input, Label, TextField} from "@heroui/react";

import {PasswordField} from "@/components/ui/PasswordField";
import {restablecerPassword, solicitarCodigo} from "@/lib/services/auth";

export function RecuperarForm() {
  const [paso, setPaso] = useState<"correo" | "codigo">("correo");
  const [correo, setCorreo] = useState("");

  const [state1, action1, pending1] = useActionState(solicitarCodigo, undefined);
  const [state2, action2, pending2] = useActionState(restablecerPassword, undefined);

  useEffect(() => {
    if (state1?.ok && state1.correo) {
      setCorreo(state1.correo);
      setPaso("codigo");
    }
  }, [state1]);

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold">Recuperar contraseña</h2>
        <p className="mt-1 text-sm text-muted">
          {paso === "correo"
            ? "Te enviamos un código de verificación a tu correo"
            : `Ingresá el código que enviamos a ${correo}`}
        </p>
      </div>

      {paso === "correo" ? (
        <form action={action1} className="flex flex-col gap-3">
          <TextField name="correo" isRequired>
            <Label>Correo</Label>
            <Input type="email" placeholder="tucorreo@ejemplo.com" autoComplete="email" />
          </TextField>
          {state1?.error && <p className="text-sm text-danger">{state1.error}</p>}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isPending={pending1}
            className="mt-1 rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
          >
            Enviar código
          </Button>
        </form>
      ) : (
        <form action={action2} className="flex flex-col gap-3">
          <input type="hidden" name="correo" value={correo} />
          <TextField name="codigo" isRequired>
            <Label>Código de 6 dígitos</Label>
            <Input
              placeholder="123456"
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
            />
          </TextField>
          <PasswordField
            name="password"
            label="Nueva contraseña"
            placeholder="Mínimo 8 caracteres, letras y números"
            autoComplete="new-password"
          />
          <PasswordField
            name="confirmar"
            label="Confirmar contraseña"
            placeholder="Repetí la contraseña"
            autoComplete="new-password"
          />
          {state2?.error && <p className="text-sm text-danger">{state2.error}</p>}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isPending={pending2}
            className="mt-1 rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
          >
            Cambiar contraseña
          </Button>
          <button
            type="button"
            onClick={() => setPaso("correo")}
            className="text-center text-xs font-medium text-accent hover:underline"
          >
            ¿No llegó? Pedir otro código
          </button>
        </form>
      )}

      <p className="text-center text-sm text-muted">
        ¿Ya la recordaste?{" "}
        <Link href="/login" className="font-medium text-accent">
          Iniciá sesión
        </Link>
      </p>
    </div>
  );
}
