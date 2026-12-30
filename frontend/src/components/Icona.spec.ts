import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";

import Icona, { type NomIcona } from "./Icona.vue";

const noms: NomIcona[] = [
  "mes", "calendari", "graella", "llista", "edita", "estadistiques", "desa",
  "cancela", "tanca", "enrere", "endavant", "entra", "surt", "usuari",
  "convida", "correu", "campana", "marca", "descarrega", "sol", "lluna",
  "ajuda", "colors", "idioma", "espais", "rellotge", "comprova", "actualitza",
  "clau", "ull", "copia", "pausa", "repren",
];

describe("Icona", () => {
  it.each(noms)("%s és decorativa, no rep focus i hereta el color del control", (nom) => {
    const wrapper = mount(Icona, { props: { nom } });
    const svg = wrapper.get("svg");
    expect(svg.attributes()).toMatchObject({
      "aria-hidden": "true",
      focusable: "false",
      width: "18",
      height: "18",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
    });
    expect((svg.element as SVGElement).style.flex).toBe("0 0 auto");
    expect(svg.attributes("tabindex")).toBeUndefined();
    expect(svg.attributes("aria-label")).toBeUndefined();
    expect(wrapper.find("title, desc, text, image, use").exists()).toBe(false);
    expect(wrapper.text()).toBe("");
    expect(wrapper.get("path").attributes("d")).toBeTruthy();
    wrapper.unmount();
  });

  it("canvia el traç quan canvia nom sense afegir text accessible", async () => {
    const wrapper = mount(Icona, { props: { nom: "mes" } });
    const inicial = wrapper.get("path").attributes("d");
    await wrapper.setProps({ nom: "desa" });
    expect(wrapper.get("path").attributes("d")).not.toBe(inicial);
    expect(wrapper.get("svg").attributes("aria-hidden")).toBe("true");
    expect(wrapper.text()).toBe("");
    wrapper.unmount();
  });
});
