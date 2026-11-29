export type CatalogoFormState = {error?: string; ok?: boolean} | undefined;

export function leerCampo(formData: FormData, campo: string) {
  return String(formData.get(campo) ?? "").trim();
}

export function leerNombre(formData: FormData) {
  return leerCampo(formData, "nombre");
}
