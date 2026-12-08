export type EvidenciaEntrega = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

export type ResultadoRevision = {
  lista: boolean;
  faltantes: number[];
};

export function revisarEntrega(evidencias: readonly EvidenciaEntrega[]): ResultadoRevision {
  const evidenciasPorPaso = new Map<number, EvidenciaEntrega[]>();

  for (const evidencia of evidencias) {
    if (!Number.isInteger(evidencia.paso) || evidencia.paso < 1 || evidencia.paso > 29) {
      continue;
    }

    const lista = evidenciasPorPaso.get(evidencia.paso) ?? [];
    lista.push(evidencia);
    evidenciasPorPaso.set(evidencia.paso, lista);
  }

  const faltantes = Array.from({ length: 29 }, (_, indice) => indice + 1).filter((paso) => {
    const registros = evidenciasPorPaso.get(paso);
    if (!registros || registros.length !== 1) return true;

    const [evidencia] = registros;
    return ![evidencia.ruta, evidencia.simbolo, evidencia.prueba].every(
      (campo) => typeof campo === "string" && campo.trim().length > 0,
    );
  });

  return { lista: faltantes.length === 0, faltantes };
}
