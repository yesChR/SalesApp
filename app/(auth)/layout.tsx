import Image from "next/image";

import {AuthTabs} from "@/components/layout/AuthTabs";

export default function AuthLayout({children}: {children: React.ReactNode}) {
  return (
    <main className="flex min-h-screen">
      {/* PANEL DE MARCA */}
      <div className="relative hidden w-[42%] overflow-hidden md:flex md:flex-col md:justify-between bg-accent p-10 text-white">
        {/* textura muy sutil */}
        <div className="pointer-events-none absolute -right-32 -top-32 size-[26rem] rounded-full border-[40px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 size-[30rem] rounded-full border-[50px] border-white/5" />
        <div className="pointer-events-none absolute bottom-1/3 right-16 size-40 rounded-full bg-white/5 blur-2xl" />

        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/50">
            SalesApp
          </p>
        </div>

        <div className="relative flex flex-col gap-8">
          <div>
            <h1 className="text-3xl font-bold leading-tight">
              Tu negocio,
              <br />
              de un vistazo.
            </h1>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/60">
              Pedidos, sesiones de venta, cobros y reparto — todo en un solo lugar.
            </p>
          </div>
          <AuthTabs />
        </div>

        <p className="relative text-[11px] text-white/40">
          Mini ERP para pequeños empresarios
        </p>
      </div>

      {/* CONTENIDO */}
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10">
        <Image
          src="/logo.png"
          alt="SalesApp"
          width={200}
          height={190}
          className="h-auto w-48"
          priority
        />
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </main>
  );
}
