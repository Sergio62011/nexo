import type { Mision } from "@dominio/tipos";
import { API_NEXO } from "@/lib/config";
import { crearCacheCatalogo } from "@/lib/cacheCatalogo";
import { cargarCatalogoServidor } from "@/lib/catalogoServidor";

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esMision(valor: unknown): valor is Mision {
  if (!esObjeto(valor)) return false;
  return (
    Number.isInteger(valor.id) &&
    Number(valor.id) > 0 &&
    typeof valor.nombre === "string" &&
    Number.isInteger(valor.lugarId) &&
    Number(valor.lugarId) > 0 &&
    typeof valor.riesgo === "string" &&
    typeof valor.descripcion === "string" &&
    typeof valor.presupuesto === "number" &&
    Number.isFinite(valor.presupuesto) &&
    valor.presupuesto >= 1 &&
    typeof valor.objetivo === "number" &&
    Number.isFinite(valor.objetivo) &&
    valor.objetivo >= 1 &&
    Array.isArray(valor.rolesRequeridos) &&
    valor.rolesRequeridos.every((rol) => typeof rol === "string")
  );
}

type PaginaMisiones = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Mision[];
};

function interpretarPagina(valor: unknown): PaginaMisiones {
  if (
    !esObjeto(valor) ||
    !Number.isInteger(valor.count) ||
    (typeof valor.next !== "string" && valor.next !== null) ||
    (typeof valor.previous !== "string" && valor.previous !== null) ||
    !Array.isArray(valor.results) ||
    !valor.results.every(esMision)
  ) {
    throw new Error("La API devolvió una página de misiones inválida.");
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
  return [primera, ...restantes.map(interpretarPagina)].flatMap((pagina) => pagina.results);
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
