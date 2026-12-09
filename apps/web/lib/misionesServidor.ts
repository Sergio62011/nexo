import type { Mision } from "@dominio/tipos";
import { API_NEXO } from "@/lib/config";
import { crearCacheCatalogo } from "@/lib/cacheCatalogo";
import { cargarCatalogoServidor } from "@/lib/catalogoServidor";

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function motivoMisionInvalida(valor: unknown): string | undefined {
  if (!esObjeto(valor)) return "el resultado no es un objeto";
  if (!Number.isInteger(valor.id) || Number(valor.id) < 1) return "id no es un entero positivo";
  if (typeof valor.nombre !== "string") return "nombre no es texto";
  if (!Number.isInteger(valor.lugarId) || Number(valor.lugarId) < 1) return "lugarId no es un entero positivo";
  if (typeof valor.riesgo !== "string") return "riesgo no es texto";
  if (typeof valor.descripcion !== "string") return "descripcion no es texto";
  if (typeof valor.presupuesto !== "number" || !Number.isFinite(valor.presupuesto) || valor.presupuesto < 1) {
    return "presupuesto no es un número finito positivo";
  }
  if (typeof valor.objetivo !== "number" || !Number.isFinite(valor.objetivo) || valor.objetivo < 1) {
    return "objetivo no es un número finito positivo";
  }
  if (!Array.isArray(valor.rolesRequeridos) || !valor.rolesRequeridos.every((rol) => typeof rol === "string")) {
    return "rolesRequeridos no es un array de textos";
  }
  return undefined;
}

function esMision(valor: unknown): valor is Mision {
  return motivoMisionInvalida(valor) === undefined;
}

type PaginaMisiones = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Mision[];
};

function interpretarPagina(valor: unknown, numeroPagina: number): PaginaMisiones {
  const errorPagina = (motivo: string) =>
    new Error(`La API devolvió una página de misiones inválida (página ${numeroPagina}): ${motivo}.`);
  if (!esObjeto(valor)) throw errorPagina("la respuesta no es un objeto");
  if (!Number.isInteger(valor.count)) throw errorPagina("count no es un entero");
  if (typeof valor.next !== "string" && valor.next !== null) {
    throw errorPagina("next no es texto ni null");
  }
  if (typeof valor.previous !== "string" && valor.previous !== null) {
    throw errorPagina("previous no es texto ni null");
  }
  if (!Array.isArray(valor.results)) throw errorPagina("results no es una lista");
  const indiceMisionInvalida = valor.results.findIndex((mision) => !esMision(mision));
  if (indiceMisionInvalida >= 0) {
    const motivo = motivoMisionInvalida(valor.results[indiceMisionInvalida]);
    throw new Error(
      `Misión ${indiceMisionInvalida + 1} inválida en la página ${numeroPagina}: ${motivo ?? "formato incorrecto"}.`,
    );
  }
  return {
    count: Number(valor.count),
    next: valor.next,
    previous: valor.previous,
    results: valor.results,
  };
}

async function cargarMisiones(): Promise<Mision[]> {
  const primera = interpretarPagina(
    await cargarCatalogoServidor<unknown>(API_NEXO, "/misiones?pagina=1"),
    1,
  );
  if (primera.count === 0) return [];
  if (primera.results.length === 0) {
    throw new Error("La API informó misiones, pero la primera página llegó vacía.");
  }

  const cantidadPaginas = Math.ceil(primera.count / primera.results.length);
  const restantes = await Promise.all(
    Array.from({ length: Math.max(cantidadPaginas - 1, 0) }, (_, indice) =>
      cargarCatalogoServidor<unknown>(API_NEXO, `/misiones?pagina=${indice + 2}`),
    ),
  );
  return [primera, ...restantes.map((pagina, indice) => interpretarPagina(pagina, indice + 2))]
    .flatMap((pagina) => pagina.results);
}

// El contenido es público. Deduplica la carga en el servidor y permite reintentar
// tras errores porque crearCacheCatalogo no conserva promesas rechazadas.
const cacheMisiones = crearCacheCatalogo(cargarMisiones);

export function obtenerMisionesServidor(): Promise<Mision[]> {
  return cacheMisiones.obtener();
}

export function invalidarMisionesServidor(): void {
  cacheMisiones.invalidar();
}
