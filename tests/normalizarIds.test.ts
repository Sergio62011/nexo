import { describe, expect, it } from "vitest";
import { normalizarIds } from "../packages/dominio/normalizarIds";

describe("normalizarIds", () => {
  it("acepta enteros positivos y elimina duplicados conservando el orden", () => {
    expect(normalizarIds([2, "2", 0, -3, 1.5, true, 2, 9])).toEqual([2, 9]);
  });

  it("devuelve una lista vacía cuando la entrada no es un array", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds({ ids: [1] })).toEqual([]);
    expect(normalizarIds("[1,2]")).toEqual([]);
  });

  it("descarta cero, negativos, decimales, NaN e infinitos", () => {
    expect(normalizarIds([0, -1, 2.5, Number.NaN, Number.POSITIVE_INFINITY])).toEqual([]);
  });

  it("no modifica el array de entrada", () => {
    const entrada: unknown[] = [3, 3, "4", 7];
    const copia = [...entrada];

    expect(normalizarIds(entrada)).toEqual([3, 7]);
    expect(entrada).toEqual(copia);
  });
});
