import { describe, expect, it, vi } from "vitest";
import { crearCacheCatalogo } from "../apps/web/lib/cacheCatalogo";

function diferida<T>() {
  let resolver!: (valor: T) => void;
  let rechazar!: (error: Error) => void;
  const promesa = new Promise<T>((resolve, reject) => {
    resolver = resolve;
    rechazar = reject;
  });
  return { promesa, resolver, rechazar };
}

describe("crearCacheCatalogo", () => {
  it("deduplica lecturas pendientes y conserva la respuesta exitosa", async () => {
    const carga = diferida<string>();
    const cargar = vi.fn(() => carga.promesa);
    const cache = crearCacheCatalogo(cargar);

    const primera = cache.obtener();
    const segunda = cache.obtener();
    expect(segunda).toBe(primera);
    carga.resolver("catálogo");

    await expect(primera).resolves.toBe("catálogo");
    await expect(cache.obtener()).resolves.toBe("catálogo");
    expect(cargar).toHaveBeenCalledTimes(1);
  });

  it("invalida el valor y vuelve a cargar en la siguiente lectura", async () => {
    const cargar = vi.fn().mockResolvedValueOnce("primero").mockResolvedValueOnce("actualizado");
    const cache = crearCacheCatalogo(cargar);

    await expect(cache.obtener()).resolves.toBe("primero");
    cache.invalidar();
    await expect(cache.obtener()).resolves.toBe("actualizado");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("no almacena errores y permite reintentar", async () => {
    const cargar = vi.fn().mockRejectedValueOnce(new Error("sin conexión")).mockResolvedValue("ok");
    const cache = crearCacheCatalogo(cargar);

    await expect(cache.obtener()).rejects.toThrow("sin conexión");
    await expect(cache.obtener()).resolves.toBe("ok");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("ignora el resultado pendiente anterior tras invalidar", async () => {
    const solicitudAntigua = diferida<string>();
    const solicitudNueva = diferida<string>();
    const cargar = vi
      .fn()
      .mockImplementationOnce(() => solicitudAntigua.promesa)
      .mockImplementationOnce(() => solicitudNueva.promesa);
    const cache = crearCacheCatalogo(cargar);

    const antigua = cache.obtener();
    await Promise.resolve();
    cache.invalidar();
    const nueva = cache.obtener();
    await Promise.resolve();

    solicitudNueva.resolver("nueva");
    await expect(nueva).resolves.toBe("nueva");
    solicitudAntigua.resolver("antigua");
    await expect(antigua).resolves.toBe("antigua");
    await expect(cache.obtener()).resolves.toBe("nueva");
    expect(cargar).toHaveBeenCalledTimes(2);
  });
});
