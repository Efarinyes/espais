import { afterEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory, createRouter } from "vue-router";
import { mount } from "@vue/test-utils";

import App from "./App.vue";
import { disparadorCalendariKey } from "./calendariLive";
import { setIdioma } from "./i18n";
import { avisosApiKey, type AvisosApi } from "./services/avisos";
import { useSessioStore } from "./stores/sessio";
import type { SessioDto } from "./services/identitat";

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
      { path: "/registre", name: "registre", component: { template: "<div />" } },
      { path: "/iniciar-sessio", name: "iniciar-sessio", component: { template: "<div />" } },
      { path: "/espais", name: "espais", component: { template: "<div />" } },
      { path: "/calendari", name: "calendari", component: { template: "<div />" } },
      { path: "/avisos", name: "avisos", component: { template: "<div />" } },
      { path: "/analisi", name: "analisi", component: { template: "<div />" } },
      { path: "/coordinadors/convidar", name: "convidar-coordinador", component: { template: "<div />" } },
      { path: "/politica-de-cookies", name: "politica-cookies", component: { template: "<div />" } },
    ],
  });
  const avisosApi: AvisosApi = {
    llistar: async () => [],
    marcarLlegit: async (_token, id) => ({
      id,
      type: "reservation_cancelled",
      reservation_id: "r1",
      entity_name: "AAVV Barri A",
      space_name: "Sala 1",
      starts_at: "2026-09-08T08:00:00Z",
      ends_at: "2026-09-08T09:00:00Z",
      new_starts_at: null,
      new_ends_at: null,
      responsible_name: "Anna",
      reason: null,
      read_at: "2026-09-08T11:00:00Z",
      created_at: "2026-09-08T10:00:00Z",
    }),
    arxivar: async () => undefined,
  };
  return mount(App, {
    global: {
      plugins: [pinia, router],
      provide: {
        [avisosApiKey as symbol]: avisosApi,
        [disparadorCalendariKey as symbol]: { iniciar: () => () => undefined },
      },
    },
  });
}

describe("App", () => {
  afterEach(() => setIdioma("ca", { recordar: false }));

  it("amb sessió el capçal té el logo, el tutorial i el mode", () => {
    const wrapper = muntar(sessioResp);
    const capcal = wrapper.get("header");
    expect(capcal.get("a[aria-label='Espais, ves a l’inici']").findAll("img")).toHaveLength(2);
    expect(wrapper.get("[aria-label='Mode de pantalla']").element.parentElement?.className).not.toContain(
      "max-lg:hidden",
    );
    expect(capcal.text()).toContain("Clar");
    expect(capcal.text()).toContain("Fosc");
    expect(capcal.get("a[href='/tutorial/']").attributes("target")).toBe("_blank");
    expect(capcal.text()).not.toContain("Menú");
    expect(capcal.text()).not.toContain("Administració de");
    expect(capcal.text()).not.toContain("Coordinador");
    expect(capcal.text()).not.toContain("Calendari");
    expect(capcal.text()).not.toContain("Surt");
    expect(wrapper.find("nav[aria-label='Principal']").exists()).toBe(false);
    expect(wrapper.get("footer").text()).toContain("Eduard Farinyes");
    expect(wrapper.get("footer").text()).not.toContain("Codi obert");
    expect(wrapper.get("footer").text()).not.toContain("ús intern");
    expect(wrapper.get("footer").text()).not.toContain("gratuït");
  });

  it("el coordinador tampoc té insígnia ni menú al capçal", () => {
    const wrapper = muntar({ ...sessioResp, role: "coordinator", user_name: "Carla" });
    const capcal = wrapper.get("header");
    expect(capcal.text()).not.toContain("Coordinador");
    expect(capcal.text()).not.toContain("Responsable");
    expect(capcal.text()).not.toContain("Menú");
    expect(capcal.text()).not.toContain("Avisos");
    expect(wrapper.find("nav[aria-label='Principal']").exists()).toBe(false);
  });

  it("no mostra rol sense sessió i posa l’accés al capçal", () => {
    const wrapper = muntar();
    expect(wrapper.text()).not.toContain("Responsable");
    expect(wrapper.text()).not.toContain("Coordinador");
    expect(wrapper.find("nav[aria-label='Principal']").exists()).toBe(false);
    const acces = wrapper.get("nav[aria-label='Accés']");
    expect(acces.get("a[href='/iniciar-sessio']").text()).toContain("Inicia sessió");
    expect(acces.get("a[href='/registre']").text()).toContain("Registra l’entitat");
    expect(wrapper.get("header a[href='/tutorial/']").attributes("target")).toBe("_blank");
    expect(wrapper.get("header a[href='/tutorial/']").attributes("rel")).toBe("noopener noreferrer");
    expect(wrapper.get("footer").text()).toContain("Política de cookies");
    expect(wrapper.get("footer a[href='/tutorial/']").attributes("target")).toBe("_blank");
    expect(wrapper.get("footer p").text()).toMatch(/^© \d{4} Eduard Farinyes$/);
    expect(wrapper.get("footer a[href='/politica-de-cookies']").text()).toBe("Política de cookies");
  });

  it("el peu ja no diu «codi obert» ni «ús intern» en cap idioma i conserva l’autor i la política", () => {
    const retirat = /codi obert|código abierto|open source|ús intern|uso interno|internal use/i;
    const politica = { ca: "Política de cookies", es: "Política de cookies", en: "Cookie policy" } as const;
    for (const codi of ["ca", "es", "en"] as const) {
      setIdioma(codi, { recordar: false });
      const peu = muntar().get("footer");
      expect(peu.text(), codi).not.toMatch(retirat);
      expect(peu.get("p").text(), codi).toMatch(/^© \d{4} Eduard Farinyes$/);
      expect(peu.get("a[href='/politica-de-cookies']").text(), codi).toBe(politica[codi]);
    }
  });

  it("el logo del capçal i el del peu porten a la pàgina principal, sense sessió i amb sessió", () => {
    const sense = muntar();
    expect(sense.findAll("header a[href='/']")).toHaveLength(1);
    expect(sense.get("header a[href='/'] img").attributes("src")).toBe("/marca/espais-logotip.svg");
    expect(sense.get("header a[href='/']").attributes("aria-label")).toBe("Espais, ves a l’inici");
    expect(sense.findAll("footer a[href='/']")).toHaveLength(1);
    expect(sense.get("footer a[href='/'] img").attributes("src")).toBe("/marca/espais-logotip.svg");

    const amb = muntar(sessioResp);
    expect(amb.findAll("header a[href='/espais']")).toHaveLength(1);
    expect(amb.get("header a[href='/espais'] img").attributes("src")).toBe("/marca/espais-logotip.svg");
    expect(amb.findAll("footer a[href='/espais']")).toHaveLength(1);
    expect(amb.get("footer a[href='/espais'] img").attributes("src")).toBe("/marca/espais-logotip.svg");
  });

  it("el logo té nom accessible en els tres idiomes, al capçal i al peu", () => {
    const noms = { ca: "Espais, ves a l’inici", es: "Espais, ir al inicio", en: "Espais, go to the home page" } as const;
    for (const codi of ["ca", "es", "en"] as const) {
      setIdioma(codi, { recordar: false });
      const wrapper = muntar();
      expect(wrapper.get("header a[href='/']").attributes("aria-label"), codi).toBe(noms[codi]);
      expect(wrapper.get("footer a[href='/']").attributes("aria-label"), codi).toBe(noms[codi]);
    }
  });

  it("el peu es diferencia del contingut amb el parell neutral del tema, no amb un color propi", () => {
    const peu = muntar().get("footer");
    expect(peu.classes()).toEqual(expect.arrayContaining(["bg-neutral", "text-neutral-content"]));
    expect(peu.classes()).not.toContain("bg-base-100");
  });

  it("mostra Clar i Fosc al capçal, sense paleta", () => {
    const wrapper = muntar();
    expect(wrapper.get("[aria-label='Mode de pantalla']").element.parentElement?.className).toContain(
      "max-lg:hidden",
    );
    expect(wrapper.get("[aria-label='Mode de pantalla']").text()).toContain("Clar");
    expect(wrapper.get("[aria-label='Mode de pantalla']").text()).toContain("Fosc");
    expect(wrapper.find("#mode-clar").exists()).toBe(true);
    expect(wrapper.find("#mode-fosc").exists()).toBe(true);
    expect(wrapper.find("#paleta-aparenca").exists()).toBe(false);
    expect(wrapper.find("#paleta-entitat").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("Aparença");
    expect(wrapper.get("header").text()).not.toContain("Mar i cel");
  });
});
