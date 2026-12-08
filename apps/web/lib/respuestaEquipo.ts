export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

type ResultadoEquipo = { ok: true; equipo: Equipo } | { ok: false; error: "Respuesta inválida" };

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

export function esEquipo(valor: unknown): valor is Equipo {
  if (!esObjeto(valor)) return false;

  return (
    typeof valor.id === "number" &&
    Number.isInteger(valor.id) &&
    valor.id > 0 &&
    typeof valor.usuarioId === "number" &&
    Number.isInteger(valor.usuarioId) &&
    valor.usuarioId > 0 &&
    typeof valor.nombre === "string" &&
    Array.isArray(valor.integrantes) &&
    valor.integrantes.every(
      (id: unknown) => typeof id === "number" && Number.isInteger(id) && id > 0,
    ) &&
    typeof valor.coste === "number" &&
    Number.isFinite(valor.coste) &&
    valor.coste >= 0 &&
    typeof valor.potencia === "number" &&
    Number.isFinite(valor.potencia) &&
    valor.potencia >= 0 &&
    Array.isArray(valor.roles) &&
    valor.roles.every((rol: unknown) => typeof rol === "string")
  );
}

export function interpretarEquipo(valor: unknown): ResultadoEquipo {
  if (esEquipo(valor)) return { ok: true, equipo: valor };
  return { ok: false, error: "Respuesta inválida" };
}
