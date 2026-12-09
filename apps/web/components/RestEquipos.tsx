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
import styles from "./RestEquipos.module.css";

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
      setError(
        fallo instanceof TypeError
          ? "No se pudo conectar con NEXO. Revisa tu conexión y vuelve a intentarlo."
          : fallo instanceof Error
            ? fallo.message
            : "No se pudieron cargar tus datos.",
      );
    } finally {
      setCargando(false);
    }
  }, [sesion, limpiarSesion]);

  useEffect(() => {
    void Promise.resolve().then(recargar);
  }, [recargar]);

  async function ejecutar(operacion: () => Promise<unknown>) {
    setError(null);
    setResultado(null);
    setCargando(true);
    try {
      const dato = await operacion();
      if (typeof dato === "object" && dato !== null && "nombre" in dato && "id" in dato) {
        setResultado(`Equipo «${String(dato.nombre)}» guardado con ID ${String(dato.id)}.`);
      } else {
        setResultado(dato === undefined ? "Operación completada." : JSON.stringify(dato));
      }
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
      setError(
        fallo instanceof TypeError
          ? "No hubo conexión con NEXO. La operación no se confirmó; puedes reintentar."
          : typeof fallo === "object" &&
              fallo !== null &&
              "status" in fallo &&
              typeof fallo.status === "number"
            ? `HTTP ${fallo.status}: ${fallo instanceof Error ? fallo.message : "Solicitud rechazada."}`
            : fallo instanceof Error
              ? fallo.message
              : "La operación no se pudo completar.",
      );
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
      <div className={styles.acceso}>
        <p>Inicia sesión para consultar tus equipos y guardar formaciones en tu cuenta.</p>
        <Link className="boton-primario" href="/ingresar">Ingresar o crear cuenta</Link>
      </div>
    );
  }

  return (
    <section className={styles.seccion} aria-label="Gestión REST de equipos y asignaciones">
      <h2>Equipos</h2>
      <form className={styles.formulario} onSubmit={enviarEquipo}>
        <label htmlFor="rest-nombre-equipo">Nombre del equipo</label>
        <input
          id="rest-nombre-equipo"
          name="nombre"
          minLength={3}
          maxLength={60}
          autoComplete="off"
          required
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
        />
        <label htmlFor="rest-integrantes">IDs de héroes, separados por coma</label>
        <input
          id="rest-integrantes"
          name="integrantes"
          value={integrantes}
          onChange={(evento) => setIntegrantes(evento.target.value)}
          placeholder="Por ejemplo: 2, 7"
        />
        <small>Escribe entre 2 y 4 IDs distintos, separados por comas.</small>
        <button className="boton-primario" disabled={cargando} type="submit">
          Crear equipo
        </button>
      </form>
      <button className="boton-primario" disabled={cargando} onClick={() => void recargar()} type="button">
        {cargando ? "Cargando…" : "Actualizar listas"}
      </button>
      {error && (
        <div className={styles.error} role="alert">
          <p>{error}</p>
          <button className="boton-primario" type="button" onClick={() => void recargar()}>
            Reintentar
          </button>
        </div>
      )}
      {resultado && <p className={styles.resultado} role="status">Respuesta: {resultado}</p>}
      {!cargando && equipos.length === 0 ? <p>No tienes equipos guardados.</p> : null}
      <ul className={styles.lista}>
        {equipos.map((equipo) => (
          <li className={styles.item} key={equipo.id}>
            <strong>{equipo.nombre}</strong> · {equipo.integrantes.length} integrantes
            <button
              className="boton-primario"
              type="button"
              disabled={cargando}
              onClick={() => void ejecutar(() => obtenerEquipo(sesion.token, equipo.id))}
            >
              Consultar
            </button>
            <button
              className="boton-primario"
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
              className="boton-primario"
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
              className="boton-primario"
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
      <form className={styles.formulario} onSubmit={enviarAsignacion}>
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
        <button className="boton-primario" disabled={cargando} type="submit">
          Crear asignación
        </button>
      </form>
      {!cargando && asignaciones.length === 0 ? <p>No tienes asignaciones guardadas.</p> : null}
      <ul className={styles.lista}>
        {asignaciones.map((asignacion) => (
          <li className={styles.item} key={asignacion.id}>
            Equipo {asignacion.equipoId} · misión {asignacion.misionId}
            <button
              className="boton-primario"
              type="button"
              disabled={cargando}
              onClick={() => void ejecutar(() => obtenerAsignacion(sesion.token, asignacion.id))}
            >
              Consultar
            </button>
            <button
              className="boton-primario"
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
              className="boton-primario"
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
              className="boton-primario"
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
