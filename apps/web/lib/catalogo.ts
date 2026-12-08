"use client";

import { useRef, useState } from "react";
import type { Heroe } from "@dominio/tipos";
import { obtenerHeroes, type Pagina } from "@/lib/servicios";
import { crearCacheCatalogo } from "@/lib/cacheCatalogo";

const cachesPorPagina = new Map<number, ReturnType<typeof crearCacheCatalogo<Pagina<Heroe>>>>();
let totalSolicitudesCatalogo = 0;

function obtenerCachePagina(numeroPagina: number) {
  let cache = cachesPorPagina.get(numeroPagina);
  if (!cache) {
    cache = crearCacheCatalogo(async () => {
      const numeroSolicitud = ++totalSolicitudesCatalogo;
      const inicio = performance.now();
      console.info(`[catálogo] solicitud #${numeroSolicitud}, página ${numeroPagina}`);
      try {
        return await obtenerHeroes(numeroPagina);
      } finally {
        console.info(
          `[catálogo] solicitud #${numeroSolicitud} finalizada en ${(performance.now() - inicio).toFixed(1)} ms`,
        );
      }
    });
    cachesPorPagina.set(numeroPagina, cache);
  }
  return cache;
}

export function useCatalogo(inicial: Pagina<Heroe>) {
  const [pagina, setPagina] = useState(inicial);
  const [numeroPagina, setNumeroPagina] = useState(1);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const solicitudActual = useRef(0);
  const [lectura, setLectura] = useState<{
    origen: "red" | "caché";
    duracionMs: number;
    solicitudes: number;
  } | null>(null);

  async function cargar(destino: number, actualizar = false) {
    if (destino < 1) return;
    const idSolicitud = ++solicitudActual.current;
    setCargando(true);
    setError(null);
    const solicitudesAntes = totalSolicitudesCatalogo;
    const inicio = performance.now();
    try {
      const cache = obtenerCachePagina(destino);
      if (actualizar) cache.invalidar();
      const resultado = await cache.obtener();
      if (solicitudActual.current !== idSolicitud) return;
      setPagina(resultado);
      setNumeroPagina(destino);
      setLectura({
        origen: totalSolicitudesCatalogo > solicitudesAntes ? "red" : "caché",
        duracionMs: performance.now() - inicio,
        solicitudes: totalSolicitudesCatalogo,
      });
    } catch (fallo) {
      if (solicitudActual.current !== idSolicitud) return;
      setError(
        fallo instanceof TypeError
          ? "Error de conexión. No se recibió respuesta HTTP. Comprueba tu conexión y reintenta."
          : fallo instanceof Error
            ? fallo.message
            : "No se pudo cargar la página.",
      );
    } finally {
      if (solicitudActual.current === idSolicitud) setCargando(false);
    }
  }

  return {
    pagina,
    numeroPagina,
    cargando,
    error,
    cargar,
    reintentar: () => cargar(numeroPagina),
    actualizar: () => cargar(numeroPagina, true),
    lectura,
  };
}
