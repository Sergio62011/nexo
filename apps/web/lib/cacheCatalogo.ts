export type CacheCatalogo<T> = {
  obtener: () => Promise<T>;
  invalidar: () => void;
};

export function crearCacheCatalogo<T>(cargar: () => Promise<T>): CacheCatalogo<T> {
  let valor: T | undefined;
  let tieneValor = false;
  let pendiente: Promise<T> | null = null;
  let generacion = 0;

  function obtener(): Promise<T> {
    if (tieneValor) return Promise.resolve(valor!);
    if (pendiente) return pendiente;

    const generacionSolicitud = generacion;
    let solicitud: Promise<T>;
    solicitud = Promise.resolve()
      .then(cargar)
      .then(
        (resultado) => {
          if (generacion === generacionSolicitud && pendiente === solicitud) {
            valor = resultado;
            tieneValor = true;
            pendiente = null;
          }
          return resultado;
        },
        (error: unknown) => {
          if (generacion === generacionSolicitud && pendiente === solicitud) {
            pendiente = null;
          }
          throw error;
        },
      );

    pendiente = solicitud;
    return solicitud;
  }

  function invalidar() {
    generacion += 1;
    valor = undefined;
    tieneValor = false;
    pendiente = null;
  }

  return { obtener, invalidar };
}
