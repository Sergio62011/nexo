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

  useEffect(() => {
    const misionSolicitada = new URLSearchParams(window.location.search).get("misionId");
    if (misionSolicitada && /^[1-9]\d*$/.test(misionSolicitada)) {
      setMisionId(misionSolicitada);
    }
  }, []);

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
    <section className={styles.seccion} aria-label="Equipos guardados y asignaciones">
      <header className={styles.encabezadoSeccion}>
        <div>
          <p className="kicker">Operaciones de tu cuenta</p>
          <h2>Tu escuadrón</h2>
          <p>Equipos y misiones guardados en la API de NEXO.</p>
        </div>
        <div className={styles.resumenCuenta}>
          <strong>{equipos.length}</strong>
          <span>equipos</span>
        </div>
      </header>
      <div className={styles.barraAcciones}>
        <p>{asignaciones.length} asignaciones registradas</p>
        <button className={styles.botonSecundario} disabled={cargando} onClick={() => void recargar()} type="button">
          {cargando ? "Actualizando…" : "Actualizar"}
        </button>
      </div>
      {error && (
        <div className={styles.error} role="alert">
          <p>{error}</p>
          <button className={styles.botonSecundario} type="button" onClick={() => void recargar()}>
            Reintentar
          </button>
        </div>
      )}
      {resultado && <p className={styles.resultado} role="status">{resultado}</p>}
      {cargando && equipos.length === 0 && <p className={styles.estado} role="status">Cargando tus equipos…</p>}
      {!cargando && equipos.length === 0 && !error ? (
        <div className={styles.vacio}>
          <span className={styles.iconoVacio} aria-hidden="true">＋</span>
          <h3>Aún no tienes equipos guardados</h3>
          <p>Forma un equipo en Sala de mando y guárdalo para verlo aquí.</p>
          <Link className="boton-primario" href="/formacion/1">Ir a Sala de mando <span aria-hidden="true">↗</span></Link>
        </div>
      ) : null}
      <ul className={styles.lista}>
        {equipos.map((equipo) => (
          <li className={styles.tarjetaEquipo} key={equipo.id}>
            <header className={styles.tarjetaCabecera}>
              <div>
                <p className="kicker">Equipo · #{equipo.id}</p>
                <h3>{equipo.nombre}</h3>
              </div>
              <button className={styles.botonSecundario} type="button" disabled={cargando} onClick={() => void ejecutar(() => obtenerEquipo(sesion.token, equipo.id))}>
                Ver detalle
              </button>
            </header>
            <div className={styles.metricasEquipo}>
              <div><span>Integrantes</span><strong>{equipo.integrantes.length}<small> / 4</small></strong></div>
              <div><span>Coste</span><strong>{equipo.coste}<small> cr.</small></strong></div>
              <div><span>Potencia</span><strong>{equipo.potencia}<small> pts</small></strong></div>
            </div>
            <div className={styles.detalleEquipo}>
              <div>
                <span className={styles.etiqueta}>Héroes</span>
                <p>{equipo.integrantes.map((id) => `#${id}`).join(" · ")}</p>
              </div>
              <div>
                <span className={styles.etiqueta}>Roles cubiertos</span>
                <div className={styles.roles}>
                  {equipo.roles.length ? equipo.roles.map((rol) => <span key={rol}>{rol}</span>) : <span>Sin roles</span>}
                </div>
              </div>
            </div>
            <details className={styles.gestion}>
              <summary>Editar o eliminar equipo</summary>
              <div className={styles.acciones}>
                <button className={styles.botonSecundario} type="button" disabled={cargando} onClick={() => void ejecutar(() => actualizarEquipo(sesion.token, equipo.id, { nombre: `${equipo.nombre} · editado` }))}>Editar nombre (PATCH)</button>
                <button className={styles.botonSecundario} type="button" disabled={cargando} onClick={() => void ejecutar(() => reemplazarEquipo(sesion.token, equipo.id, { nombre: equipo.nombre, integrantes: equipo.integrantes }))}>Reemplazar (PUT)</button>
                <button className={styles.botonPeligro} type="button" disabled={cargando} onClick={() => void ejecutar(() => eliminarEquipo(sesion.token, equipo.id))}>Eliminar equipo</button>
              </div>
            </details>
          </li>
        ))}
      </ul>

      <section className={styles.asignaciones} aria-labelledby="titulo-asignaciones">
        <header className={styles.encabezadoAsignaciones}>
          <div>
            <p className="kicker">Despliegues</p>
            <h2 id="titulo-asignaciones">Misiones asignadas</h2>
          </div>
          <details className={styles.crearAsignacion}>
            <summary className="boton-primario">Nueva asignación</summary>
            <form className={styles.formulario} onSubmit={enviarAsignacion}>
              <label htmlFor="rest-equipo-id">Equipo</label>
              <select id="rest-equipo-id" required value={equipoId} onChange={(evento) => setEquipoId(evento.target.value)}>
                <option value="">Selecciona tu equipo</option>
                {equipos.map((equipo) => <option key={equipo.id} value={equipo.id}>{equipo.nombre}</option>)}
              </select>
              <label htmlFor="rest-mision-id">ID de la misión</label>
              <input id="rest-mision-id" required type="number" min="1" value={misionId} onChange={(evento) => setMisionId(evento.target.value)} />
              <button className="boton-primario" disabled={cargando || equipos.length === 0} type="submit">Guardar asignación</button>
            </form>
          </details>
        </header>
        {!cargando && asignaciones.length === 0 && !error ? <p className={styles.sinAsignaciones}>Todavía no has asignado equipos a una misión.</p> : null}
        <ul className={styles.listaAsignaciones}>
        {asignaciones.map((asignacion) => (
          <li className={styles.asignacion} key={asignacion.id}>
            <div><p className="kicker">Asignación · #{asignacion.id}</p><strong>{equipos.find((equipo) => equipo.id === asignacion.equipoId)?.nombre ?? `Equipo #${asignacion.equipoId}`}</strong><span>Misión #{asignacion.misionId}</span></div>
            <div className={styles.acciones}>
              <button className={styles.botonSecundario} type="button" disabled={cargando} onClick={() => void ejecutar(() => obtenerAsignacion(sesion.token, asignacion.id))}>Consultar</button>
              <button className={styles.botonSecundario} type="button" disabled={cargando} onClick={() => void ejecutar(() => actualizarAsignacion(sesion.token, asignacion.id, { misionId: asignacion.misionId === 1 ? 2 : 1 }))}>Editar (PATCH)</button>
              <button className={styles.botonSecundario} type="button" disabled={cargando} onClick={() => void ejecutar(() => reemplazarAsignacion(sesion.token, asignacion.id, { equipoId: asignacion.equipoId, misionId: asignacion.misionId }))}>Reemplazar (PUT)</button>
              <button className={styles.botonPeligro} type="button" disabled={cargando} onClick={() => void ejecutar(() => eliminarAsignacion(sesion.token, asignacion.id))}>Eliminar</button>
            </div>
          </li>
        ))}
        </ul>
      </section>

      <details className={styles.crearEquipo}>
        <summary>Crear un equipo desde sus IDs de héroes</summary>
        <form className={styles.formulario} onSubmit={enviarEquipo}>
          <label htmlFor="rest-nombre-equipo">Nombre del equipo</label>
          <input id="rest-nombre-equipo" name="nombre" minLength={3} maxLength={60} autoComplete="off" required value={nombre} onChange={(evento) => setNombre(evento.target.value)} />
          <label htmlFor="rest-integrantes">IDs de héroes, separados por coma</label>
          <input id="rest-integrantes" name="integrantes" value={integrantes} onChange={(evento) => setIntegrantes(evento.target.value)} placeholder="Por ejemplo: 2, 7" />
          <small>Escribe entre 2 y 4 IDs distintos.</small>
          <button className="boton-primario" disabled={cargando} type="submit">Crear equipo</button>
        </form>
      </details>
    </section>
  );
}
