import { AppShell } from "@/components/layout/AppShell";
import { requireUsuario } from "@/lib/auth";

export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const usuario = await requireUsuario();

  return (
    <AppShell usuarioNombre={usuario.nombre} emprendimiento={usuario.emprendimiento.nombre}>
      {children}
    </AppShell>
  );
}
