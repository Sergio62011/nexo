"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSesion } from "../context/sesion";
import type { Mision } from "@dominio/tipos";
import type { resumirEquipo } from "@dominio/resumir";
import { asignarEquipo, type MisionGraphQL } from "../lib/consultas";
import { listarAsignaciones, type Asignacion } from "../lib/operaciones";
import styles from "./BriefingMision.module.css";

type Props = {
  misionId: number;
  mision: MisionGraphQL;
  datos: Mision;
  resumenSugeridos: ReturnType<typeof resumirEquipo>;
};

function statusDe(error: unknown): number | undefined {
  if (typeof error === "object" && error !== null && "status" in error) {
    return typeof error.status === "number" ? error.status : undefined;
  }
  return undefined;
}

export function BriefingMision({ misionId, mision, datos, resumenSugeridos }: Props) {
  const { sesion, limpiarSesion } = useSesion();
  const [equipoId, setEquipoId] = useState("");
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [cargando, setCargando] = useState(false);
  const [cargandoLista, setCargandoLista] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);

  const actualizarLista = useCallback(async () => {
    if (!sesion) return;
    setCargandoLista(true);
    try {
      const todas = await listarAsignaciones(sesion.token);
      setAsignaciones(todas.filter((asignacion) => asignacion.misionId === misionId));
      setError(null);
    } catch (fallo) {
      if (statusDe(fallo) === 401) {
        limpiarSesion();
      } else {
        setError(
          fallo instanceof Error ? fallo.message : "No se pudieron cargar las asignaciones.",
        );
      }
    } finally {
      setCargandoLista(false);
    }
  }, [limpiarSesion, misionId, sesion]);

  useEffect(() => {
    if (!sesion) return;
    const token = sesion.token;
    let activa = true;

    async function cargarAsignacionesIniciales() {
      try {
        const todas = await listarAsignaciones(token);
        if (!activa) return;
        setAsignaciones(todas.filter((asignacion) => asignacion.misionId === misionId));
        setError(null);
      } catch (fallo) {
        if (!activa) return;
        if (statusDe(fallo) === 401) {
          limpiarSesion();
        } else {
          setError(fallo instanceof Error ? fallo.message : "No se pudieron cargar las asignaciones.");
        }
      }
    }

    void cargarAsignacionesIniciales();
    return () => {
      activa = false;
    };
  }, [limpiarSesion, misionId, sesion]);

  async function enviarAsignacion() {
    if (!sesion || cargando || !Number.isInteger(Number(equipoId)) || Number(equipoId) < 1) return;
    setCargando(true);
    setError(null);
    setResultado(null);
    try {
      const asignacion = await asignarEquipo(sesion.token, {
        equipoId: Number(equipoId),
        misionId,
      });
      setResultado(`Equipo ${asignacion.equipoId} asignado a la misión ${asignacion.misionId}.`);
      await actualizarLista();
    } catch (fallo) {
      if (statusDe(fallo) === 401) {
        limpiarSesion();
      } else {
        setError(fallo instanceof Error ? fallo.message : "No se pudo asignar el equipo.");
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className={styles.briefing} aria-labelledby="briefing-titulo">
      <p className="kicker">Briefing de misión</p>
      <h2 id="briefing-titulo">{mision.nombre}</h2>
      <p>Lugar: {mision.lugar.nombre}</p>
      <h3>Objetivo y condiciones</h3>
      <ul className={styles.lista}>
        <li>Potencia mínima del equipo: {datos.objetivo}</li>
        <li>Presupuesto máximo: {datos.presupuesto} créditos</li>
        <li>Roles que debe cubrir: {datos.rolesRequeridos.join(" · ") || "Sin restricciones"}</li>
      </ul>
      <p>
        Fórmula de potencia: suma de fuerza, inteligencia y velocidad de cada héroe; se divide
        entre 3 y se redondea al final.
      </p>
      <h3>Héroes sugeridos</h3>
      {mision.heroes.length > 0 ? (
        <ul className={styles.lista}>
          {mision.heroes.map((heroe) => (
            <li key={heroe.id}>
              {heroe.nombre} · {heroe.rol}
            </li>
          ))}
        </ul>
      ) : (
        <p>La misión no especifica héroes requeridos.</p>
      )}
      {mision.heroes.length > 0 && (
        <p>
          Referencia del grupo sugerido: coste {resumenSugeridos.coste} créditos, potencia{" "}
          {resumenSugeridos.potencia}; roles {resumenSugeridos.roles.join(" · ") || "sin datos"}.
        </p>
      )}

      <h3>Asignar un equipo</h3>
      {sesion ? (
        <form
          className={styles.formulario}
          onSubmit={(evento) => {
            evento.preventDefault();
            void enviarAsignacion();
          }}
        >
          <label htmlFor={`equipo-mision-${misionId}`}>ID del equipo</label>
          <input
            id={`equipo-mision-${misionId}`}
            type="number"
            min="1"
            step="1"
            required
            value={equipoId}
            onChange={(evento) => setEquipoId(evento.target.value)}
          />
          <button className="boton-primario" type="submit" disabled={cargando}>
            {cargando ? "Asignando…" : "Asignar"}
          </button>
        </form>
      ) : (
        <p>
          <Link href="/ingresar">Inicia sesión para asignar un equipo.</Link>
        </p>
      )}
      {cargando && <p role="status">Guardando asignación…</p>}
      {error && (
        <div className={styles.error} role="alert">
          <p>{error}</p>
          {sesion && (
            <button className="boton-primario" type="button" onClick={() => void enviarAsignacion()}>
              Reintentar
            </button>
          )}
          {sesion && (
            <button className="boton-primario" type="button" onClick={() => void actualizarLista()}>
              Reintentar carga de asignaciones
            </button>
          )}
        </div>
      )}
      {resultado && <p className={styles.resultado} role="status">{resultado}</p>}
      <h3>Equipos asignados a esta misión</h3>
      {cargandoLista && <p role="status">Actualizando asignaciones…</p>}
      {!cargandoLista && asignaciones.length === 0 && <p>Aún no hay equipos asignados.</p>}
      <ul className={styles.lista}>
        {asignaciones.map((asignacion) => (
          <li key={asignacion.id}>Equipo {asignacion.equipoId}</li>
        ))}
      </ul>
    </section>
  );
}
