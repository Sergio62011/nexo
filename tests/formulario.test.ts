import { describe, expect, it } from "vitest";
import { equipoSchema, leerFormulario } from "../apps/web/lib/formulario";

function hacerFormulario(nombre: string, integrantes: string[]): FormData {
  const datos = new FormData();
  datos.set("nombre", nombre);
  for (const id of integrantes) datos.append("integrantes", id);
  return datos;
}

describe("validación del formulario de equipo", () => {
  it("recorta el nombre y convierte los integrantes recibidos por FormData", () => {
    const resultado = leerFormulario(hacerFormulario(" Equipo norte ", ["2", "9"]));
    expect(resultado).toEqual({
      success: true,
      data: { nombre: "Equipo norte", integrantes: [2, 9] },
    });
  });

  it.each([
    { integrantes: [] },
    { integrantes: ["2"] },
    { integrantes: ["2", "9", "11", "12", "14"] },
    { integrantes: ["0", "9"] },
    { integrantes: ["1.5", "9"] },
    { integrantes: ["2", "2"] },
  ])("rechaza integrantes inválidos $integrantes", ({ integrantes }) => {
    expect(leerFormulario(hacerFormulario("Equipo norte", integrantes)).success).toBe(false);
  });

  it("rechaza nombres fuera del límite después de recortarlos", () => {
    expect(equipoSchema.safeParse({ nombre: "  ab ", integrantes: [1, 2] }).success).toBe(false);
    expect(
      equipoSchema.safeParse({ nombre: ` ${"x".repeat(61)} `, integrantes: [1, 2] }).success,
    ).toBe(false);
  });
});
