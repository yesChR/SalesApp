"use client";

import Link from "next/link";

import {useActionState} from "react";

import {Button, Input, Label, TextField} from "@heroui/react";

import {PasswordField} from "@/components/ui/PasswordField";
import {registrar} from "@/lib/services/auth";

export function RegistroForm() {
  const [state, formAction, pending] = useActionState(registrar, undefined);

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold">Crear cuenta</h2>
        <p className="mt-1 text-sm text-muted">
          Registrá tu usuario y tu emprendimiento
        </p>
      </div>
      <form action={formAction} className="flex flex-col gap-3">
        <TextField name="nombreEmprendimiento" isRequired>
          <Label>Nombre del emprendimiento</Label>
          <Input placeholder="Ventas de tamales" />
        </TextField>
        <TextField name="nombre" isRequired>
          <Label>Tu nombre</Label>
          <Input placeholder="María Chinchilla" autoComplete="name" />
        </TextField>
        <TextField name="correo" isRequired>
          <Label>Correo</Label>
          <Input type="email" placeholder="tucorreo@ejemplo.com" autoComplete="email" />
        </TextField>
        <PasswordField
          name="password"
          label="Contraseña"
          placeholder="Mínimo 8 caracteres, letras y números"
          autoComplete="new-password"
        />
        {state?.error && <p className="text-sm text-danger">{state.error}</p>}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isPending={pending}
          className="mt-1 rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
        >
          Crear cuenta
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        ¿Ya tenés cuenta?{" "}
        <Link href="/login" className="font-medium text-accent">
          Iniciá sesión
        </Link>
      </p>
    </div>
  );
}
