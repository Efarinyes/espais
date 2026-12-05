import { describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory, createRouter } from "vue-router";
import { flushPromises, mount } from "@vue/test-utils";

import type { SessioDto } from "../services/identitat";
import { espaisApiKey, type EspaisApi } from "../services/espais";
import { finestresPerDefecte } from "../disponibilitat";
import { useSessioStore } from "../stores/sessio";
import IniciView from "./IniciView.vue";

const apiBuit: EspaisApi = {
  llistar: async () => [],
  obtenir: async () => ({
    id: "s1",
    entity_id: "e1",
    name: "Sala 1",
    capacity: 10,
    equipment: null,
    active: true,
    windows: finestresPerDefecte(),
  }),
  crear: async () => ({
    id: "s1",
    entity_id: "e1",
    name: "Sala 1",
    capacity: 10,
    equipment: null,
    active: true,
    windows: finestresPerDefecte(),
  }),
  actualitzar: async () => ({
    id: "s1",
    entity_id: "e1",
    name: "Sala 1",
    capacity: 10,
    equipment: null,
    active: true,
    windows: finestresPerDefecte(),
  }),
};

const sessioAnna: SessioDto = {
  token: "t",
  entity_id: "e1",
  user_id: "u1",
  role: "responsible",
  entity_name: "AAVV Barri A",
  user_name: "Anna",
  typology: "associació de veïns",
};

function muntar(dto?: SessioDto, api: EspaisApi = apiBuit) {
  localStorage.clear();
  const pinia = createPinia();
  setActivePinia(pinia);
  if (dto) {
    useSessioStore().iniciar(dto);
  }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", name: "inici", component: IniciView },
      { path: "/registre", name: "registre", component: { template: "<div />" } },
      { path: "/iniciar-sessio", name: "iniciar-sessio", component: { template: "<div />" } },
      { path: "/espais/nou", name: "espai-nou", component: { template: "<div />" } },
      { path: "/coordinadors/convidar", name: "convidar-coordinador", component: { template: "<div />" } },
      { path: "/espais/:id", name: "espai-editar", component: { template: "<div />" } },
      { path: "/espais", name: "espais", component: { template: "<div>tauler-espais</div>" } },
      { path: "/calendari", name: "calendari", component: { template: "<div />" } },
      { path: "/analisi", name: "analisi", component: { template: "<div />" } },
      { path: "/politica-de-cookies", name: "politica-cookies", component: { template: "<p>politica</p>" } },
    ],
  });
  const wrapper = mount(IniciView, {
    global: {
      plugins: [pinia, router],
      provide: { [espaisApiKey as symbol]: api },
    },
  });
  return { wrapper, router };
}

describe("IniciView", () => {
  it("mostra la landing amb rols i passos, sense repetir els accessos de la capçalera", () => {
    const { wrapper } = muntar();
    expect(wrapper.text()).toContain("Qui té la sala, a quina hora, qui vindrà?");
    expect(wrapper.text()).toContain("Gestionar un col·lectiu és molt més que tenir un grup de xat");
    expect(wrapper.text()).toContain("app interna");
    expect(wrapper.text()).not.toContain("gratuïta");
    expect(wrapper.text()).not.toContain("Sense cobrament");
    expect(wrapper.get("#com-funciona").text()).toBe("Com funciona");
    expect(wrapper.text()).toContain("Dues feines, una entitat");
    expect(wrapper.text()).toContain("Defineix els espais");
    expect(wrapper.text()).toContain("Reserva al calendari");
    expect(wrapper.text()).toContain("Governa i avisa");
    expect(wrapper.text()).toContain("Mira les estadístiques de cada espai");
    expect(wrapper.text()).toContain("notificació del navegador");
    expect(wrapper.find("a[href='/registre']").exists()).toBe(false);
    expect(wrapper.find("a[href='/iniciar-sessio']").exists()).toBe(false);
    expect(wrapper.get(".landing-hero img").attributes("src")).toBe("/landing/hero.jpg");
    expect(wrapper.findAll(".landing-hero img")).toHaveLength(4);
    expect(wrapper.text()).toContain("Atura el fons");
    expect(wrapper.find("nav[aria-label='Prova de foto del hero']").exists()).toBe(false);
  });

  it("envia el responsable al tauler d’espais", async () => {
    const { wrapper, router } = muntar(sessioAnna);
    await flushPromises();
    expect(router.currentRoute.value.name).toBe("espais");
    expect(wrapper.text()).not.toContain("Tria els colors");
    expect(wrapper.text()).not.toContain("Convida coordinadors");
  });

  it("amb una sessió desada i sense confirmar no mostra ni la landing ni el nom de l’entitat", () => {
    localStorage.setItem(
      "espais.sessio",
      JSON.stringify({
        token: "tok",
        entityId: "e1",
        entityName: "AAVV Barri A",
        userName: "Anna",
        role: "responsible",
        typology: null,
        palette: "mar-cel",
      }),
    );
    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/", name: "inici", component: IniciView }],
    });
    const wrapper = mount(IniciView, { global: { plugins: [pinia, router] } });
    expect(wrapper.text()).toContain("No s’ha pogut verificar la sessió");
    expect(wrapper.text()).not.toContain("AAVV Barri A");
    expect(wrapper.text()).not.toContain("Qui té la sala");
    expect(router.currentRoute.value.name).not.toBe("espais");
  });

  it("envia el coordinador al tauler d’espais", async () => {
    const { wrapper, router } = muntar({ ...sessioAnna, role: "coordinator", user_name: "Carla" });
    await flushPromises();
    expect(router.currentRoute.value.name).toBe("espais");
    expect(wrapper.text()).not.toContain("Els vostres espais");
    expect(wrapper.text()).not.toContain("Hola, Carla");
  });
});
