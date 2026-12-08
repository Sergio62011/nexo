/// <reference types="vite/client" />

import { describe, expect, it } from "vitest";
import evidenciasMarkdown from "../docs/evidencias.md?raw";
import { revisarEntrega, type EvidenciaEntrega } from "../packages/dominio/revisarEntrega";

function evidenciasCompletas(): EvidenciaEntrega[] {
  return Array.from({ length: 29 }, (_, indice) => ({
    paso: indice + 1,
    ruta: `src/paso-${indice + 1}.ts`,
    simbolo: `simbolo${indice + 1}`,
    prueba: `prueba${indice + 1}`,
  }));
}

function leerEvidenciasDelIndice(): EvidenciaEntrega[] {
  return evidenciasMarkdown
    .split("\n")
    .filter((linea) => /^\|\s*\d+\s*\|/.test(linea))
    .map((linea) => {
      const [paso, ruta, simbolo, prueba] = linea
        .split("|")
        .slice(1, -1)
        .map((campo) => campo.trim());
      return { paso: Number(paso), ruta, simbolo, prueba };
    });
}

describe("revisarEntrega", () => {
  it("acepta 29 evidencias completas y únicas", () => {
    expect(revisarEntrega(evidenciasCompletas())).toEqual({ lista: true, faltantes: [] });
  });

  it("ordena los pasos sin evidencia y omite los campos vacíos", () => {
    const evidencias = evidenciasCompletas().filter((evidencia) => evidencia.paso !== 19);
    evidencias.push({ paso: 4, ruta: "  ", simbolo: "filtrarHeroes", prueba: "vitest" });

    expect(revisarEntrega(evidencias)).toEqual({ lista: false, faltantes: [4, 19] });
  });

  it("considera pendiente un paso duplicado", () => {
    const evidencias = evidenciasCompletas();
    evidencias.push({ ...evidencias[0] });

    expect(revisarEntrega(evidencias)).toEqual({ lista: false, faltantes: [1] });
  });

  it("ignora números fuera del rango 1 a 29", () => {
    const evidencias = [
      ...evidenciasCompletas(),
      { paso: 0, ruta: "x", simbolo: "x", prueba: "x" },
      { paso: 30, ruta: "x", simbolo: "x", prueba: "x" },
    ];

    expect(revisarEntrega(evidencias)).toEqual({ lista: true, faltantes: [] });
  });

  it("usa el índice docs/evidencias.md para detectar evidencias pendientes", () => {
    expect(revisarEntrega(leerEvidenciasDelIndice())).toEqual({
      lista: false,
      faltantes: [28],
    });
  });
});
