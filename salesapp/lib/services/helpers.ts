export type CatalogoFormState = {error?: string; ok?: boolean} | undefined;

export function leerNombre(formData: FormData) {
  return String(formData.get("nombre") ?? "").trim();
}
