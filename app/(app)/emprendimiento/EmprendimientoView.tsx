"use client";

import {useState, useTransition} from "react";

import {Button, Card, ColorSwatchPicker, parseColor} from "@heroui/react";

import {PageBreadcrumbs} from "@/components/ui/PageBreadcrumbs";
import {guardarColorMarca} from "@/lib/services/emprendimientos";

const COLORES = [
  "#F43F5E",
  "#F97316",
  "#EAB308",
  "#84CC16",
  "#10B981",
  "#06B6D4",
  "#3B82F6",
  "#8B5CF6",
  "#D946EF",
];

export function EmprendimientoView({
  idEmprendimiento,
  nombre,
  colorMarca,
}: {
  idEmprendimiento: string;
  nombre: string;
  colorMarca: string | null;
}) {
  const [color, setColor] = useState(colorMarca ?? "#3B82F6");
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  const guardar = () =>
    startTransition(async () => {
      const res = await guardarColorMarca(idEmprendimiento, color);
      setError(res?.error);
      setGuardado(Boolean(res?.ok));
    });

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <PageBreadcrumbs
        items={[{label: "Inicio", href: "/"}, {label: "Mi emprendimiento"}]}
      />

      <Card className="p-4">
        <h1 className="text-lg font-semibold">{nombre}</h1>

        <div className="mt-4 flex flex-col gap-2">
          <p className="text-sm font-medium">Color de marca</p>
          <p className="text-sm text-muted">
            Se aplica a la barra superior, los botones y los acentos de toda la app.
          </p>
          <ColorSwatchPicker
            size="lg"
            value={parseColor(color)}
            onChange={(c) => {
              setColor(c.toString("hex"));
              setGuardado(false);
            }}
          >
            {COLORES.map((c) => (
              <ColorSwatchPicker.Item key={c} color={c}>
                <ColorSwatchPicker.Swatch />
                <ColorSwatchPicker.Indicator />
              </ColorSwatchPicker.Item>
            ))}
          </ColorSwatchPicker>

          <div className="mt-2 flex items-center gap-3">
            <Button
              variant="primary"
              onPress={guardar}
              isDisabled={pending}
              className="rounded-field bg-accent text-accent-foreground hover:bg-accent-hover"
            >
              Guardar color
            </Button>
            {guardado && <span className="text-sm text-accent">Color aplicado</span>}
            {error && <span className="text-sm text-danger">{error}</span>}
          </div>
        </div>
      </Card>
    </div>
  );
}
