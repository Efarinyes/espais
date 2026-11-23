/** Suma dels àmbits de missatges. Afegir un àmbit nou: importar-lo aquí i a `AREES`. */
import type { Idioma } from "./idiomes";
import analisi from "./areas/analisi";
import avisos from "./areas/avisos";
import calendari from "./areas/calendari";
import comu from "./areas/comu";
import cookies from "./areas/cookies";
import entitat from "./areas/entitat";
import espais from "./areas/espais";
import inici from "./areas/inici";
import sessio from "./areas/sessio";

const AREES = [analisi, avisos, calendari, comu, cookies, entitat, espais, inici, sessio] as const;

type CatalegCa = typeof analisi.ca & typeof avisos.ca & typeof calendari.ca & typeof comu.ca & typeof cookies.ca & typeof entitat.ca & typeof espais.ca & typeof inici.ca & typeof sessio.ca;

export type MessageKey = keyof CatalegCa;

/** `clau` tal que existeix `clau.one`: els missatges amb plural. */
export type ClauPlural = MessageKey extends infer K ? (K extends `${infer B}.one` ? B : never) : never;

function fusiona(idioma: Idioma): Record<MessageKey, string> {
  return Object.assign({}, ...AREES.map((area) => area[idioma])) as Record<MessageKey, string>;
}

export const CATALEGS: Record<Idioma, Record<MessageKey, string>> = {
  ca: fusiona("ca"),
  es: fusiona("es"),
  en: fusiona("en"),
};
