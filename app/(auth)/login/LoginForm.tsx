"use client";

import Link from "next/link";

import {useActionState} from "react";

import {Button, Input, Label, TextField} from "@heroui/react";

import {PasswordField} from "@/components/ui/PasswordField";
import {iniciarSesion} from "@/lib/services/auth";

export function LoginForm({recuperada}: {recuperada?: boolean}) {
  const [state, formAction, pending] = useActionState(iniciarSesion, undefined);

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold">Bienvenido de vuelta</h2>
        <p className="mt-1 text-sm text-muted">Entrá a tu cuenta</p>
      </div>
      <form action={formAction} className="flex flex-col gap-3">
        {recuperada && (
          <p className="rounded-field bg-success-soft px-3 py-2 text-center text-sm font-medium text-success">
            Contraseña actualizada — iniciá sesión con la nueva
          </p>
        )}
        <TextField name="correo" isRequired>
          <Label>Correo</Label>
          <Input type="email" placeholder="tucorreo@ejemplo.com" autoComplete="email" />
        </TextField>
        <PasswordField
          name="password"
          label="Contraseña"
          placeholder="••••••••"
          autoComplete="current-password"
          labelRight={
            <Link
              href="/recuperar"
              className="text-xs font-medium text-accent hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          }
        />
        {state?.error && <p className="text-sm text-danger">{state.error}</p>}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isPending={pending}
          className="mt-1 rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
        >
          Entrar
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        ¿No tenés cuenta?{" "}
        <Link href="/registro" className="font-medium text-accent">
          Registrate
        </Link>
      </p>
    </div>
  );
}
