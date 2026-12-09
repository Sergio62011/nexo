"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Heroe, Mision } from "@dominio/tipos";
import { resumirEquipo } from "@dominio/resumir";
import { useSesion } from "../context/sesion";
import { consultarMision, type MisionGraphQL } from "../lib/consultas";
import { obtenerMision } from "../lib/operaciones";
import { obtenerHeroes } from "../lib/servicios";
import { BriefingMision } from "./BriefingMision";
import { EscenarioFormacion } from "./EscenarioFormacion";
import { ListaCatalogo } from "./ListaCatalogo";
import { PanelEquipo } from "./PanelEquipo";
import styles from "./Pagina.module.css";

type Datos = { mision: Mision; briefing: MisionGraphQL; heroes: Heroe[] };

export function FormacionMisionPropia({ id }: { id: number }) {
  const { sesion, limpiarSesion } = useSesion();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!sesion) {
      setDatos(null);
      setError(null);
      return;
    }
    const token = sesion.token;
    let activa = true;
    setCargando(true);
    setError(null);
    void Promise.all([obtenerMision(token, id), consultarMision(id, token), obtenerHeroes(1)])
      .then(async ([mision, briefing, primera]) => {
        const cantidadPaginas = Math.ceil(primera.count / Math.max(primera.results.length, 1));
        const restantes = await Promise.all(
          Array.from({ length: Math.max(0, cantidadPaginas - 1) }, (_, indice) => obtenerHeroes(indice + 2)),
        );
        if (!activa) return;
        setDatos({ mision, briefing, heroes: [primera, ...restantes].flatMap((pagina) => pagina.results) });
      })
      .catch((fallo: unknown) => {
        if (!activa) return;
        setError(fallo instanceof Error ? fallo.message : "No se pudo cargar la misión.");
        if (typeof fallo === "object" && fallo !== null && "status" in fallo && fallo.status === 401) {
          limpiarSesion();
        }
      })
      .finally(() => { if (activa) setCargando(false); });
    return () => { activa = false; };
  }, [id, limpiarSesion, sesion]);

  if (!sesion) {
    return (
      <main className={styles.pagina}>
        <p className="kicker">Misión privada</p>
        <h1>Inicia sesión para abrir esta misión</h1>
        <p>Las misiones creadas por una cuenta coordinadora solo están disponibles para esa cuenta.</p>
        <Link className="boton-primario" href={`/ingresar?returnTo=${encodeURIComponent(`/formacion/${id}`)}`}>Ingresar</Link>
      </main>
    );
  }

  if (!datos) {
    return (
      <main className={styles.pagina} aria-busy={cargando}>
        <Link href="/">← Volver a la campaña</Link>
        <h1>{cargando ? "Cargando misión…" : "No se pudo abrir la misión"}</h1>
        {error && <p role="alert">{error}</p>}
        {!cargando && <button className="boton-primario" type="button" onClick={() => location.reload()}>Reintentar</button>}
      </main>
    );
  }

  const paginaInicial = { count: datos.heroes.length, next: null, previous: null, results: datos.heroes };
  const idsSugeridos = new Set(datos.briefing.heroes.map((heroe) => heroe.id));
  const resumenSugeridos = resumirEquipo(datos.heroes.filter((heroe) => idsSugeridos.has(heroe.id)));

  return (
    <main className={`${styles.sala} tema-formacion`}>
      <div className={styles.cabeceraSala}>
        <Link className={styles.volverCampana} href="/">← Volver a la campaña</Link>
        <header className={styles.cabeceraFormacion}>
          <div>
            <p className="kicker">Preparación del escuadrón</p>
            <h1>{datos.briefing.nombre}</h1>
            <p>Recluta tus unidades. Equilibra los roles. Prepara la operación.</p>
          </div>
          <details className={styles.detallesMision} id="briefing-mision">
            <summary>Objetivo y condiciones ↗</summary>
            <BriefingMision misionId={id} mision={datos.briefing} datos={datos.mision} resumenSugeridos={resumenSugeridos} />
          </details>
        </header>
      </div>
      <EscenarioFormacion mision={datos.mision} heroes={datos.heroes} />
      <div className={styles.zonaArsenal}>
        <section id="heroes" aria-label="Héroes disponibles">
          <ListaCatalogo inicial={paginaInicial} mision={datos.mision} />
        </section>
        <PanelEquipo mision={datos.mision} heroes={datos.heroes} />
      </div>
    </main>
  );
}
