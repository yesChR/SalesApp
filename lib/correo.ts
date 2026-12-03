import nodemailer from "nodemailer";

export async function enviarCorreo({
  para,
  asunto,
  html,
}: {
  para: string;
  asunto: string;
  html: string;
}) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    throw new Error("SMTP_USER y SMTP_PASS no están configurados en .env");
  }
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {user, pass},
  });
  await transporter.sendMail({
    from: `SalesApp <${user}>`,
    to: para,
    subject: asunto,
    html,
  });
}
