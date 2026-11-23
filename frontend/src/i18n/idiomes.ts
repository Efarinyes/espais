/** Idiomes d’Espais (ADR 0028). El català és l’original i la referència de les traduccions. */
export type Idioma = "ca" | "es" | "en";

export const IDIOMES: readonly Idioma[] = ["ca", "es", "en"];
export const IDIOMA_PER_DEFECTE: Idioma = "ca";

export function esIdioma(valor: unknown): valor is Idioma {
  return typeof valor === "string" && (IDIOMES as readonly string[]).includes(valor);
}

export function idiomaOPerDefecte(valor: unknown): Idioma {
  return esIdioma(valor) ? valor : IDIOMA_PER_DEFECTE;
}

/** Etiqueta BCP 47 per a `Intl`. Els dies i les hores continuen a Europe/Madrid. */
const BCP47: Record<Idioma, string> = { ca: "ca-ES", es: "es-ES", en: "en-GB" };

export function bcp47(idioma: Idioma): string {
  return BCP47[idioma];
}

/** El nom de cada idioma, en el seu propi idioma: no depèn de l’idioma de la pantalla. */
export const NOM_IDIOMA: Record<Idioma, string> = {
  ca: "Català",
  es: "Español",
  en: "English",
};
