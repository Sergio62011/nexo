"use client";

import { useState } from "react";
import type { Heroe } from "@dominio/tipos";
import { obtenerHeroes, type Pagina } from "@/lib/servicios";

export function useCatalogo(inicial: Pagina<Heroe>) {
  const [pagina, setPagina] = useState(inicial);
  const [numeroPagina, setNumeroPagina] = useState(1);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cargar(destino: number) {
    setCargando(true);
    setError(null);
    try {
      const resultado = await obtenerHeroes(destino);
      setPagina(resultado);
      setNumeroPagina(destino);
    } catch (fallo) {
      setError(
        fallo instanceof TypeError
          ? "Error de conexión. No se recibió respuesta HTTP. Comprueba tu conexión y reintenta."
          : fallo instanceof Error
            ? fallo.message
            : "No se pudo cargar la página.",
      );
    } finally {
      setCargando(false);
    }
  }

  return {
    pagina,
    numeroPagina,
    cargando,
    error,
    cargar,
    reintentar: () => cargar(numeroPagina),
  };
}
