"use client";

import { useMemo, useState } from "react";
import type { Heroe } from "@dominio/tipos";
import { filtrarHeroes } from "@dominio/filtrar";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { useCatalogo } from "@/lib/catalogo";
import type { Pagina } from "@/lib/servicios";

export function ListaCatalogo({ inicial }: { inicial: Pagina<Heroe> }) {
  const [busqueda, setBusqueda] = useState("");
  const { pagina, numeroPagina, cargando, error, cargar, reintentar, actualizar, lectura } =
    useCatalogo(inicial);
  const heroesFiltrados = useMemo(
    () => filtrarHeroes(pagina.results, busqueda),
    [pagina.results, busqueda],
  );

  return (
    <section aria-labelledby="titulo-heroes">
      <h2 id="titulo-heroes">Héroes disponibles ({pagina.count} en total)</h2>
      <label htmlFor="buscar-heroe">Buscar héroe</label>
      <input
        id="buscar-heroe"
        type="search"
        value={busqueda}
        onChange={(evento) => setBusqueda(evento.target.value)}
        placeholder="Escribe un nombre"
      />
      {heroesFiltrados.length === 0 ? (
        <p role="status">No se encontraron héroes.</p>
      ) : (
        <ul>
          {heroesFiltrados.map((heroe) => (
            <li key={heroe.id}>
              <EnlaceHeroe heroe={heroe} /> <span>· {heroe.rol}</span>
            </li>
          ))}
        </ul>
      )}
      <nav aria-label="Paginación del catálogo">
        <button type="button" onClick={() => void actualizar()} disabled={cargando}>
          {cargando ? "Actualizando…" : "Actualizar"}
        </button>
        <button
          type="button"
          onClick={() => void cargar(numeroPagina - 1)}
          disabled={!pagina.previous || cargando}
        >
          Anterior
        </button>
        <span aria-live="polite"> Página {numeroPagina} </span>
        <button
          type="button"
          onClick={() => void cargar(numeroPagina + 1)}
          disabled={!pagina.next || cargando}
        >
          Siguiente
        </button>
      </nav>
      {lectura && (
        <p role="status">
          Última lectura: {lectura.origen === "caché" ? "caché local" : "petición nueva"} ·{" "}
          {lectura.duracionMs.toFixed(1)} ms · {lectura.solicitudes} solicitudes en esta pestaña
        </p>
      )}
      {cargando && <p role="status">Cargando héroes…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void reintentar()}>
            Reintentar
          </button>
        </div>
      )}
    </section>
  );
}
