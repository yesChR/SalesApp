export function waLink(
  celular: string | null | undefined,
  texto: string,
): string | null {
  if (!celular) return null;
  const digits = celular.replace(/\D/g, "");
  if (!digits) return null;
  const numero = digits.length === 8 ? `506${digits}` : digits;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
