/** Carga el catálogo directamente desde la API durante el render del servidor. */
export async function cargarCatalogoServidor<T = unknown>(api: string): Promise<T> {
  const base = api.replace(/\/+$/, "");
  const response = await fetch(`${base}/catalogo`, { cache: "no-store" });

  if (!response.ok) {
    const error = new Error(`No se pudo cargar el catálogo (HTTP ${response.status})`);
    Object.assign(error, { status: response.status });
    throw error;
  }

  return (await response.json()) as T;
}
