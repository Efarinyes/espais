import { beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { mount } from "@vue/test-utils";

import { setIdioma } from "../i18n";
import { useAparencaStore } from "../stores/aparenca";
import SelectorAparenca from "./SelectorAparenca.vue";

describe("SelectorAparenca", () => {
  beforeEach(() => {
    localStorage.clear();
    setIdioma("ca", { recordar: false });
    setActivePinia(createPinia());
    useAparencaStore().setMode("clar");
  });

  it("manté el grup i els noms dels botons amb icones decoratives", () => {
    const wrapper = mount(SelectorAparenca);
    expect(wrapper.get('[role="group"]').attributes("aria-label")).toBe("Mode de pantalla");
    expect(wrapper.findAll("button").map((boto) => boto.text())).toEqual(["Clar", "Fosc"]);
    for (const icona of wrapper.findAll("svg")) {
      expect(icona.attributes("aria-hidden")).toBe("true");
      expect(icona.attributes("focusable")).toBe("false");
    }
  });

  it("continua canviant el mode i l’estat premut", async () => {
    const wrapper = mount(SelectorAparenca);
    expect(wrapper.get("#mode-clar").attributes("aria-pressed")).toBe("true");
    await wrapper.get("#mode-fosc").trigger("click");
    expect(useAparencaStore().mode).toBe("fosc");
    expect(wrapper.get("#mode-fosc").attributes("aria-pressed")).toBe("true");
    expect(wrapper.get("#mode-clar").attributes("aria-pressed")).toBe("false");
    await wrapper.get("#mode-clar").trigger("click");
    expect(useAparencaStore().mode).toBe("clar");
    expect(wrapper.get("#mode-clar").attributes("aria-pressed")).toBe("true");
  });
});
