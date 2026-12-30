import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { h } from "vue";

import EnllacTutorial from "./EnllacTutorial.vue";
import Icona from "./Icona.vue";

describe("EnllacTutorial", () => {
  it("obre el tutorial públic en una pestanya nova sense substituir la pantalla actual", () => {
    const wrapper = mount(EnllacTutorial);
    const enllac = wrapper.get("a");
    expect(enllac.attributes("href")).toBe("/tutorial/");
    expect(enllac.attributes("target")).toBe("_blank");
    expect(enllac.attributes("rel")).toBe("noopener noreferrer");
    expect(enllac.text()).toBe("Tutorial");
    expect(enllac.attributes("aria-label")).toBe("Tutorial, s’obre en una pestanya nova");
    expect(enllac.findAll("svg")).toHaveLength(1);
    expect(enllac.get("svg").attributes("aria-hidden")).toBe("true");
    wrapper.unmount();
  });

  it("no duplica la icona quan el contingut del menú ja en porta una", () => {
    const wrapper = mount(EnllacTutorial, {
      slots: { default: () => [h(Icona, { nom: "ajuda" }), "Tutorial"] },
    });
    expect(wrapper.findAll("svg")).toHaveLength(1);
    expect(wrapper.get("a").text()).toBe("Tutorial");
    expect(wrapper.get("a").attributes("aria-label")).toBe("Tutorial, s’obre en una pestanya nova");
    wrapper.unmount();
  });
});
