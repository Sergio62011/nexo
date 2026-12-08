"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSesion } from "../context/sesion";
import { asignarEquipo, type MisionGraphQL } from "../lib/consultas";
import { listarAsignaciones, type Asignacion } from "../lib/operaciones";

type Props = { misionId: number; mision: MisionGraphQL };

function statusDe(error: unknown): number | undefined {
  if (typeof error === "object" && error !== null && "status" in error) {
    return typeof error.status === "number" ? error.status : undefined;
  }
  return undefined;
}

export function BriefingMision({ misionId, mision }: Props) {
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
    void actualizarLista();
  }, [actualizarLista]);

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
    <section aria-labelledby="briefing-titulo">
      <p className="kicker">Briefing de misión</p>
      <h2 id="briefing-titulo">{mision.nombre}</h2>
      <p>Lugar: {mision.lugar.nombre}</p>
      <h3>Héroes requeridos</h3>
      {mision.heroes.length > 0 ? (
        <ul>
          {mision.heroes.map((heroe) => (
            <li key={heroe.id}>
              {heroe.nombre} · {heroe.rol}
            </li>
          ))}
        </ul>
      ) : (
        <p>La misión no especifica héroes requeridos.</p>
      )}

      <h3>Asignar un equipo</h3>
      {sesion ? (
        <form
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
          <button type="submit" disabled={cargando}>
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
        <div role="alert">
          <p>{error}</p>
          {sesion && (
            <button type="button" onClick={() => void enviarAsignacion()}>
              Reintentar
            </button>
          )}
          {sesion && (
            <button type="button" onClick={() => void actualizarLista()}>
              Reintentar carga de asignaciones
            </button>
          )}
        </div>
      )}
      {resultado && <p role="status">{resultado}</p>}
      <h3>Equipos asignados a esta misión</h3>
      {cargandoLista && <p role="status">Actualizando asignaciones…</p>}
      {!cargandoLista && asignaciones.length === 0 && <p>Aún no hay equipos asignados.</p>}
      <ul>
        {asignaciones.map((asignacion) => (
          <li key={asignacion.id}>Equipo {asignacion.equipoId}</li>
        ))}
      </ul>
    </section>
  );
}
