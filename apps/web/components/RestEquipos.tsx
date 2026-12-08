"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSesion } from "../context/sesion";
import { equipoSchema } from "../lib/formulario";
import { interpretarEquipo } from "../lib/respuestaEquipo";
import {
  actualizarAsignacion,
  actualizarEquipo,
  crearAsignacion,
  crearEquipo,
  eliminarAsignacion,
  eliminarEquipo,
  listarAsignaciones,
  listarEquipos,
  obtenerAsignacion,
  obtenerEquipo,
  reemplazarAsignacion,
  reemplazarEquipo,
  type Asignacion,
  type Equipo,
} from "../lib/operaciones";

export function RestEquipos() {
  const { sesion, limpiarSesion } = useSesion();
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [nombre, setNombre] = useState("");
  const [integrantes, setIntegrantes] = useState("");
  const [equipoId, setEquipoId] = useState("");
  const [misionId, setMisionId] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    if (!sesion) return;
    setCargando(true);
    setError(null);
    try {
      const [listaEquipos, listaAsignaciones] = await Promise.all([
        listarEquipos(sesion.token),
        listarAsignaciones(sesion.token),
      ]);
      setEquipos(listaEquipos);
      setAsignaciones(listaAsignaciones);
    } catch (fallo) {
      if (
        typeof fallo === "object" &&
        fallo !== null &&
        "status" in fallo &&
        fallo.status === 401
      ) {
        limpiarSesion();
        return;
      }
      setError(fallo instanceof Error ? fallo.message : "No se pudieron cargar tus datos.");
    } finally {
      setCargando(false);
    }
  }, [sesion]);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  async function ejecutar(operacion: () => Promise<unknown>) {
    setError(null);
    setResultado(null);
    setCargando(true);
    try {
      const dato = await operacion();
      setResultado(dato === undefined ? "Operación completada." : JSON.stringify(dato));
      await recargar();
    } catch (fallo) {
      if (
        typeof fallo === "object" &&
        fallo !== null &&
        "status" in fallo &&
        fallo.status === 401
      ) {
        limpiarSesion();
        return;
      }
      setError(fallo instanceof Error ? fallo.message : "La operación no se pudo completar.");
    } finally {
      setCargando(false);
    }
  }

  function enviarEquipo(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!sesion) return;
    const resultado = equipoSchema.safeParse({
      nombre,
      integrantes: integrantes.split(",").map((valor) => Number(valor.trim())),
    });
    if (!resultado.success) {
      setError(resultado.error.issues.map((issue) => issue.message).join(" "));
      return;
    }
    void ejecutar(async () => {
      const respuesta = await crearEquipo(sesion.token, resultado.data);
      const interpretado = interpretarEquipo(respuesta);
      if (!interpretado.ok) {
        throw new Error(`Formato de respuesta: ${interpretado.error}`);
      }
      return interpretado.equipo;
    });
  }

  function enviarAsignacion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!sesion) return;
    void ejecutar(() =>
      crearAsignacion(sesion.token, { equipoId: Number(equipoId), misionId: Number(misionId) }),
    );
  }

  if (!sesion) {
    return (
      <p>
        <Link href="/ingresar">Inicia sesión para consultar y gestionar equipos.</Link>
      </p>
    );
  }

  return (
    <section aria-label="Gestión REST de equipos y asignaciones">
      <h2>Equipos</h2>
      <form onSubmit={enviarEquipo}>
        <label htmlFor="rest-nombre-equipo">Nombre</label>
        <input
          id="rest-nombre-equipo"
          required
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
        />
        <label htmlFor="rest-integrantes">IDs de héroes, separados por coma</label>
        <input
          id="rest-integrantes"
          value={integrantes}
          onChange={(evento) => setIntegrantes(evento.target.value)}
          placeholder="1, 2, 3"
        />
        <button disabled={cargando} type="submit">
          Crear equipo
        </button>
      </form>
      <button disabled={cargando} onClick={() => void recargar()} type="button">
        {cargando ? "Cargando…" : "Actualizar listas"}
      </button>
      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void recargar()}>
            Reintentar
          </button>
        </div>
      )}
      {resultado && <p role="status">Respuesta: {resultado}</p>}
      {!cargando && equipos.length === 0 ? <p>No tienes equipos guardados.</p> : null}
      <ul>
        {equipos.map((equipo) => (
          <li key={equipo.id}>
            <strong>{equipo.nombre}</strong> · {equipo.integrantes.length} integrantes
            <button
              type="button"
              disabled={cargando}
              onClick={() => void ejecutar(() => obtenerEquipo(sesion.token, equipo.id))}
            >
              Consultar
            </button>
            <button
              type="button"
              disabled={cargando}
              onClick={() =>
                void ejecutar(() =>
                  actualizarEquipo(sesion.token, equipo.id, {
                    nombre: `${equipo.nombre} · editado`,
                  }),
                )
              }
            >
              Editar nombre (PATCH)
            </button>
            <button
              type="button"
              disabled={cargando}
              onClick={() =>
                void ejecutar(() =>
                  reemplazarEquipo(sesion.token, equipo.id, {
                    nombre: equipo.nombre,
                    integrantes: equipo.integrantes,
                  }),
                )
              }
            >
              Reemplazar (PUT)
            </button>
            <button
              type="button"
              disabled={cargando}
              onClick={() => void ejecutar(() => eliminarEquipo(sesion.token, equipo.id))}
            >
              Eliminar
            </button>
          </li>
        ))}
      </ul>

      <h2>Asignaciones</h2>
      <form onSubmit={enviarAsignacion}>
        <label htmlFor="rest-equipo-id">ID del equipo</label>
        <input
          id="rest-equipo-id"
          required
          type="number"
          min="1"
          value={equipoId}
          onChange={(evento) => setEquipoId(evento.target.value)}
        />
        <label htmlFor="rest-mision-id">ID de la misión</label>
        <input
          id="rest-mision-id"
          required
          type="number"
          min="1"
          value={misionId}
          onChange={(evento) => setMisionId(evento.target.value)}
        />
        <button disabled={cargando} type="submit">
          Crear asignación
        </button>
      </form>
      {!cargando && asignaciones.length === 0 ? <p>No tienes asignaciones guardadas.</p> : null}
      <ul>
        {asignaciones.map((asignacion) => (
          <li key={asignacion.id}>
            Equipo {asignacion.equipoId} · misión {asignacion.misionId}
            <button
              type="button"
              disabled={cargando}
              onClick={() => void ejecutar(() => obtenerAsignacion(sesion.token, asignacion.id))}
            >
              Consultar
            </button>
            <button
              type="button"
              disabled={cargando}
              onClick={() =>
                void ejecutar(() =>
                  actualizarAsignacion(sesion.token, asignacion.id, {
                    misionId: asignacion.misionId === 1 ? 2 : 1,
                  }),
                )
              }
            >
              Editar misión (PATCH)
            </button>
            <button
              type="button"
              disabled={cargando}
              onClick={() =>
                void ejecutar(() =>
                  reemplazarAsignacion(sesion.token, asignacion.id, {
                    equipoId: asignacion.equipoId,
                    misionId: asignacion.misionId,
                  }),
                )
              }
            >
              Reemplazar (PUT)
            </button>
            <button
              type="button"
              disabled={cargando}
              onClick={() => void ejecutar(() => eliminarAsignacion(sesion.token, asignacion.id))}
            >
              Eliminar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
