import type { Accion } from "../packages/dominio/equipoReducer";

type ReducerEquipo = (estado: number[], accion: Accion) => number[];

function coincide(actual: unknown, esperado: number[]): actual is number[] {
  return (
    Array.isArray(actual) &&
    actual.length === esperado.length &&
    actual.every((id, indice) => id === esperado[indice])
  );
}

export function probarReducer(reducer: ReducerEquipo): boolean {
  function comprobar(estado: number[], accion: Accion, esperado: number[]): boolean {
    const copiaOriginal = [...estado];
    const resultado = reducer(estado, accion);
    return coincide(estado, copiaOriginal) && coincide(resultado, esperado);
  }

  try {
    return (
      comprobar([], { tipo: "añadir", id: 7 }, [7]) &&
      comprobar([7], { tipo: "añadir", id: 7 }, [7]) &&
      comprobar([1, 2, 3, 4], { tipo: "añadir", id: 5 }, [1, 2, 3, 4]) &&
      comprobar([1, 2, 3], { tipo: "retirar", id: 2 }, [1, 3]) &&
      comprobar([1, 2], { tipo: "vaciar" }, [])
    );
  } catch {
    return false;
  }
}
