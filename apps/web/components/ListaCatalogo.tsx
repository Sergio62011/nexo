"use client";

import { useMemo, useState } from "react";
import type { Heroe, Mision } from "@dominio/tipos";
import { filtrarHeroes } from "@dominio/filtrar";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "@/lib/catalogo";
import type { Pagina } from "@/lib/servicios";
import styles from "./ListaCatalogo.module.css";

type Props = { inicial: Pagina<Heroe>; mision?: Mision };

export function ListaCatalogo({ inicial, mision }: Props) {
  const [busqueda, setBusqueda] = useState("");
  const [rolesActivos, setRolesActivos] = useState<string[]>([]);
  const [soloPresupuesto, setSoloPresupuesto] = useState(false);
  const [orden, setOrden] = useState("nombre");
  const { pagina, numeroPagina, cargando, error, cargar, reintentar, actualizar, lectura } =
    useCatalogo(inicial);
  const heroesFiltrados = useMemo(() => {
    const filtrados = filtrarHeroes(pagina.results, busqueda)
      .filter((heroe) => rolesActivos.length === 0 || rolesActivos.includes(heroe.rol))
      .filter((heroe) => !soloPresupuesto || !mision || heroe.coste <= mision.presupuesto);
    return [...filtrados].sort((a, b) => {
      if (orden === "potencia") {
        return b.fuerza + b.inteligencia + b.velocidad - (a.fuerza + a.inteligencia + a.velocidad);
      }
      if (orden === "velocidad") return b.velocidad - a.velocidad;
      if (orden === "coste") return a.coste - b.coste;
      return a.nombre.localeCompare(b.nombre, "es");
    });
  }, [pagina.results, busqueda, rolesActivos, soloPresupuesto, mision, orden]);
  const roles = [...new Set(pagina.results.map((heroe) => heroe.rol))];
  const catalogoCompleto = pagina.results.length >= pagina.count;

  return (
    <section className={styles.seccion} aria-labelledby="titulo-heroes">
      <div className={styles.tituloArsenal}>
        <div>
          <p className="kicker">02 / El escuadrón</p>
          <h2 id="titulo-heroes">Arsenal de héroes</h2>
        </div>
        <strong>
          {pagina.count}
          <span> / {pagina.count} agentes</span>
        </strong>
      </div>
      <div className={styles.controles}>
        <div className={styles.busqueda}>
          <label htmlFor="buscar-heroe">Buscar agente</label>
          <input
            id="buscar-heroe"
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar por nombre o poder..."
          />
        </div>
        <div className={styles.orden}>
          <label htmlFor="orden-heroes">Ordenar por</label>
          <select
            id="orden-heroes"
            value={orden}
            onChange={(evento) => setOrden(evento.target.value)}
          >
            <option value="nombre">Nombre A–Z</option>
            <option value="velocidad">Mayor velocidad</option>
            <option value="potencia">Mayor potencia</option>
            <option value="coste">Menor coste</option>
          </select>
        </div>
        <fieldset className={styles.filtros}>
          <legend>Filtrar especialidad</legend>
          <label>
            <input
              type="checkbox"
              checked={rolesActivos.length === 0}
              onChange={() => setRolesActivos([])}
            />
            Todos
          </label>
          {roles.map((rol) => (
            <label key={rol}>
              <input
                type="checkbox"
                checked={rolesActivos.includes(rol)}
                onChange={(evento) =>
                  setRolesActivos((actuales) =>
                    evento.target.checked
                      ? [...actuales, rol]
                      : actuales.filter((item) => item !== rol),
                  )
                }
              />
              {rol}
            </label>
          ))}
        </fieldset>
        {mision && (
          <label className={styles.presupuesto}>
            <input
              type="checkbox"
              checked={soloPresupuesto}
              onChange={(evento) => setSoloPresupuesto(evento.target.checked)}
            />
            Dentro del presupuesto de {mision.presupuesto} créditos
          </label>
        )}
      </div>
      {heroesFiltrados.length === 0 ? (
        <p className={styles.estado} role="status">
          No se encontraron héroes.
        </p>
      ) : (
        <ul className={styles.catalogo}>
          {heroesFiltrados.map((heroe) => (
            <li key={heroe.id}>
              <TarjetaHeroe heroe={heroe} />
            </li>
          ))}
        </ul>
      )}
      {!catalogoCompleto && (
        <nav className={styles.paginacion} aria-label="Paginación del catálogo">
          <button
            className="boton-primario"
            type="button"
            onClick={() => void actualizar()}
            disabled={cargando}
          >
            {cargando ? "Actualizando…" : "Actualizar"}
          </button>
          <button
            className="boton-primario"
            type="button"
            onClick={() => void cargar(numeroPagina - 1)}
            disabled={!pagina.previous || cargando}
          >
            Anterior
          </button>
          <span aria-live="polite"> Página {numeroPagina} </span>
          <button
            className="boton-primario"
            type="button"
            onClick={() => void cargar(numeroPagina + 1)}
            disabled={!pagina.next || cargando}
          >
            Siguiente
          </button>
        </nav>
      )}
      {!catalogoCompleto && lectura && (
        <details className={styles.lectura}>
          <summary>Diagnóstico de rendimiento</summary>
          <p role="status">
            Última lectura: {lectura.origen === "caché" ? "caché local" : "petición nueva"} ·{" "}
            {lectura.duracionMs.toFixed(1)} ms · {lectura.solicitudes} solicitudes en esta pestaña
          </p>
        </details>
      )}
      {cargando && (
        <p className={styles.estado} role="status">
          Cargando héroes…
        </p>
      )}
      {error && (
        <div className={styles.error} role="alert">
          <p>{error}</p>
          <button className="boton-primario" type="button" onClick={() => void reintentar()}>
            Reintentar
          </button>
        </div>
      )}
    </section>
  );
}
