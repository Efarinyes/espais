import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";

import { idioma, setIdioma } from "../i18n";
import type { SessioDto } from "../services/identitat";
import { useSessioStore } from "./sessio";

const dto: SessioDto = {
  token: "t",
  entity_id: "e1",
  user_id: "u1",
  role: "responsible",
  entity_name: "Entidad",
  user_name: "Ana",
  typology: null,
  locale: "es",
};

describe("sessió i idioma de l’entitat", () => {
  beforeEach(() => {
    localStorage.clear();
    setIdioma("ca", { recordar: false });
    setActivePinia(createPinia());
  });
  afterEach(() => {
    localStorage.clear();
    setIdioma("ca", { recordar: false });
  });

  it("en iniciar la sessió, tota la pantalla passa a l’idioma de l’entitat", () => {
    const sessio = useSessioStore();
    sessio.iniciar(dto);
    expect(sessio.locale).toBe("es");
    expect(idioma.value).toBe("es");
  });

  it("una entitat sense locale (resposta antiga) queda en català", () => {
    const sessio = useSessioStore();
    const { locale: _locale, ...antiga } = dto;
    sessio.iniciar(antiga);
    expect(sessio.locale).toBe("ca");
    expect(idioma.value).toBe("ca");
  });

  it("setLocale desa l’idioma i un valor desconegut cau al català", () => {
    const sessio = useSessioStore();
    sessio.iniciar(dto);
    sessio.setLocale("en");
    expect(JSON.parse(localStorage.getItem("espais.sessio") ?? "{}").locale).toBe("en");
    sessio.setLocale("xx");
    expect(sessio.locale).toBe("ca");
  });
});
