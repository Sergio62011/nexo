import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cerrarSesion,
  iniciarSesion,
  obtenerUsuarioActual,
  registrarUsuario,
} from "../apps/web/lib/autenticacion";

const sesion = {
  token: "token-prueba",
  expiraEn: "2030-01-01T00:00:00.000Z",
  usuario: { id: 12, usuario: "agente", rol: "operador" },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("servicios de autenticación", () => {
  it("registra con POST JSON y devuelve la sesión recibida", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(sesion), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(registrarUsuario({ usuario: "agente", clave: "clave segura" })).resolves.toEqual(
      sesion,
    );
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/auth/registro"),
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ "Content-Type": "application/json" }),
        body: JSON.stringify({ usuario: "agente", clave: "clave segura" }),
      }),
    );
  });

  it("inicia sesión con credenciales y devuelve la respuesta", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(sesion))));
    await expect(iniciarSesion({ usuario: "agente", clave: "clave" })).resolves.toEqual(sesion);
  });

  it("consulta el usuario con Bearer token", async () => {
    const usuario = sesion.usuario;
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(usuario)));
    vi.stubGlobal("fetch", fetchMock);

    await expect(obtenerUsuarioActual(sesion.token)).resolves.toEqual(usuario);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/auth/me"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: `Bearer ${sesion.token}` }),
      }),
    );
  });

  it("termina logout en 204 sin leer JSON", async () => {
    const response = new Response(null, { status: 204 });
    const json = vi.spyOn(response, "json");
    const fetchMock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal("fetch", fetchMock);

    await expect(cerrarSesion(sesion.token)).resolves.toBeUndefined();
    expect(json).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/auth/logout"),
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: `Bearer ${sesion.token}` }),
      }),
    );
  });

  it("conserva mensaje y status HTTP", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ mensaje: "Credenciales incorrectas" }), { status: 401 }),
        ),
    );

    await expect(iniciarSesion({ usuario: "agente", clave: "mal" })).rejects.toMatchObject({
      message: "Credenciales incorrectas",
      mensaje: "Credenciales incorrectas",
      status: 401,
    });
  });

  it("propaga fallos de red sin status HTTP", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("sin conexión")));

    await expect(obtenerUsuarioActual("token")).rejects.toMatchObject({
      message: "sin conexión",
    });
    await expect(obtenerUsuarioActual("token")).rejects.not.toHaveProperty("status");
  });

  it("rechaza respuestas de éxito que no cumplen el tipo", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ token: "x" }))));
    await expect(iniciarSesion({ usuario: "agente", clave: "clave" })).rejects.toThrow(
      "Respuesta inválida",
    );
  });
});
