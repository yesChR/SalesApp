"use server";

import {randomUUID} from "node:crypto";

import {cookies} from "next/headers";
import {redirect} from "next/navigation";

import {
  cerrarSesionActual,
  crearSesion,
  getUsuarioActual,
  hashPassword,
  SESSION_COOKIE,
  validarPassword,
  verifyPassword,
} from "@/lib/auth";
import {enviarCorreo} from "@/lib/correo";
import {prisma} from "@/lib/prisma";

type FormState = {error?: string; ok?: boolean; correo?: string} | undefined;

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
  const errorPassword = validarPassword(password);
  if (errorPassword) return {error: errorPassword};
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

export async function solicitarCodigo(_prev: FormState, formData: FormData): Promise<FormState> {
  const correo = str(formData, "correo").toLowerCase();
  if (!correo) return {error: "Ingresá tu correo"};

  const usuario = await prisma.usuario.findFirst({where: {correo}});
  if (!usuario) return {error: "No existe una cuenta con ese correo"};

  const codigo = String(Math.floor(100000 + Math.random() * 900000));
  const expiraEn = new Date(Date.now() + 15 * 60 * 1000);
  await prisma.$transaction([
    prisma.codigoRecuperacion.updateMany({
      where: {correo, usado: false},
      data: {usado: true},
    }),
    prisma.codigoRecuperacion.create({data: {correo, codigo, expiraEn}}),
  ]);

  try {
    await enviarCorreo({
      para: correo,
      asunto: "Tu código de recuperación — SalesApp",
      html: `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:40px 16px">
    <tr><td align="center">
      <table width="440" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(47,74,212,.08)">
        <tr>
          <td style="background:#2f4ad4;padding:24px 32px">
            <span style="color:#ffffff;font-size:20px;font-weight:800;letter-spacing:3px">SALESAPP</span>
          </td>
        </tr>
        <tr>
          <td style="padding:32px">
            <h1 style="margin:0 0 4px;font-size:20px;font-weight:700;color:#1a1a2e">Recuperar contraseña</h1>
            <p style="margin:0 0 24px;font-size:14px;color:#6b7280;line-height:1.6">
              Hola <b style="color:#1a1a2e">${usuario.nombre}</b>, usá este código para cambiar tu contraseña:
            </p>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td align="center" style="background:#eef2ff;border:1px solid #dbe3ff;border-radius:12px;padding:24px 0">
                  <span style="font-size:38px;font-weight:800;letter-spacing:10px;color:#2f4ad4">${codigo}</span>
                </td>
              </tr>
            </table>
            <p style="margin:20px 0 0;font-size:13px;color:#6b7280;line-height:1.6">
              El código vence en <b>15 minutos</b>.<br>
              Si no pediste este cambio, podés ignorar este correo — tu contraseña no se modifica.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 32px;border-top:1px solid #eef0f6">
            <p style="margin:0;font-size:11px;color:#9ca3af">
              SalesApp · Mini ERP para pequeños empresarios
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    });
  } catch {
    return {error: "No se pudo enviar el correo. Revisá la configuración SMTP"};
  }
  return {ok: true, correo} as FormState;
}

export async function restablecerPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const correo = str(formData, "correo").toLowerCase();
  const codigo = str(formData, "codigo");
  const password = str(formData, "password");
  const confirmar = str(formData, "confirmar");

  if (!correo || !codigo || !password || !confirmar) {
    return {error: "Todos los campos son obligatorios"};
  }
  const errorPassword = validarPassword(password);
  if (errorPassword) return {error: errorPassword};
  if (password !== confirmar) {
    return {error: "Las contraseñas no coinciden"};
  }

  const registro = await prisma.codigoRecuperacion.findFirst({
    where: {correo, usado: false},
    orderBy: {creadoEn: "desc"},
  });
  if (!registro || registro.codigo !== codigo || registro.expiraEn < new Date()) {
    return {error: "Código inválido o vencido — pedí uno nuevo"};
  }

  const usuario = await prisma.usuario.findFirst({where: {correo}});
  if (!usuario) return {error: "No existe una cuenta con ese correo"};

  await prisma.$transaction([
    prisma.codigoRecuperacion.update({
      where: {idCodigo: registro.idCodigo},
      data: {usado: true},
    }),
    prisma.usuario.update({
      where: {idUsuario: usuario.idUsuario},
      data: {passwordHash: hashPassword(password)},
    }),
    prisma.sesion.deleteMany({where: {idUsuario: usuario.idUsuario}}),
  ]);
  redirect("/login?recuperada=1");
}

export async function cambiarPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const actual = str(formData, "actual");
  const password = str(formData, "password");
  const confirmar = str(formData, "confirmar");

  if (!actual || !password || !confirmar) {
    return {error: "Todos los campos son obligatorios"};
  }
  const errorPassword = validarPassword(password);
  if (errorPassword) return {error: errorPassword};
  if (password !== confirmar) {
    return {error: "Las contraseñas no coinciden"};
  }

  const usuario = await getUsuarioActual();
  if (!usuario) redirect("/login");
  if (!usuario.passwordHash || !verifyPassword(actual, usuario.passwordHash)) {
    return {error: "La contraseña actual es incorrecta"};
  }

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await prisma.$transaction([
    prisma.usuario.update({
      where: {idUsuario: usuario.idUsuario},
      data: {passwordHash: hashPassword(password)},
    }),
    prisma.sesion.deleteMany({
      where: {idUsuario: usuario.idUsuario, token: {not: token}},
    }),
  ]);
  return {ok: true};
}

export async function cerrarSesion() {
  await cerrarSesionActual();
  redirect("/login");
}
