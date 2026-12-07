export type Accion =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

export function equipoReducer(estado: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      if (estado.length >= 4 || estado.includes(accion.id)) return estado;
      return [...estado, accion.id];
    case "retirar":
      if (!estado.includes(accion.id)) return estado;
      return estado.filter(id => id !== accion.id);
    case "vaciar":
      return estado.length === 0 ? estado : [];
  }
}
