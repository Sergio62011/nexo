import { describe, expect, it } from "vitest";
import { EnlaceHeroe, rutaHeroe } from "../apps/web/components/EnlaceHeroe";

describe("EnlaceHeroe y rutas dinámicas", () => {
  it.each([
    [1, "/heroes/1"],
    [73, "/heroes/73"],
    [502, "/heroes/502"],
  ])("genera una ruta para el ID %i", (id, ruta) => {
    expect(rutaHeroe(id)).toBe(ruta);
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])("rechaza el ID inválido %s", (id) => {
    expect(() => rutaHeroe(id)).toThrow(Error);
  });

  it("renderiza el nombre y destino recibidos en un enlace HTML", () => {
    const enlace = EnlaceHeroe({ heroe: { id: 73, nombre: "Órbita" } });
    expect(enlace.type).toBe("a");
    expect(enlace.props.href).toBe("/heroes/73");
    expect(enlace.props.children).toBe("Órbita");
  });
});
