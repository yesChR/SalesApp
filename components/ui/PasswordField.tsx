"use client";

import {useState, type ReactNode} from "react";

import {Eye, EyeSlash} from "@gravity-ui/icons";
import {InputGroup, Label, TextField} from "@heroui/react";

export function PasswordField({
  name,
  label,
  labelRight,
  placeholder,
  autoComplete,
}: {
  name: string;
  label: string;
  labelRight?: ReactNode;
  placeholder?: string;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField name={name} isRequired>
      {labelRight ? (
        <div className="flex items-center justify-between">
          <Label>{label}</Label>
          {labelRight}
        </div>
      ) : (
        <Label>{label}</Label>
      )}
      <InputGroup>
        <InputGroup.Input
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <InputGroup.Suffix>
          <button
            type="button"
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            onClick={() => setVisible((v) => !v)}
            className="grid size-7 place-items-center rounded-full text-muted transition-colors hover:bg-default hover:text-foreground"
          >
            {visible ? <EyeSlash className="size-4" /> : <Eye className="size-4" />}
          </button>
        </InputGroup.Suffix>
      </InputGroup>
    </TextField>
  );
}
