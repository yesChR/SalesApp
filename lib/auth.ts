import {randomBytes, scryptSync, timingSafeEqual} from "node:crypto";

import {cookies} from "next/headers";
import {redirect} from "next/navigation";

import {prisma} from "@/lib/prisma";

export const SESSION_COOKIE = "salesapp_session";
const SESSION_DIAS = 30;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const calculado = scryptSync(password, salt, 64);
  const esperado = Buffer.from(hash, "hex");
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}

export async function crearSesion(idUsuario: string) {
  const token = randomBytes(32).toString("hex");
  const expiraEn = new Date(Date.now() + SESSION_DIAS * 24 * 60 * 60 * 1000);
  await prisma.sesion.create({data: {token, expiraEn, idUsuario}});
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiraEn,
    path: "/",
  });
}

export async function getUsuarioActual() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const sesion = await prisma.sesion.findUnique({
    where: {token},
    include: {usuario: {include: {emprendimiento: true}}},
  });
  if (!sesion) return null;
  if (sesion.expiraEn < new Date()) {
    await prisma.sesion.delete({where: {idSesion: sesion.idSesion}});
    return null;
  }
  return sesion.usuario;
}

export async function requireUsuario() {
  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");
  return usuario;
}

export async function cerrarSesionActual() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.sesion.deleteMany({where: {token}});
  }
  (await cookies()).delete(SESSION_COOKIE);
}
