"use server";

import {randomUUID} from "node:crypto";

import {redirect} from "next/navigation";

import {cerrarSesionActual, crearSesion, hashPassword, verifyPassword} from "@/lib/auth";
import {prisma} from "@/lib/prisma";

type FormState = {error?: string} | undefined;

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function iniciarSesion(_prev: FormState, formData: FormData): Promise<FormState> {
  const correo = str(formData, "correo").toLowerCase();
  const password = str(formData, "password");
  if (!correo || !password) return {error: "Completá correo y contraseña"};

  const usuario = await prisma.usuario.findFirst({where: {correo}});
  if (!usuario?.passwordHash || !verifyPassword(password, usuario.passwordHash)) {
    return {error: "Correo o contraseña incorrectos"};
  }

  await crearSesion(usuario.idUsuario);
  redirect("/");
}

export async function registrar(_prev: FormState, formData: FormData): Promise<FormState> {
  const nombre = str(formData, "nombre");
  const correo = str(formData, "correo").toLowerCase();
  const password = str(formData, "password");
  const nombreEmprendimiento = str(formData, "nombreEmprendimiento");

  if (!nombre || !correo || !password || !nombreEmprendimiento) {
    return {error: "Todos los campos son obligatorios"};
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) {
    return {error: "El correo no es válido"};
  }
  if (password.length < 6) {
    return {error: "La contraseña debe tener al menos 6 caracteres"};
  }
  const existe = await prisma.usuario.findFirst({where: {correo}});
  if (existe) return {error: "Ya existe una cuenta con ese correo"};

  const usuario = await prisma.$transaction(async (tx) => {
    const emp = await tx.emprendimiento.create({data: {nombre: nombreEmprendimiento}});

    await tx.estadoCliente.create({data: {nombre: "Activo", idEmprendimiento: emp.idEmprendimiento}});
    await tx.tipoVenta.createMany({
      data: [
        {nombre: "En local", requiereDireccion: false, idEmprendimiento: emp.idEmprendimiento},
        {nombre: "A domicilio", requiereDireccion: true, idEmprendimiento: emp.idEmprendimiento},
      ],
    });
    await tx.metodoPago.createMany({
      data: [
        {nombre: "Efectivo", idEmprendimiento: emp.idEmprendimiento},
        {nombre: "SINPE Móvil", idEmprendimiento: emp.idEmprendimiento},
      ],
    });
    await tx.estadoPedido.createMany({
      data: [
        {nombre: "Pendiente", idEmprendimiento: emp.idEmprendimiento},
        {nombre: "Cancelado", idEmprendimiento: emp.idEmprendimiento},
      ],
    });

    return tx.usuario.create({
      data: {
        idAuth: randomUUID(),
        nombre,
        correo,
        passwordHash: hashPassword(password),
        idEmprendimiento: emp.idEmprendimiento,
      },
    });
  });

  await crearSesion(usuario.idUsuario);
  redirect("/");
}

export async function cerrarSesion() {
  await cerrarSesionActual();
  redirect("/login");
}
