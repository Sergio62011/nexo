function mensajeError(cuerpo: unknown): string | undefined {
  if (typeof cuerpo !== "object" || cuerpo === null || !("error" in cuerpo)) return undefined;
  const error = cuerpo.error;
  if (typeof error !== "object" || error === null || !("mensaje" in error)) return undefined;
  return typeof error.mensaje === "string" ? error.mensaje : undefined;
}

/** Carga datos públicos desde la API durante el render del servidor.
 * El segundo argumento permite reutilizar el lector con recursos paginados.
 */
export async function cargarCatalogoServidor<T = unknown>(
  api: string,
  recurso = "/catalogo",
): Promise<T> {
  const base = api.replace(/\/+$/, "");
  const ruta = recurso.startsWith("/") ? recurso : `/${recurso}`;
  const response = await fetch(`${base}${ruta}`, { cache: "no-store" });

  if (!response.ok) {
    let mensaje: string | undefined;
    try {
      mensaje = mensajeError(await response.json());
    } catch {
      mensaje = undefined;
    }
    const error = new Error(mensaje ?? `No se pudo cargar el recurso (HTTP ${response.status})`);
    Object.assign(error, { status: response.status });
    throw error;
  }

  return (await response.json()) as T;
}
