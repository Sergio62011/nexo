import { API_NEXO } from "@/lib/config";
import type { Mision } from "@dominio/tipos";
import type { Equipo } from "./respuestaEquipo";
export type { Equipo } from "./respuestaEquipo";

export type EntradaEquipo = { nombre: string; integrantes: number[] };
export type EntradaAsignacion = { equipoId: number; misionId: number };
export type EntradaMision = {
  nombre: string;
  lugarId: number;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: Array<"Vanguardia" | "Control" | "Soporte">;
};
export type Lugar = { id: number; nombre: string };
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

async function pedir<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  const respuesta = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers as Record<string, string> | undefined),
    },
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

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function validarLugar(valor: unknown): valor is Lugar {
  return (
    esObjeto(valor) &&
    typeof valor.id === "number" && Number.isInteger(valor.id) && valor.id > 0 &&
    typeof valor.nombre === "string"
  );
}

function validarMision(valor: unknown): valor is Mision {
  return (
    esObjeto(valor) &&
    typeof valor.id === "number" && Number.isInteger(valor.id) && valor.id > 0 &&
    typeof valor.nombre === "string" &&
    typeof valor.lugarId === "number" && Number.isInteger(valor.lugarId) && valor.lugarId > 0 &&
    typeof valor.presupuesto === "number" && Number.isFinite(valor.presupuesto) &&
    typeof valor.objetivo === "number" && Number.isFinite(valor.objetivo) &&
    Array.isArray(valor.rolesRequeridos) && valor.rolesRequeridos.every((rol) => typeof rol === "string")
  );
}

async function listarPaginas<T>(
  token: string,
  recurso: "lugares" | "misiones",
  validar: (valor: unknown) => valor is T,
): Promise<T[]> {
  const todos: T[] = [];
  let pagina = 1;
  let haySiguiente = true;
  while (haySiguiente) {
    const valor: unknown = await pedir<unknown>(token, `/${recurso}?pagina=${pagina}`);
    if (!esObjeto(valor) || !Array.isArray(valor.results) || (typeof valor.next !== "string" && valor.next !== null)) {
      throw new Error("Respuesta inválida");
    }
    for (const elemento of valor.results) {
      if (!validar(elemento)) throw new Error("Respuesta inválida");
      todos.push(elemento);
    }
    haySiguiente = valor.next !== null;
    pagina += 1;
    if (pagina > 100) throw new Error("Respuesta inválida");
  }
  return todos;
}

export function listarLugares(token: string): Promise<Lugar[]> {
  return listarPaginas(token, "lugares", validarLugar);
}

export function listarMisiones(token: string): Promise<Mision[]> {
  return listarPaginas(token, "misiones", validarMision);
}

export async function obtenerMision(token: string, id: number): Promise<Mision> {
  const valor = await pedir<unknown>(token, `/misiones/${id}`);
  if (!validarMision(valor)) throw new Error("Respuesta inválida");
  const datos = valor as unknown as Record<string, unknown>;
  const riesgo = typeof datos.riesgo === "number"
    ? String(datos.riesgo)
    : typeof datos.riesgo === "string"
      ? datos.riesgo
      : undefined;
  return {
    id: valor.id,
    nombre: valor.nombre,
    lugarId: valor.lugarId,
    presupuesto: valor.presupuesto,
    objetivo: valor.objetivo,
    rolesRequeridos: valor.rolesRequeridos,
    ...(riesgo === undefined ? {} : { riesgo }),
    ...(typeof datos.descripcion === "string" ? { descripcion: datos.descripcion } : {}),
  };
}

export function publicarMision(token: string, datos: EntradaMision): Promise<unknown> {
  return pedir<unknown>(token, "/misiones", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export function listarEquipos(token: string): Promise<Equipo[]> {
  return pedir<Equipo[]>(token, "/equipos");
}

export function obtenerEquipo(token: string, id: number): Promise<Equipo> {
  return pedir<Equipo>(token, `/equipos/${id}`);
}

export function crearEquipo(token: string, datos: EntradaEquipo): Promise<unknown> {
  return pedir<unknown>(token, "/equipos", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export function reemplazarEquipo(token: string, id: number, datos: EntradaEquipo): Promise<Equipo> {
  return pedir<Equipo>(token, `/equipos/${id}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
}

export function actualizarEquipo(
  token: string,
  id: number,
  cambios: Partial<EntradaEquipo>,
): Promise<Equipo> {
  return pedir<Equipo>(token, `/equipos/${id}`, {
    method: "PATCH",
    body: JSON.stringify(cambios),
  });
}

export function eliminarEquipo(token: string, id: number): Promise<void> {
  return pedir<void>(token, `/equipos/${id}`, { method: "DELETE" });
}

export function listarAsignaciones(token: string): Promise<Asignacion[]> {
  return pedir<Asignacion[]>(token, "/asignaciones");
}

export function obtenerAsignacion(token: string, id: number): Promise<Asignacion> {
  return pedir<Asignacion>(token, `/asignaciones/${id}`);
}

export function crearAsignacion(token: string, datos: EntradaAsignacion): Promise<Asignacion> {
  return pedir<Asignacion>(token, "/asignaciones", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export function reemplazarAsignacion(
  token: string,
  id: number,
  datos: EntradaAsignacion,
): Promise<Asignacion> {
  return pedir<Asignacion>(token, `/asignaciones/${id}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
}

export function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Partial<EntradaAsignacion>,
): Promise<Asignacion> {
  return pedir<Asignacion>(token, `/asignaciones/${id}`, {
    method: "PATCH",
    body: JSON.stringify(cambios),
  });
}

export function eliminarAsignacion(token: string, id: number): Promise<void> {
  return pedir<void>(token, `/asignaciones/${id}`, { method: "DELETE" });
}
