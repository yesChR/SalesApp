"use client";

import {Button} from "@heroui/react";
import {FileArrowDown} from "@gravity-ui/icons";

const escapar = (v: string | number | null | undefined) => {
  const s = String(v ?? "");
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function CsvButton({
  filename,
  headers,
  rows,
}: {
  filename: string;
  headers: string[];
  rows: (string | number | null | undefined)[][];
}) {
  const descargar = () => {
    const csv =
      "﻿" +
      [headers, ...rows].map((r) => r.map(escapar).join(";")).join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], {type: "text/csv;charset=utf-8"}),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button
      variant="tertiary"
      isIconOnly
      size="sm"
      aria-label="Descargar CSV"
      onPress={descargar}
    >
      <FileArrowDown className="size-4" />
    </Button>
  );
}
