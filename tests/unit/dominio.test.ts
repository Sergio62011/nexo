import { describe, expect, it } from "vitest";
import { serializarFiltros } from "../../packages/dominio/filtros";
import { filtrarHeroes } from "../../packages/dominio/filtrar";
import { equipoReducer } from "../../packages/dominio/equipoReducer";
import { resumirEquipo } from "../../packages/dominio/resumir";
import type { Heroe } from "../../packages/dominio/tipos";

const crearHeroe = (id: number, rol: string, coste: number): Heroe => ({
  id,
  nombre: `Héroe ${id}`,
  rol,
  coste,
  fuerza: 50,
  inteligencia: 50,
  velocidad: 50,
});

describe("utilidades del dominio", () => {
  it("serializa filtros vacíos y conserva caracteres especiales", () => {
    const parametros = new URLSearchParams(serializarFiltros("Peña & Sol", "Apoyo táctico"));
    expect(parametros.get("nombre")).toBe("Peña & Sol");
    expect(parametros.get("rol")).toBe("Apoyo táctico");
    expect(new URLSearchParams(serializarFiltros("", "")).get("nombre")).toBe("");
  });

  it("filtra nombres sin distinguir mayúsculas", () => {
    const heroes = [crearHeroe(1, "Vanguardia", 30)];
    expect(filtrarHeroes(heroes, "HÉROE")).toEqual(heroes);
    expect(filtrarHeroes(heroes, "inexistente")).toEqual([]);
  });

  it("actualiza equipo con reducer inmutable y respeta el máximo de cuatro", () => {
    const inicial = Object.freeze([1, 2]);
    const agregado = equipoReducer(inicial, { tipo: "añadir", id: 3 });
    expect(agregado).toEqual([1, 2, 3]);
    expect(agregado).not.toBe(inicial);
    expect(inicial).toEqual([1, 2]);
    expect(equipoReducer(agregado, { tipo: "añadir", id: 3 })).toBe(agregado);
    expect(equipoReducer([1, 2, 3, 4], { tipo: "añadir", id: 5 })).toEqual([1, 2, 3, 4]);
    expect(equipoReducer(agregado, { tipo: "retirar", id: 2 })).toEqual([1, 3]);
    expect(equipoReducer(agregado, { tipo: "vaciar" })).toEqual([]);
  });

  it("resumen calcula coste, potencia promedio redondeada y roles únicos", () => {
    const equipo = [
      { ...crearHeroe(1, "Vanguardia", 30), fuerza: 200, inteligencia: 200, velocidad: 200 },
      { ...crearHeroe(2, "Apoyo", 30), fuerza: 211, inteligencia: 211, velocidad: 211 },
      { ...crearHeroe(3, "Vanguardia", 30), fuerza: 222, inteligencia: 222, velocidad: 222 },
    ];
    expect(resumirEquipo(equipo)).toEqual({
      coste: 90,
      potencia: 633,
      roles: ["Vanguardia", "Apoyo"],
    });
  });
});
