"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { etiquetaMision } from "@dominio/etiqueta";
import type { Mision } from "@dominio/tipos";
import { useSesion } from "../context/sesion";
import { listarMisiones } from "../lib/operaciones";
import portadaStyles from "./Portada.module.css";
import styles from "./TarjetasMision.module.css";

export function MisionesCampana({ inicial }: { inicial: Mision[] }) {
  const { sesion, limpiarSesion } = useSesion();
  const [misiones, setMisiones] = useState(inicial);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idsPublicos = useMemo(() => new Set(inicial.map((mision) => mision.id)), [inicial]);

  const actualizar = useCallback(async () => {
    if (!sesion) {
      setMisiones(inicial);
      setError(null);
      return;
    }
    setCargando(true);
    setError(null);
    try {
      const propiasYPublicas = await listarMisiones(sesion.token);
      setMisiones(propiasYPublicas);
    } catch (fallo) {
      // Mantiene disponible el catálogo público y ofrece reintento si falla la lectura privada.
      setError(fallo instanceof Error ? fallo.message : "No se pudieron actualizar tus misiones.");
      if (
        typeof fallo === "object" && fallo !== null && "status" in fallo && fallo.status === 401
      ) {
        limpiarSesion();
      }
    } finally {
      setCargando(false);
    }
  }, [inicial, limpiarSesion, sesion]);

  useEffect(() => {
    void actualizar();
  }, [actualizar]);

  return (
    <section
      className={`${styles.seccion} ${portadaStyles.seccionMisiones}`}
      aria-labelledby="titulo-misiones"
    >
      <header className={styles.encabezado}>
        <p className="kicker">01 / El objetivo</p>
        <h2 id="titulo-misiones">La ciudad no espera.</h2>
        <p>Conoce el objetivo y sus condiciones. Abre una misión antes de reunir a tu equipo.</p>
      </header>
      {cargando && <p className={styles.carga} role="status">Actualizando misiones de tu cuenta…</p>}
      {error && (
        <div className={styles.carga} role="status">
          <span>No se pudieron actualizar las misiones privadas. Se conserva el catálogo público. {error}</span>{" "}
          {sesion && <button type="button" onClick={() => void actualizar()}>Reintentar</button>}
        </div>
      )}
      {misiones.length === 0 ? (
        <p className={styles.vacio} role="status">No hay misiones disponibles en este momento.</p>
      ) : (
        <ul className={styles.lista}>
          {misiones.map((mision) => {
            const etiqueta = etiquetaMision(mision);
            const esPropia = !idsPublicos.has(mision.id);
            return (
              <li className={styles.item} key={mision.id}>
                <article className={styles.tarjeta}>
                  <div className={styles.imagenMision}>
                    <Image
                      src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/ciudad-misiones.png"
                      alt=""
                      fill
                      sizes="(max-width: 48rem) 100vw, 33vw"
                      className={styles.imagen}
                      style={{ objectPosition: `${((mision.id - 1) % 3) * 50}% 55%` }}
                    />
                    <span className={styles.badges}>
                      <span className={styles.riesgo}>Riesgo {mision.riesgo?.toLowerCase() ?? "no especificado"}</span>
                      {esPropia && <span className={styles.estadoMision}>Tu misión</span>}
                    </span>
                  </div>
                  <div className={styles.contenido}>
                    <p className={styles.operacion}>Operación {String(mision.id).padStart(2, "0")}</p>
                    <h3>{etiqueta.nombre}</h3>
                    <p className={styles.descripcion}>{mision.descripcion ?? "Consulta el briefing para conocer las condiciones de esta misión."}</p>
                    <dl className={styles.datos}>
                      <div><dt>Equipo</dt><dd>2–4</dd><small>héroes</small></div>
                      <div><dt>Presupuesto</dt><dd>{etiqueta.presupuesto}</dd><small>créditos máx.</small></div>
                      <div><dt>Potencia</dt><dd>{mision.objetivo}</dd><small>potencia mín.</small></div>
                    </dl>
                    <div className={styles.roles}>
                      <strong>Necesita</strong>
                      {mision.rolesRequeridos.length > 0 ? (
                        <span className={styles.etiquetas}>
                          {mision.rolesRequeridos.map((rol) => <span className={styles.etiqueta} key={rol}>{rol}</span>)}
                        </span>
                      ) : <span>Sin restricciones</span>}
                    </div>
                    <Link className={styles.abrirMision} href={`/formacion/${mision.id}`}>
                      Ver briefing y requisitos <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
