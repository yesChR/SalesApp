"use client";

import Link from "next/link";

import {useActionState} from "react";

import {Button, Card, Input, Label, TextField} from "@heroui/react";

import {registrar} from "@/lib/services/auth";

export function RegistroForm() {
  const [state, formAction, pending] = useActionState(registrar, undefined);

  return (
    <Card>
      <Card.Header className="flex-col items-start gap-1">
        <Card.Title className="text-xl">Crear cuenta</Card.Title>
        <p className="text-sm text-muted">Registrá tu usuario y tu emprendimiento</p>
      </Card.Header>
      <Card.Content>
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
          <TextField name="password" isRequired>
            <Label>Contraseña</Label>
            <Input type="password" placeholder="Mínimo 6 caracteres" autoComplete="new-password" />
          </TextField>
          {state?.error && <p className="text-sm text-danger">{state.error}</p>}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isPending={pending}
            className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
          >
            Crear cuenta
          </Button>
        </form>
      </Card.Content>
      <Card.Footer className="justify-center">
        <p className="text-sm text-muted">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="font-medium text-accent">
            Iniciá sesión
          </Link>
        </p>
      </Card.Footer>
    </Card>
  );
}
