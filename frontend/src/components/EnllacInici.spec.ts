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

function muntar(dto?: SessioDto) {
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

  it("és un sol enllaç que mostra el logo i el nom", () => {
    const wrapper = muntar();
    expect(wrapper.findAll("a")).toHaveLength(1);
    expect(wrapper.text()).toBe("Espais");
    const logo = wrapper.get("a img");
    expect(logo.attributes("src")).toBe("/icon.svg");
  });

  it("el logo és quadrat i decoratiu: el nom de l’enllaç el dona el text, no la imatge", () => {
    const logo = muntar().get("img");
    expect(logo.attributes("width")).toBe(logo.attributes("height"));
    expect(logo.attributes("alt")).toBe("");
  });

  it("el nom accessible diu on porta, en els tres idiomes, i comença pel text visible", () => {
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
