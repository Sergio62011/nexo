"use client";

import { useEquipo } from "../context/equipo";
import type { Heroe, Mision } from "@dominio/tipos";
import styles from "./EscenarioFormacion.module.css";

type Props = { mision: Mision; heroes: Heroe[] };
const ATLAS_CUERPOS =
  "https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/cuerpos-completos.png";

export function EscenarioFormacion({ mision, heroes }: Props) {
  const { ids } = useEquipo();
  const seleccionados = ids.map((id) => heroes.find((heroe) => heroe.id === id));

  return (
    <section className={styles.escenario} aria-label="Formación del escuadrón">
      <div className={styles.rotulo}>
        <span>Cuartel de operaciones</span>
        <span>
          {ids.length} / 4 unidades · {mision.riesgo ?? "Riesgo no especificado"}
        </span>
      </div>
      <div className={styles.plazas}>
        {Array.from({ length: 4 }, (_, indice) => {
          const heroe = seleccionados[indice];
          return heroe ? (
            <div className={styles.plazaOcupada} key={heroe.id}>
              {heroe.arte ? (
                <span
                  className={styles.figuraCompleta}
                  role="img"
                  aria-label={`Cuerpo completo de ${heroe.nombre}, ${heroe.rol}`}
                  style={{
                    backgroundImage: `url("${ATLAS_CUERPOS}")`,
                    backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
                    backgroundPosition: `${heroe.arte.columnas > 1 ? (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100 : 0}% ${heroe.arte.filas > 1 ? (heroe.arte.fila / (heroe.arte.filas - 1)) * 100 : 0}%`,
                  }}
                />
              ) : (
                <span className={styles.inicial}>{heroe.nombre.slice(0, 1)}</span>
              )}
              <strong>{heroe.nombre}</strong>
              <small>{heroe.rol}</small>
            </div>
          ) : (
            <a className={styles.plazaVacia} href="#heroes" key={`plaza-${indice}`}>
              <span aria-hidden="true">+</span>
              <strong>Reclutar unidad</strong>
              <small>Plaza {indice + 1}</small>
            </a>
          );
        })}
      </div>
      <p className={styles.instruccion}>
        Tu escuadrón comienza aquí. Recluta héroes en el arsenal inferior.
      </p>
    </section>
  );
}
