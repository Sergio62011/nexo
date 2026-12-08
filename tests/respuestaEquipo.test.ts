import { describe, expect, it } from "vitest";
import { esEquipo, interpretarEquipo, type Equipo } from "../apps/web/lib/respuestaEquipo";

const equipo: Equipo = {
  id: 83,
  usuarioId: 12,
  nombre: "Guardianes",
  integrantes: [2, 9],
  coste: 75,
  potencia: 184,
  roles: ["defensa", "apoyo"],
};

describe("respuesta de equipo", () => {
  it("acepta un equipo válido y conserva la referencia recibida", () => {
    expect(esEquipo(equipo)).toBe(true);
    expect(interpretarEquipo(equipo)).toEqual({ ok: true, equipo });
    expect(interpretarEquipo(equipo).ok && interpretarEquipo(equipo).equipo).toBe(equipo);
  });

  it.each([
    { ...equipo, id: "83" },
    { ...equipo, usuarioId: 0 },
    { ...equipo, integrantes: [1, 0] },
    { ...equipo, coste: Number.NaN },
    { ...equipo, coste: -1 },
    { ...equipo, potencia: Number.POSITIVE_INFINITY },
    { ...equipo, roles: ["defensa", 4] },
    { ...equipo, potencia: undefined },
    null,
  ])("rechaza respuestas inválidas", (valor) => {
    expect(esEquipo(valor)).toBe(false);
    expect(interpretarEquipo(valor)).toEqual({ ok: false, error: "Respuesta inválida" });
  });
});
