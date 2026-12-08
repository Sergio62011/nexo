import { afterEach, describe, expect, it, vi } from "vitest";
import type { Heroe } from "../packages/dominio/tipos";

const equipo: Heroe[] = [
  {
    id: 1,
    nombre: "Raíz",
    rol: "Estratega",
    coste: 30,
    fuerza: 60,
    inteligencia: 61,
    velocidad: 61,
  },
];

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("cálculo de potencia WASM y fallback", () => {
  it("usa la media de WASM y coincide con JavaScript sin redondear la media", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(new Uint8Array()));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(WebAssembly, "instantiateStreaming").mockResolvedValue({
      module: {} as WebAssembly.Module,
      instance: {
        exports: {
          media: (fuerza: number, inteligencia: number, velocidad: number) =>
            (fuerza + inteligencia + velocidad) / 3,
        },
      } as unknown as WebAssembly.Instance,
    });

    const { calcularPotencia, medirPotencia } = await import("../labs/vite/src/potencia");
    const resultado = await calcularPotencia(equipo);
    const medicion = await medirPotencia(equipo);

    expect(resultado).toEqual({ potencia: 61, motor: "WebAssembly" });
    expect(medicion.potenciaWasm).toBe(medicion.potenciaJavaScript);
    expect(medicion.motor).toBe("WebAssembly");
    expect(fetchMock).toHaveBeenCalledWith("/potencia.wasm", { cache: "no-store" });
  });

  it("usa JavaScript cuando falla la carga o compilación del módulo", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(new Uint8Array())));
    vi.spyOn(WebAssembly, "instantiateStreaming").mockRejectedValue(
      new Error("WASM no disponible"),
    );

    const { calcularPotencia } = await import("../labs/vite/src/potencia");
    await expect(calcularPotencia(equipo)).resolves.toEqual({ potencia: 61, motor: "JavaScript" });
  });
});
