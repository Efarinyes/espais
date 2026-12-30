import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";

import LlistaReserves from "./LlistaReserves.vue";
import type { FilaReserva } from "../calendari";

const fila: FilaReserva = {
  id: "r1",
  data: "30 de desembre",
  espai: "Sala 1",
  interval: "10:00–11:00",
  propietat: "Teva",
  paper: "teva",
  obrible: true,
};

describe("LlistaReserves", () => {
  it("conserva el text dels controls i emet el mateix en clicar les icones decoratives", async () => {
    const wrapper = mount(LlistaReserves, {
      props: { files: [fila], periode: "Desembre", carregant: false, fallida: false },
    });
    const botons = wrapper.findAll("button");
    expect(botons.map((boto) => boto.text())).toEqual(["Anterior", "Següent", "Obre"]);
    for (const boto of botons) {
      expect(boto.attributes("aria-label")).toBeUndefined();
      expect(boto.get("svg").attributes("aria-hidden")).toBe("true");
      expect(boto.get("svg").attributes("focusable")).toBe("false");
      await boto.get("svg").trigger("click");
    }
    expect(wrapper.emitted("anterior")).toEqual([[]]);
    expect(wrapper.emitted("seguent")).toEqual([[]]);
    expect(wrapper.emitted("obrir")).toEqual([["r1"]]);
    wrapper.unmount();
  });

  it("no afegeix cap acció d’obrir a una reserva aliena no obrible", () => {
    const wrapper = mount(LlistaReserves, {
      props: {
        files: [{ ...fila, paper: "ocupada", obrible: false }],
        periode: "Desembre",
        carregant: false,
        fallida: false,
      },
    });
    expect(wrapper.findAll("button").map((boto) => boto.text())).toEqual(["Anterior", "Següent"]);
    expect(wrapper.emitted("obrir")).toBeUndefined();
    wrapper.unmount();
  });
});
