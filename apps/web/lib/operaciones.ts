import { API_NEXO } from "@/lib/config";
import type { Equipo } from "./respuestaEquipo";
export type { Equipo } from "./respuestaEquipo";

export type EntradaEquipo = { nombre: string; integrantes: number[] };
export type EntradaAsignacion = { equipoId: number; misionId: number };
export type Asignacion = {
  id: number;
  usuarioId: number;
  equipoId: number;
  misionId: number;
};
export type ErrorApi = Error & { status: number; mensaje: string };

const API = API_NEXO.replace(/\/+$/, "");

function mensajeDeApi(cuerpo: unknown): string | undefined {
  if (!cuerpo || typeof cuerpo !== "object") return undefined;
  const datos = cuerpo as Record<string, unknown>;
  if (typeof datos.mensaje === "string") return datos.mensaje;
  if (typeof datos.message === "string") return datos.message;
  if (typeof datos.error === "string") return datos.error;
  if (datos.error && typeof datos.error === "object") {
    const anidado = datos.error as Record<string, unknown>;
    if (typeof anidado.mensaje === "string") return anidado.mensaje;
    if (typeof anidado.message === "string") return anidado.message;
  }
  if (typeof datos.detail === "string") return datos.detail;
  return undefined;
}

async function pedir<T>(token: string | undefined, path: string, init?: RequestInit): Promise<T> {
  const respuesta = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers as Record<string, string> | undefined),
    },
    credentials: "include",
    cache: "no-store",
  });

  if (!respuesta.ok) {
    let cuerpo: unknown = null;
    try {
      cuerpo = await respuesta.json();
    } catch {
      cuerpo = null;
    }
    const mensaje = mensajeDeApi(cuerpo) ?? String(respuesta.status);
    const error = new Error(mensaje) as ErrorApi;
    error.status = respuesta.status;
    error.mensaje = mensaje;
    throw error;
  }

  if (respuesta.status === 204) return undefined as T;

  try {
    return (await respuesta.json()) as T;
  } catch {
    throw new Error("Respuesta inválida");
  }
}

export function listarEquipos(token?: string): Promise<Equipo[]> {
  return pedir<Equipo[]>(token, "/equipos");
}

export function obtenerEquipo(token: string | undefined, id: number): Promise<Equipo> {
  return pedir<Equipo>(token, `/equipos/${id}`);
}

export function crearEquipo(token: string | undefined, datos: EntradaEquipo): Promise<unknown> {
  return pedir<unknown>(token, "/equipos", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export function reemplazarEquipo(token: string | undefined, id: number, datos: EntradaEquipo): Promise<Equipo> {
  return pedir<Equipo>(token, `/equipos/${id}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
}

export function actualizarEquipo(
  token: string | undefined,
  id: number,
  cambios: Partial<EntradaEquipo>,
): Promise<Equipo> {
  return pedir<Equipo>(token, `/equipos/${id}`, {
    method: "PATCH",
    body: JSON.stringify(cambios),
  });
}

export function eliminarEquipo(token: string | undefined, id: number): Promise<void> {
  return pedir<void>(token, `/equipos/${id}`, { method: "DELETE" });
}

export function listarAsignaciones(token?: string): Promise<Asignacion[]> {
  return pedir<Asignacion[]>(token, "/asignaciones");
}

export function obtenerAsignacion(token: string | undefined, id: number): Promise<Asignacion> {
  return pedir<Asignacion>(token, `/asignaciones/${id}`);
}

export function crearAsignacion(token: string | undefined, datos: EntradaAsignacion): Promise<Asignacion> {
  return pedir<Asignacion>(token, "/asignaciones", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export function reemplazarAsignacion(
  token: string | undefined,
  id: number,
  datos: EntradaAsignacion,
): Promise<Asignacion> {
  return pedir<Asignacion>(token, `/asignaciones/${id}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
}

export function actualizarAsignacion(
  token: string | undefined,
  id: number,
  cambios: Partial<EntradaAsignacion>,
): Promise<Asignacion> {
  return pedir<Asignacion>(token, `/asignaciones/${id}`, {
    method: "PATCH",
    body: JSON.stringify(cambios),
  });
}

export function eliminarAsignacion(token: string | undefined, id: number): Promise<void> {
  return pedir<void>(token, `/asignaciones/${id}`, { method: "DELETE" });
}
