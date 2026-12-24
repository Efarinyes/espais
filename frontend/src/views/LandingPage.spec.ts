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

  it("no repeteix registre ni inici de sessió al cos de la landing", () => {
    const wrapper = muntar();
    const hrefs = wrapper.findAll("a").map((a) => a.attributes("href"));
    expect(hrefs).not.toContain("/registre");
    expect(hrefs).not.toContain("/iniciar-sessio");
    expect(wrapper.text()).toContain("Dues feines, una entitat");
    expect(wrapper.text()).toContain("Comença per l’entitat");
  });

  it("enllaça el tutorial abans del registre", () => {
    const wrapper = muntar();
    const tutorial = wrapper.get('a[href="/tutorial/"]');
    expect(tutorial.text()).toBe("Obre el tutorial");
    expect(tutorial.attributes("target")).toBe("_blank");
    expect(tutorial.attributes("rel")).toBe("noopener noreferrer");
    expect(wrapper.findAll("a").map((a) => a.attributes("href"))).not.toContain("/registre");
  });

  it("mostra l’avís de cookies amb enllaç a la política", () => {
    const avis = muntar().get("#nota-funcio");
    expect(avis.get("a").attributes("href")).toBe("/politica-de-cookies");
    expect(avis.get("button").text()).toBe("Tanca l’avís");
  });
});