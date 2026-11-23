/**
 * Un àmbit de missatges amb els tres idiomes junts. El català defineix les claus; castellà i
 * anglès han de tenir exactament les mateixes (ho comprova el compilador i el test del catàleg).
 */
export type Missatges<C extends Record<string, string>> = {
  ca: C;
  es: Record<keyof C, string>;
  en: Record<keyof C, string>;
};

export function definirMissatges<const C extends Record<string, string>>(
  missatges: Missatges<C>,
): Missatges<C> {
  return missatges;
}
