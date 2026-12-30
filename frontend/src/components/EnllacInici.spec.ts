import { afterEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory, createRouter } from "vue-router";
import { mount } from "@vue/test-utils";

import { setIdioma } from "../i18n";
import type { SessioDto } from "../services/identitat";
import { useSessioStore } from "../stores/sessio";
import EnllacInici from "./EnllacInici.vue";

const sessioResp: SessioDto = {
  token: "t",
  entity_id: "e1",
  user_id: "u1",
  role: "responsible",
  entity_name: "AAVV Barri A",
  user_name: "Anna",
  typology: "associació de veïns",
};

function muntar(dto?: SessioDto, peu = false) {
  localStorage.clear();
  const pinia = createPinia();
  setActivePinia(pinia);
  if (dto) {
    useSessioStore().iniciar(dto);
  }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", name: "inici", component: { template: "<div />" } },
      { path: "/espais", name: "espais", component: { template: "<div />" } },
    ],
  });
  return mount(EnllacInici, {
    props: { peu },
    attrs: { class: "classe-de-qui-ho-fa-servir" },
    global: { plugins: [pinia, router] },
  });
}

describe("EnllacInici", () => {
  afterEach(() => setIdioma("ca", { recordar: false }));

  it("sense sessió porta a la landing", () => {
    expect(muntar().get("a").attributes("href")).toBe("/");
  });

  it.each(["responsible", "coordinator"])("amb sessió de %s porta a /espais", (role) => {
    expect(muntar({ ...sessioResp, role }).get("a").attributes("href")).toBe("/espais");
  });

  it("és un sol enllaç amb la marca vectorial en color i negativa", () => {
    const wrapper = muntar();
    expect(wrapper.findAll("a")).toHaveLength(1);
    expect(wrapper.findAll("img").map((logo) => logo.attributes("src"))).toEqual([
      "/marca/espais-logotip.svg",
      "/marca/espais-logotip-blanc.svg",
    ]);
    expect(wrapper.get("a").attributes("aria-label")).toBe("Espais, ves a l’inici");
  });

  it("les dues variants mantenen la proporció del wordmark i són decoratives", () => {
    for (const logo of muntar().findAll("img")) {
      expect(logo.attributes("width")).toBe("166");
      expect(logo.attributes("height")).toBe("49");
      expect(logo.attributes("alt")).toBe("");
      expect(logo.attributes("src")).not.toMatch(/^data:/);
    }
  });

  it("identifica el fons invers del peu sense canviar l’enllaç ni el nom accessible", () => {
    const wrapper = muntar(sessioResp, true);
    expect(wrapper.get("a").classes()).toContain("enllac-inici--peu");
    expect(wrapper.get("a").attributes("href")).toBe("/espais");
    expect(wrapper.get("a").attributes("aria-label")).toBe("Espais, ves a l’inici");
  });

  it("el nom accessible diu on porta, en els tres idiomes, i comença pel nom de la marca", () => {
    const noms = {
      ca: "Espais, ves a l’inici",
      es: "Espais, ir al inicio",
      en: "Espais, go to the home page",
    } as const;
    for (const codi of ["ca", "es", "en"] as const) {
      setIdioma(codi, { recordar: false });
      const nom = muntar().get("a").attributes("aria-label");
      expect(nom).toBe(noms[codi]);
      expect(nom?.startsWith("Espais")).toBe(true);
    }
  });

  it("deixa que qui l’utilitza en posi l’aspecte", () => {
    expect(muntar().get("a").classes()).toContain("classe-de-qui-ho-fa-servir");
  });
});
