import { beforeEach, describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";

import LandingPage from "./LandingPage.vue";

function muntar() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: LandingPage },
      { path: "/registre", component: { template: "<p>registre</p>" } },
      { path: "/iniciar-sessio", component: { template: "<p>inici</p>" } },
      { path: "/politica-de-cookies", component: { template: "<p>politica</p>" } },
    ],
  });
  return mount(LandingPage, { global: { plugins: [router] } });
}

describe("LandingPage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("no promet un avís immediat ni un bloqueig d’aforament", () => {
    const wrapper = muntar();
    expect(wrapper.text()).toContain("Mira les estadístiques de cada espai");
    expect(wrapper.text()).toContain("notificació del navegador");
    expect(wrapper.text()).toContain("avisa i igualment es pot desar");
    expect(wrapper.text()).not.toContain("ho veu a l’acte");
    expect(wrapper.text()).not.toContain("Anàlisi");
    expect(wrapper.text()).not.toContain("controlar");
    expect(wrapper.text()).not.toContain("Codi obert");
    expect(wrapper.text()).not.toContain("Sala gran");
  });

  it("enllaça registre i inici de sessió al hero i al tancament", () => {
    const wrapper = muntar();
    const hrefs = wrapper.findAll("a").map((a) => a.attributes("href"));
    expect(hrefs.filter((h) => h === "/registre").length).toBeGreaterThanOrEqual(2);
    expect(hrefs).toContain("/iniciar-sessio");
  });

  it("mostra l’avís de cookies amb enllaç a la política", () => {
    const avis = muntar().get("#nota-funcio");
    expect(avis.get("a").attributes("href")).toBe("/politica-de-cookies");
    expect(avis.get("button").text()).toBe("Tanca l’avís");
  });
});