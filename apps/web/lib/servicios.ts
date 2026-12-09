import type { Heroe } from "@dominio/tipos";
import { API_NEXO } from "@/lib/config";

export type Pagina<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type ErrorHttp = Error & { status: number };

function mensajeDeApi(cuerpo: unknown): string | undefined {
  if (typeof cuerpo === "string" && cuerpo.length > 0) return cuerpo;
  if (typeof cuerpo !== "object" || cuerpo === null) return undefined;

  const datos = cuerpo as Record<string, unknown>;
  for (const campo of ["mensaje", "message", "detail"]) {
    if (typeof datos[campo] === "string" && datos[campo].length > 0) {
      return datos[campo];
    }
  }

  return mensajeDeApi(datos.error);
}

async function solicitarJson<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  const response = await fetch(`${API_NEXO.replace(/\/+$/, "")}${ruta}`, {
    ...opciones,
    cache: "no-store",
  });

  if (!response.ok) {
    let mensaje = `La solicitud falló (HTTP ${response.status})`;
    try {
      const cuerpo: unknown = await response.json();
      mensaje = mensajeDeApi(cuerpo) ?? mensaje;
    } catch {}

    const error = new Error(mensaje) as ErrorHttp;
    error.status = response.status;
    throw error;
  }

  return (await response.json()) as T;
}

export function obtenerHeroes(pagina: number): Promise<Pagina<Heroe>> {
  return solicitarJson<Pagina<Heroe>>(`/heroes?pagina=${encodeURIComponent(pagina)}`);
}

export function obtenerHeroe(id: number, signal?: AbortSignal): Promise<Heroe> {
  return solicitarJson<Heroe>(`/heroes/${encodeURIComponent(id)}`, { signal });
}

export function crearEquipo<TDatos, TResult = unknown>(
  token: string | undefined,
  datos: TDatos,
): Promise<TResult> {
  return solicitarJson<TResult>("/equipos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
    body: JSON.stringify(datos),
  });
}
