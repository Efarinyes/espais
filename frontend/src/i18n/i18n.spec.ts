import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { CATALEGS } from "./cataleg";
import { CLAU_IDIOMA, IDIOMES, NOM_IDIOMA, esIdioma, etiquetaLocale, idioma, idiomaOPerDefecte, setIdioma, t, tp } from "./index";

const PARAMETRES = /\{(\w+)\}/g;

function parametresDe(text: string): string[] {
  return [...text.matchAll(PARAMETRES)].map((m) => m[1] as string).sort();
}

describe("catàlegs", () => {
  const clausCa = Object.keys(CATALEGS.ca).sort();

  it.each(["es", "en"] as const)("%s té exactament les mateixes claus que el català", (codi) => {
    expect(Object.keys(CATALEGS[codi]).sort()).toEqual(clausCa);
  });

  it.each(IDIOMES)("%s no té cap text buit", (codi) => {
    const buits = Object.entries(CATALEGS[codi])
      .filter(([, valor]) => valor.trim() === "")
      .map(([clau]) => clau);
    expect(buits).toEqual([]);
  });

  it.each(["es", "en"] as const)("%s manté els mateixos {paràmetres} que el català", (codi) => {
    const diferents = clausCa.filter(
      (clau) =>
        JSON.stringify(parametresDe(CATALEGS[codi][clau as keyof typeof CATALEGS.ca])) !==
        JSON.stringify(parametresDe(CATALEGS.ca[clau as keyof typeof CATALEGS.ca])),
    );
    expect(diferents).toEqual([]);
  });

  it("cada plural té forma one i other", () => {
    for (const codi of IDIOMES) {
      for (const clau of Object.keys(CATALEGS[codi])) {
        if (clau.endsWith(".one")) {
          expect(CATALEGS[codi], clau).toHaveProperty(`${clau.slice(0, -4)}.other`);
        }
      }
    }
  });
});

describe("idiomes", () => {
  it("només accepta ca, es i en", () => {
    expect(IDIOMES).toEqual(["ca", "es", "en"]);
    expect(esIdioma("es")).toBe(true);
    expect(esIdioma("fr")).toBe(false);
    expect(esIdioma(undefined)).toBe(false);
    expect(idiomaOPerDefecte("fr")).toBe("ca");
    expect(idiomaOPerDefecte("en")).toBe("en");
    expect(NOM_IDIOMA.es).toBe("Español");
  });
});

describe("t i tp", () => {
  beforeEach(() => {
    localStorage.clear();
    setIdioma("ca", { recordar: false });
  });
  afterEach(() => {
    localStorage.clear();
    setIdioma("ca", { recordar: false });
  });

  it("tradueix i reacciona al canvi d’idioma", () => {
    expect(t("idioma.titol")).toBe("Tria l’idioma");
    setIdioma("es");
    expect(t("idioma.titol")).toBe("Elegir el idioma");
    setIdioma("en");
    expect(t("idioma.titol")).toBe("Choose the language");
    expect(idioma.value).toBe("en");
    expect(etiquetaLocale.value).toBe("en-GB");
  });

  it("substitueix paràmetres i deixa els que no hi són", () => {
    expect(t("menu.noLlegits", { n: 3 })).toContain("3");
    expect(t("menu.noLlegits")).toContain("{n}");
  });

  it("una clau desconeguda retorna la clau", () => {
    expect(t("clau.inexistent" as never)).toBe("clau.inexistent");
  });

  it("tp tria singular i plural i fa servir {n}", () => {
    expect(tp("analisi.anullades", 1)).toContain("1");
    expect(tp("analisi.anullades", 1)).not.toBe(tp("analisi.anullades", 2));
    expect(tp("analisi.nomReserves", 1)).toBe("reserva");
    expect(tp("analisi.nomReserves", 4)).toBe("reserves");
    setIdioma("en");
    expect(tp("analisi.nomReserves", 1)).toBe("booking");
    expect(tp("analisi.nomReserves", 4)).toBe("bookings");
  });

  it("recorda l’idioma, canvia <html lang> i ignora valors desconeguts", () => {
    setIdioma("es");
    expect(localStorage.getItem(CLAU_IDIOMA)).toBe("es");
    expect(document.documentElement.lang).toBe("es");
    setIdioma("fr");
    expect(idioma.value).toBe("es");
  });

  it("no recorda l’idioma amb recordar: false", () => {
    setIdioma("en", { recordar: false });
    expect(localStorage.getItem(CLAU_IDIOMA)).toBeNull();
    expect(idioma.value).toBe("en");
  });
});
