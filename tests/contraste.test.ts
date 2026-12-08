import { describe, expect, it } from "vitest";
import { cumpleAA, contraste, luminancia } from "../packages/estilos/contraste";

describe("contraste de la paleta NEXO", () => {
  it("calcula la luminancia relativa de negro y blanco", () => {
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#ffffff")).toBe(1);
  });

  it("devuelve 21 para negro sobre blanco en cualquier orden", () => {
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
  });

  it("calcula el contraste lima sobre el fondo de NEXO", () => {
    expect(contraste("#c9ee85", "#0c181a")).toBe(13.82);
  });

  it("mantiene contraste AA para textos sobre superficies y textos sobre acentos", () => {
    const superficie = "#142426";
    const fondo = "#0c181a";
    const texto = "#eef1e8";
    const textoSuave = "#c0d0c6";
    const textoTenue = "#a4b5b3";
    const textoSobreAcento = "#142320";
    const lima = "#c9ee85";
    const oro = "#dfc48a";

    expect(cumpleAA(texto, superficie)).toBe(true);
    expect(cumpleAA(textoSuave, superficie)).toBe(true);
    expect(cumpleAA(textoTenue, superficie)).toBe(true);
    expect(cumpleAA(lima, fondo)).toBe(true);
    expect(cumpleAA(textoSobreAcento, lima)).toBe(true);
    expect(cumpleAA(textoSobreAcento, oro)).toBe(true);
  });

  it("distingue el umbral de texto normal y grande", () => {
    expect(contraste("#777777", "#ffffff")).toBe(4.48);
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it("rechaza colores hexadecimales inválidos", () => {
    for (const color of ["red", "#fff", "#12345g", "#12345678", "123456"]) {
      expect(() => luminancia(color)).toThrow("Color hexadecimal inválido");
      expect(() => contraste(color, "#ffffff")).toThrow("Color hexadecimal inválido");
    }
  });

  it("confirma que el borde suave no tiene contraste suficiente para los campos", () => {
    expect(contraste("#304243", "#0c181a")).toBe(1.71);
    expect(contraste("#6d897a", "#0c181a")).toBeGreaterThan(3);
  });
});
