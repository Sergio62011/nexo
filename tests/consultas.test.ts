import { afterEach, describe, expect, it, vi } from "vitest";
import { asignarEquipo, consultarMision } from "../apps/web/lib/consultas";

afterEach(() => vi.unstubAllGlobals());

describe("consultas GraphQL", () => {
  it("consulta la misión con variables y devuelve data.mision", async () => {
    const mision = {
      nombre: "Faro",
      lugar: { nombre: "Manizales" },
      heroes: [{ id: 4, nombre: "Bruma", rol: "apoyo" }],
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ data: { mision } }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(consultarMision(2)).resolves.toEqual(mision);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/graphql$/);
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toMatchObject({ variables: { id: 2 } });
  });

  it("rechaza errors aunque GraphQL devuelva HTTP 200", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ data: { mision: null }, errors: [{ message: "Sin permiso" }] }),
          {
            status: 200,
          },
        ),
      ),
    );

    await expect(consultarMision(2)).rejects.toThrow("Sin permiso");
  });

  it("envía mutación, variables y token Bearer", async () => {
    const asignacion = { id: 19, equipoId: 83, misionId: 2 };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ data: { asignarEquipo: asignacion } }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(asignarEquipo("token-secreto", { equipoId: 83, misionId: 2 })).resolves.toEqual(
      asignacion,
    );
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.headers).toMatchObject({ Authorization: "Bearer token-secreto" });
    expect(JSON.parse(String(init.body))).toMatchObject({
      variables: { input: { equipoId: 83, misionId: 2 } },
    });
  });

  it("conserva el status de errores HTTP y propaga fallos de red", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 503 })));
    await expect(consultarMision(2)).rejects.toMatchObject({ status: 503 });

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("sin conexión")));
    await expect(consultarMision(2)).rejects.toMatchObject({ message: "sin conexión" });
  });
});
