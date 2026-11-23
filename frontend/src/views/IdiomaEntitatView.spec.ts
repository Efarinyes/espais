import { afterEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory, createRouter } from "vue-router";
import { flushPromises, mount } from "@vue/test-utils";

import { ApiError } from "../services/http";
import { setIdioma } from "../i18n";
import { identityApiKey, type IdentityApi, type SessioDto } from "../services/identitat";
import { useSessioStore } from "../stores/sessio";
import IdiomaEntitatView from "./IdiomaEntitatView.vue";

const sessioAnna: SessioDto = {
  token: "t",
  entity_id: "e1",
  user_id: "u1",
  role: "responsible",
  entity_name: "AAVV Barri A",
  user_name: "Anna",
  typology: "associació de veïns",
  locale: "ca",
};

function muntar(actualitzarIdioma: IdentityApi["actualitzarIdioma"]) {
  localStorage.clear();
  const pinia = createPinia();
  setActivePinia(pinia);
  const sessio = useSessioStore();
  sessio.iniciar(sessioAnna);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/entitat/idioma", name: "idioma-entitat", component: IdiomaEntitatView }],
  });
  const wrapper = mount(IdiomaEntitatView, {
    global: {
      plugins: [pinia, router],
      provide: { [identityApiKey as symbol]: { actualitzarIdioma } as IdentityApi },
    },
  });
  return { wrapper, sessio };
}

describe("IdiomaEntitatView", () => {
  afterEach(() => {
    localStorage.clear();
    setIdioma("ca", { recordar: false });
  });

  it("ofereix els tres idiomes amb el de l’entitat triat", () => {
    const { wrapper } = muntar(async (_t, locale) => ({ locale }));
    const opcions = wrapper.findAll("#idioma-entitat option").map((o) => o.text());
    expect(opcions).toEqual(["Català", "Español", "English"]);
    expect((wrapper.get("#idioma-entitat").element as HTMLSelectElement).value).toBe("ca");
  });

  it("desa l’idioma i tota la pantalla passa a l’idioma de l’entitat", async () => {
    const crides: string[] = [];
    const { wrapper, sessio } = muntar(async (_t, locale) => {
      crides.push(locale);
      return { locale };
    });
    await wrapper.get("#idioma-entitat").setValue("es");
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    expect(crides).toEqual(["es"]);
    expect(sessio.locale).toBe("es");
    expect(document.documentElement.lang).toBe("es");
    expect(wrapper.get("[role='status']").exists()).toBe(true);
  });

  it("mostra l’error de l’API i no canvia l’idioma", async () => {
    const { wrapper, sessio } = muntar(async () => {
      throw new ApiError("Només el responsable pot canviar l’idioma.", 403);
    });
    await wrapper.get("#idioma-entitat").setValue("en");
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    expect(wrapper.get("[role='alert']").text()).toContain("responsable");
    expect(sessio.locale).toBe("ca");
  });
});
