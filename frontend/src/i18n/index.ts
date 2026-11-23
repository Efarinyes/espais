/**
 * Internacionalització d’Espais (ADR 0028). Sense dependències: la CSP de l’ADR 0015 no admet
 * `unsafe-eval`, i els missatges són cadenes amb `{paràmetres}`.
 *
 * L’idioma és el de l’entitat. Abans d’entrar (landing, login, alta, recuperació) es fa servir
 * l’últim idioma d’entitat recordat en aquest navegador, o el català.
 */
import { computed, ref } from "vue";

import { CATALEGS, type ClauPlural, type MessageKey } from "./cataleg";
import { bcp47, esIdioma, IDIOMA_PER_DEFECTE, type Idioma } from "./idiomes";

export type { Idioma } from "./idiomes";
export { IDIOMES, NOM_IDIOMA, esIdioma, idiomaOPerDefecte } from "./idiomes";
export type { MessageKey } from "./cataleg";

export const CLAU_IDIOMA = "espais.idioma";

type Parametres = Record<string, string | number>;

function llegirRecordat(): Idioma {
  try {
    const desat = localStorage.getItem(CLAU_IDIOMA);
    return esIdioma(desat) ? desat : IDIOMA_PER_DEFECTE;
  } catch {
    return IDIOMA_PER_DEFECTE;
  }
}

const actual = ref<Idioma>(llegirRecordat());

function aplicaALaPagina(valor: Idioma) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = valor;
  }
}
aplicaALaPagina(actual.value);

/** L’idioma de la pantalla. Reactiu. */
export const idioma = computed(() => actual.value);

/** L’etiqueta per a `Intl.DateTimeFormat`, `toLocaleString`… */
export const etiquetaLocale = computed(() => bcp47(actual.value));

/**
 * Canvia l’idioma de la pantalla. Un valor desconegut es descarta.
 * Per defecte també el recorda per a les pantalles públiques d’aquest navegador.
 */
export function setIdioma(valor: string, opcions: { recordar?: boolean } = {}): void {
  if (!esIdioma(valor)) {
    return;
  }
  actual.value = valor;
  aplicaALaPagina(valor);
  if (opcions.recordar !== false) {
    try {
      localStorage.setItem(CLAU_IDIOMA, valor);
    } catch {
      /* sense emmagatzematge: l’idioma només dura aquesta visita */
    }
  }
}

function interpola(plantilla: string, parametres?: Parametres): string {
  if (!parametres) {
    return plantilla;
  }
  return plantilla.replace(/\{(\w+)\}/g, (original, nom: string) =>
    nom in parametres ? String(parametres[nom]) : original,
  );
}

function cercaPlantilla(clau: string): string {
  const dic: Record<string, string> = CATALEGS[actual.value];
  return dic[clau] ?? CATALEGS[IDIOMA_PER_DEFECTE][clau as MessageKey] ?? clau;
}

/** El text de `clau` en l’idioma actual, amb els paràmetres `{nom}` substituïts. */
export function t(clau: MessageKey, parametres?: Parametres): string {
  return interpola(cercaPlantilla(clau), parametres);
}

/**
 * Plural: tria `clau.one` o `clau.other` segons les regles de l’idioma actual. El nombre també
 * és el paràmetre `{n}`.
 */
export function tp(clau: ClauPlural, n: number, parametres?: Parametres): string {
  const categoria = new Intl.PluralRules(bcp47(actual.value)).select(n);
  const dic: Record<string, string> = CATALEGS[actual.value];
  const concreta = dic[`${clau}.${categoria}`] !== undefined ? `${clau}.${categoria}` : `${clau}.other`;
  return interpola(cercaPlantilla(concreta), { n, ...parametres });
}
