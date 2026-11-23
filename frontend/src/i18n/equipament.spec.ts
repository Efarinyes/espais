import { afterEach, describe, expect, it } from "vitest";

import { setIdioma } from "./index";
import { traduirEquipament } from "./equipament";

const EXEMPLE = "Peses, Bicicletes, Màquines Rem, Matalassos, Pissarra";

describe("traduirEquipament", () => {
  afterEach(() => setIdioma("ca", { recordar: false }));

  it("en català deixa el text tal com l’ha escrit la persona", () => {
    expect(traduirEquipament(EXEMPLE, "ca")).toBe(EXEMPLE);
  });

  it("tradueix els termes habituals al castellà", () => {
    expect(traduirEquipament(EXEMPLE, "es")).toBe("Pesas, Bicicletas, Máquinas de remo, Colchonetas, Pizarra");
  });

  it("tradueix els termes habituals a l’anglès", () => {
    expect(traduirEquipament(EXEMPLE, "en")).toBe("Weights, Bikes, Rowing machines, Mats, Blackboard");
  });

  it("fa servir l’idioma de la pantalla per defecte", () => {
    setIdioma("en", { recordar: false });
    expect(traduirEquipament("Peses")).toBe("Weights");
  });

  it("reconeix un terme escrit en qualsevol dels tres idiomes", () => {
    expect(traduirEquipament("Pesas, Whiteboard", "ca")).toBe("Peses, Pissarra blanca");
    expect(traduirEquipament("Projector", "es")).toBe("Proyector");
  });

  it("deixa tal qual el que no és al diccionari i conserva la resta", () => {
    expect(traduirEquipament("Peses, Cavall de gimnàstica", "en")).toBe("Weights, Cavall de gimnàstica");
  });

  it("conserva les minúscules i separa per punt i coma o salt de línia", () => {
    expect(traduirEquipament("peses;bicicletes\nmatalassos", "es")).toBe("pesas; bicicletas\ncolchonetas");
  });

  it("tradueix «A i B» només si les dues parts són conegudes", () => {
    expect(traduirEquipament("Peses i bicicletes", "en")).toBe("Weights and bikes");
    expect(traduirEquipament("Peses i coses", "en")).toBe("Peses i coses");
  });

  it("un text buit continua buit", () => {
    expect(traduirEquipament("  ", "en")).toBe("");
  });
});
