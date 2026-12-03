"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";

const TABS = [
  {href: "/login", label: "Iniciar sesión"},
  {href: "/registro", label: "Crear cuenta"},
];

export function AuthTabs() {
  const pathname = usePathname();
  return (
    <div className="flex flex-col gap-3">
      {TABS.map((t) => {
        const activo = pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`rounded-l-full py-2.5 pl-6 pr-4 text-sm font-medium transition-all ${
              activo
                ? "translate-x-2 bg-white text-[#1a2340] shadow-lg"
                : "text-white/60 hover:translate-x-1 hover:text-white"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
