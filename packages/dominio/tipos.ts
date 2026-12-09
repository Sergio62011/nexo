export type Heroe = {
  id: number;
  nombre: string;
  rol: string;
  poder?: string;
  descripcion?: string;
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  arte?: { retrato: string; columna: number; fila: number; columnas: number; filas: number };
};

export type Mision = {
  id: number;
  nombre: string;
  lugarId: number;
  riesgo?: string;
  descripcion?: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};
