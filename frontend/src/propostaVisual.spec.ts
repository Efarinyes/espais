import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { compileStyle, parse } from "@vue/compiler-sfc";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");

describe("contracte de la proposta visual", () => {
  it("deriva les superfícies decoratives dels tokens, sense selectors de revisió del DOM", () => {
    const proposta = css.slice(css.indexOf("/* Proposta visual adoptada"));
    expect(proposta).toContain("--ev-line: color-mix(in srgb, var(--color-base-content)");
    expect(proposta).toContain("--ev-blue-soft: color-mix(in srgb, var(--color-primary)");
    expect(proposta).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(proposta).not.toContain("#app >");
    expect(proposta).not.toContain(":has(");
  });

  it("conserva la vora i el focus accessibles dels camps i els colors de sala", () => {
    expect(css).toContain("border-color: var(--color-base-300)");
    expect(css).toContain("outline: 2px solid var(--color-heading)");
    const proposta = css.slice(css.indexOf("/* Proposta visual adoptada"));
    expect(proposta).not.toContain("--sx-color-primary:");
    expect(proposta).not.toContain(".reserva-ocupada");
    expect(proposta).not.toContain(".reserva-propia");
  });

  it("manté els controls tàctils i permet que els botons creixin amb la traducció", () => {
    const proposta = css.slice(css.indexOf("/* Proposta visual adoptada"));
    expect(proposta).toContain("min-height: 2.75rem");
    expect(proposta).toContain("height: auto");
    expect(proposta).toContain("white-space: normal");
    expect(proposta).toContain("font-size: 1rem");
  });

  it("la variant negativa del logotip no aplica display al document sencer en fosc", () => {
    const filename = resolve(process.cwd(), "src/components/EnllacInici.vue");
    const { descriptor } = parse(readFileSync(filename, "utf8"));
    const resultat = compileStyle({
      filename,
      source: descriptor.styles[0].content,
      scoped: true,
      id: "data-v-marca-test",
    });
    expect(resultat.errors).toEqual([]);
    expect(resultat.code).not.toMatch(/\[data-theme\$=["']?-dark["']?\]\s*\{/);
    expect(resultat.code).toContain('[data-theme$="-dark"] .enllac-inici__marca--color');
  });
});
