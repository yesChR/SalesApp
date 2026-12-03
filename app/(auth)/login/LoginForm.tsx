"use client";

import Link from "next/link";

import {useActionState} from "react";

import {Button, Card, Input, Label, TextField} from "@heroui/react";

import {iniciarSesion} from "@/lib/services/auth";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(iniciarSesion, undefined);

  return (
    <Card>
      <Card.Header className="flex-col items-start gap-1">
        <Card.Title className="text-xl">Iniciar sesión</Card.Title>
        <p className="text-sm text-muted">Entrá a tu cuenta de SalesApp</p>
      </Card.Header>
      <Card.Content>
        <form action={formAction} className="flex flex-col gap-3">
          <TextField name="correo" isRequired>
            <Label>Correo</Label>
            <Input type="email" placeholder="tucorreo@ejemplo.com" autoComplete="email" />
          </TextField>
          <TextField name="password" isRequired>
            <Label>Contraseña</Label>
            <Input type="password" placeholder="••••••••" autoComplete="current-password" />
          </TextField>
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isPending={pending}
            className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
          >
            Entrar
          </Button>
        </form>
      </Card.Content>
      <Card.Footer className="justify-center">
        <p className="text-sm text-muted">
          ¿No tenés cuenta?{" "}
          <Link href="/registro" className="font-medium text-accent">
            Registrate
          </Link>
        </p>
      </Card.Footer>
    </Card>
  );
}
