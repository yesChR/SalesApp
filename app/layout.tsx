import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getUsuarioActual } from "@/lib/auth";
import { getEmprendimientoCached } from "@/lib/emprendimiento";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const instant = false;

export const metadata: Metadata = {
  title: "SalesApp",
  description: "Mini ERP para pequeños empresarios",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const usuario = await getUsuarioActual();
  const emprendimiento = usuario
    ? await getEmprendimientoCached(usuario.idEmprendimiento)
    : null;

  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={
        emprendimiento?.colorMarca
          ? ({ "--accent": emprendimiento.colorMarca } as React.CSSProperties)
          : undefined
      }
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
