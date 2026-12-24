import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";

import EnllacTutorial from "./EnllacTutorial.vue";

describe("EnllacTutorial", () => {
  it("obre el tutorial públic en una pestanya nova sense substituir la pantalla actual", () => {
    const wrapper = mount(EnllacTutorial);
    const enllac = wrapper.get("a");
    expect(enllac.attributes("href")).toBe("/tutorial/");
    expect(enllac.attributes("target")).toBe("_blank");
    expect(enllac.attributes("rel")).toBe("noopener noreferrer");
    expect(enllac.text()).toBe("Tutorial");
    expect(enllac.attributes("aria-label")).toBe("Tutorial, s’obre en una pestanya nova");
  });
});
