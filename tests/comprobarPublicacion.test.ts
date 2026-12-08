import { afterEach, describe, expect, it, vi } from "vitest";
import { comprobarPublicacion } from "../scripts/comprobarPublicacion";

afterEach(() => vi.unstubAllGlobals());

describe("comprobarPublicacion", () => {
  it("consulta catálogo y salud normalizando las barras finales", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      comprobarPublicacion("https://front.test///", "https://api.test/v2/"),
    ).resolves.toEqual({ lista: true, frontend: 200, api: 200 });
    expect(fetchMock).toHaveBeenNthCalledWith(1, "https://front.test/catalogo");
    expect(fetchMock).toHaveBeenNthCalledWith(2, "https://api.test/v2/salud");
  });

  it("registra ambos status y solo marca lista con dos respuestas 200", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      comprobarPublicacion("https://front.test", "https://api.test/v2"),
    ).resolves.toEqual({ lista: false, frontend: 200, api: 503 });
  });

  it("conserva la otra petición cuando falla una por red", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("fallo de red"))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      comprobarPublicacion("https://front.test/", "https://api.test/v2/"),
    ).resolves.toEqual({ lista: false, frontend: null, api: 200 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
