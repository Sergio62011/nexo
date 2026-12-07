export type EstadoCarga<T> =
  | { estado: "cargando" }
  | { estado: "exito"; datos: T }
  | { estado: "error"; mensaje: string };

export const estadoInicial = <T>(): EstadoCarga<T> => ({ estado: "cargando" });
