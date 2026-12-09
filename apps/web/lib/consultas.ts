import { API_NEXO } from "@/lib/config";

export type HeroeMision = { id: number; nombre: string; rol: string };
export type MisionGraphQL = {
  nombre: string;
  lugar: { nombre: string };
  heroes: HeroeMision[];
};
export type EntradaAsignarEquipo = { equipoId: number; misionId: number };
export type AsignacionGraphQL = { id: number; equipoId: number; misionId: number };
export type ErrorHttp = Error & { status: number };

const URL_GRAPHQL = `${API_NEXO.replace(/\/+$/, "")}/graphql`;

const CONSULTA_MISION = `
  query ConsultarMision($id: Int!) {
    mision(id: $id) {
      nombre
      lugar { nombre }
      heroes { id nombre rol }
    }
  }
`;

const MUTACION_ASIGNAR = `
  mutation AsignarEquipo($input: AsignarInput!) {
    asignarEquipo(input: $input) {
      id
      equipoId
      misionId
    }
  }
`;

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esHeroeMision(valor: unknown): valor is HeroeMision {
  return (
    esObjeto(valor) &&
    typeof valor.id === "number" &&
    typeof valor.nombre === "string" &&
    typeof valor.rol === "string"
  );
}

function mensajeGraphQL(valor: unknown): string | undefined {
  if (!Array.isArray(valor)) return undefined;
  const mensajes = valor
    .filter(esObjeto)
    .map((error) => error.message)
    .filter((mensaje): mensaje is string => typeof mensaje === "string");
  return mensajes.length > 0 ? mensajes.join("; ") : undefined;
}

async function ejecutar(
  query: string,
  variables: Record<string, unknown>,
  token?: string,
): Promise<Record<string, unknown>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(URL_GRAPHQL, {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  let cuerpo: unknown;
  try {
    cuerpo = await respuesta.json();
  } catch {
    if (respuesta.ok) throw new Error("Respuesta inválida");
    cuerpo = undefined;
  }

  if (!respuesta.ok) {
    const mensaje = esObjeto(cuerpo) ? mensajeGraphQL(cuerpo.errors) : undefined;
    const error = new Error(mensaje ?? `Error HTTP ${respuesta.status}`) as ErrorHttp;
    error.status = respuesta.status;
    throw error;
  }

  if (!esObjeto(cuerpo)) throw new Error("Respuesta inválida");
  const errorGraphQL = mensajeGraphQL(cuerpo.errors);
  if (errorGraphQL) throw new Error(errorGraphQL);
  if (!esObjeto(cuerpo.data)) throw new Error("Respuesta inválida");
  return cuerpo.data;
}

export async function consultarMision(id: number): Promise<MisionGraphQL> {
  const data = await ejecutar(CONSULTA_MISION, { id });
  const mision = data.mision;
  if (!esObjeto(mision)) throw new Error("Respuesta inválida");
  const lugar = mision.lugar;
  const heroes = mision.heroes;
  if (
    typeof mision.nombre !== "string" ||
    !esObjeto(lugar) ||
    typeof lugar.nombre !== "string" ||
    !Array.isArray(heroes) ||
    !heroes.every(esHeroeMision)
  ) {
    throw new Error("Respuesta inválida");
  }
  return {
    nombre: mision.nombre,
    lugar: { nombre: lugar.nombre },
    heroes: heroes.map((heroe) => ({ id: heroe.id, nombre: heroe.nombre, rol: heroe.rol })),
  };
}

export async function asignarEquipo(
  token: string | undefined,
  input: EntradaAsignarEquipo,
): Promise<AsignacionGraphQL> {
  const data = await ejecutar(MUTACION_ASIGNAR, { input }, token);
  const asignacion = data.asignarEquipo;
  if (
    !esObjeto(asignacion) ||
    typeof asignacion.id !== "number" ||
    typeof asignacion.equipoId !== "number" ||
    typeof asignacion.misionId !== "number"
  ) {
    throw new Error("Respuesta inválida");
  }
  return {
    id: asignacion.id,
    equipoId: asignacion.equipoId,
    misionId: asignacion.misionId,
  };
}
