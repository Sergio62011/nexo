export function serializarFiltros(nombre: string, rol: string): string {
  const parametros = new URLSearchParams();
  parametros.set("nombre", nombre);
  parametros.set("rol", rol);
  return parametros.toString();
}
