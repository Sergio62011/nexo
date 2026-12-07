export async function cargarJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const respuesta = await fetch(url, { signal });
  if (!respuesta.ok) {
    throw new Error(`Error HTTP ${respuesta.status}: no se pudo cargar ${url}`);
  }
  return (await respuesta.json()) as T;
}
