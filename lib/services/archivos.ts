"use server";

import {randomUUID} from "crypto";
import {mkdir, unlink, writeFile} from "fs/promises";
import path from "path";

import {prisma} from "@/lib/prisma";

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_BYTES = 5 * 1024 * 1024;
const EXTENSIONES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
};

export async function guardarImagen(
  file: File,
): Promise<{idArchivo: string} | {error: string}> {
  const ext = EXTENSIONES[file.type];
  if (!ext) return {error: "Solo se permiten imágenes o PDF (jpg, png, webp, gif, pdf)"};
  if (file.size > MAX_BYTES) return {error: "La imagen no puede pesar más de 5 MB"};

  const nombre = `${randomUUID()}.${ext}`;
  await mkdir(UPLOADS_DIR, {recursive: true});
  await writeFile(path.join(UPLOADS_DIR, nombre), Buffer.from(await file.arrayBuffer()));

  const archivo = await prisma.archivo.create({
    data: {tipo: file.type, nombre: file.name, ruta: `/uploads/${nombre}`},
  });
  return {idArchivo: archivo.idArchivo};
}

export async function eliminarImagen(idArchivo: string | null | undefined) {
  if (!idArchivo) return;
  const archivo = await prisma.archivo.findUnique({where: {idArchivo}});
  if (!archivo) return;

  await prisma.archivo.delete({where: {idArchivo}});
  if (archivo.ruta) {
    await unlink(path.join(process.cwd(), "public", archivo.ruta)).catch(() => {});
  }
}
