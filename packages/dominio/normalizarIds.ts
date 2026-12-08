/** Valida una lista importada de IDs sin convertir ni mutar sus valores. */
export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) return [];

  const ids = new Set<number>();
  for (const elemento of valor) {
    if (typeof elemento === "number" && Number.isInteger(elemento) && elemento > 0) {
      ids.add(elemento);
    }
  }

  return [...ids];
}
