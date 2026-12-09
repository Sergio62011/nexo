"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Mision } from "@dominio/tipos";
import { useSesion } from "../context/sesion";
import { listarLugares, listarMisiones, publicarMision, type EntradaMision, type Lugar } from "../lib/operaciones";
import styles from "./PanelCoordinacion.module.css";

const ROLES = ["Vanguardia", "Control", "Soporte"] as const;

function esMision(valor: unknown): valor is Mision {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) return false;
  const datos = valor as Record<string, unknown>;
  return (
    typeof datos.id === "number" && Number.isInteger(datos.id) && datos.id > 0 &&
    typeof datos.nombre === "string" &&
    typeof datos.lugarId === "number" && Number.isInteger(datos.lugarId) && datos.lugarId > 0 &&
    typeof datos.presupuesto === "number" && Number.isFinite(datos.presupuesto) &&
    typeof datos.objetivo === "number" && Number.isFinite(datos.objetivo) &&
    Array.isArray(datos.rolesRequeridos) && datos.rolesRequeridos.every((rol) => typeof rol === "string")
  );
}

function mensajeError(fallo: unknown) {
  if (fallo instanceof TypeError) return "No hubo conexión con NEXO. Comprueba internet y vuelve a cargar los lugares.";
  if (typeof fallo === "object" && fallo !== null && "status" in fallo && typeof fallo.status === "number") {
    if (fallo.status === 403) return "Acceso denegado: esta cuenta no tiene permiso para publicar misiones.";
    return `HTTP ${fallo.status}: ${fallo instanceof Error ? fallo.message : "La API rechazó la solicitud."}`;
  }
  return fallo instanceof Error ? fallo.message : "No se pudo completar la operación.";
}

export function PanelCoordinacion() {
  const { sesion, limpiarSesion } = useSesion();
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [misiones, setMisiones] = useState<Mision[]>([]);
  const [nombre, setNombre] = useState("");
  const [lugarId, setLugarId] = useState("");
  const [presupuesto, setPresupuesto] = useState(100);
  const [objetivo, setObjetivo] = useState(180);
  const [roles, setRoles] = useState<Array<(typeof ROLES)[number]>>([]);
  const [cargando, setCargando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);

  const cargarDatos = useCallback(async () => {
    if (!sesion || sesion.usuario.rol !== "coordinador") return;
    setCargando(true);
    setError(null);
    try {
      const [listaLugares, listaMisiones] = await Promise.all([
        listarLugares(sesion.token),
        listarMisiones(sesion.token),
      ]);
      setLugares(listaLugares);
      setMisiones(listaMisiones);
      setLugarId((actual) => actual || String(listaLugares[0]?.id ?? ""));
    } catch (fallo) {
      setError(mensajeError(fallo));
      if (typeof fallo === "object" && fallo !== null && "status" in fallo && fallo.status === 401) {
        limpiarSesion();
      }
    } finally {
      setCargando(false);
    }
  }, [sesion, limpiarSesion]);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  function alternarRol(rol: (typeof ROLES)[number], marcado: boolean) {
    setRoles((actuales) => marcado ? [...actuales, rol] : actuales.filter((actual) => actual !== rol));
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!sesion || sesion.usuario.rol !== "coordinador" || enviando) return;
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      setError("Escribe el nombre de la misión.");
      return;
    }
    if (!Number.isInteger(presupuesto) || presupuesto < 1 || presupuesto > 1000) {
      setError("El presupuesto debe ser un entero entre 1 y 1000 créditos.");
      return;
    }
    if (!Number.isInteger(objetivo) || objetivo < 1 || objetivo > 400) {
      setError("El objetivo debe ser un entero entre 1 y 400 puntos.");
      return;
    }
    if (!lugarId || !lugares.some((lugar) => lugar.id === Number(lugarId))) {
      setError("Selecciona un lugar disponible.");
      return;
    }
    if (roles.length === 0 || new Set(roles).size !== roles.length) {
      setError("Selecciona uno o más roles requeridos, sin repetir.");
      return;
    }

    const datos: EntradaMision = {
      nombre: nombreLimpio,
      lugarId: Number(lugarId),
      presupuesto,
      objetivo,
      rolesRequeridos: roles,
    };
    setEnviando(true);
    setError(null);
    setResultado(null);
    try {
      const respuesta = await publicarMision(sesion.token, datos);
      if (!esMision(respuesta)) throw new Error("La API creó una respuesta con formato inválido.");
      setMisiones((actuales) => [respuesta, ...actuales.filter((mision) => mision.id !== respuesta.id)]);
      setResultado(`Misión «${respuesta.nombre}» publicada con ID ${respuesta.id}. Quedó asociada a esta cuenta.`);
      setNombre("");
    } catch (fallo) {
      setError(mensajeError(fallo));
      if (typeof fallo === "object" && fallo !== null && "status" in fallo && fallo.status === 401) {
        limpiarSesion();
      }
    } finally {
      setEnviando(false);
    }
  }

  if (!sesion) {
    return (
      <section className={styles.aviso}>
        <p>Inicia sesión con tu cuenta coordinadora para gestionar misiones.</p>
        <Link className="boton-primario" href="/ingresar?returnTo=%2Fcoordinacion">Ingresar</Link>
      </section>
    );
  }

  if (sesion.usuario.rol !== "coordinador") {
    return (
      <section className={styles.aviso} role="alert">
        <p>Esta vista requiere el rol coordinador. El registro normal crea cuentas de operador; solicita a la docente que habilite tu cuenta.</p>
        <Link href="/">Volver a campaña</Link>
      </section>
    );
  }

  return (
    <div className={styles.panel}>
      <section className={styles.formularioPanel} aria-labelledby="titulo-publicar">
        <header className={styles.cabeceraPanel}>
          <div>
            <p className="kicker">Herramientas de coordinación</p>
            <h2 id="titulo-publicar">Publicar una misión</h2>
            <p>Define el objetivo operativo y los requisitos. La misión queda privada para esta cuenta.</p>
          </div>
          <span className={styles.insignia}>Coordinador</span>
        </header>

        {error && <div className={styles.error} role="alert"><p>{error}</p></div>}
        {resultado && <div className={styles.exito} role="status"><p>{resultado}</p></div>}

        <form className={styles.formulario} onSubmit={enviar}>
          <label htmlFor="mision-nombre">Nombre de la misión</label>
          <input id="mision-nombre" required maxLength={100} value={nombre} onChange={(evento) => setNombre(evento.target.value)} placeholder="Ej. Rescate del puerto" />

          <label htmlFor="mision-lugar">Lugar de operación</label>
          <select id="mision-lugar" required value={lugarId} onChange={(evento) => setLugarId(evento.target.value)} disabled={cargando || lugares.length === 0}>
            <option value="">{cargando ? "Cargando lugares…" : "Selecciona un lugar"}</option>
            {lugares.map((lugar) => <option value={lugar.id} key={lugar.id}>{lugar.nombre}</option>)}
          </select>

          <div className={styles.camposNumericos}>
            <div>
              <label htmlFor="mision-presupuesto">Presupuesto · créditos</label>
              <input id="mision-presupuesto" type="number" min="1" max="1000" step="1" required value={presupuesto} onChange={(evento) => setPresupuesto(Number(evento.target.value))} />
            </div>
            <div>
              <label htmlFor="mision-objetivo">Potencia mínima</label>
              <input id="mision-objetivo" type="number" min="1" max="400" step="1" required value={objetivo} onChange={(evento) => setObjetivo(Number(evento.target.value))} />
            </div>
          </div>

          <fieldset className={styles.roles}>
            <legend>Roles requeridos</legend>
            {ROLES.map((rol) => (
              <label key={rol}>
                <input type="checkbox" checked={roles.includes(rol)} onChange={(evento) => alternarRol(rol, evento.target.checked)} />
                {rol}
              </label>
            ))}
          </fieldset>

          <button className="boton-primario" type="submit" disabled={enviando || cargando || lugares.length === 0}>
            {enviando ? "Publicando misión…" : "Publicar misión"}
          </button>
        </form>
      </section>

      <section className={styles.listaMisiones} aria-labelledby="titulo-misiones-coordinador">
        <header className={styles.cabeceraLista}>
          <div>
            <p className="kicker">Operaciones disponibles</p>
            <h2 id="titulo-misiones-coordinador">Misiones de la API</h2>
          </div>
          <button className={styles.botonSecundario} type="button" onClick={() => void cargarDatos()} disabled={cargando}>
            {cargando ? "Actualizando…" : "Actualizar"}
          </button>
        </header>
        {cargando && misiones.length === 0 ? <p role="status">Cargando misiones…</p> : null}
        {!cargando && misiones.length === 0 && !error ? <p className={styles.vacio}>No hay misiones disponibles para esta cuenta.</p> : null}
        <ul>
          {misiones.map((mision) => (
            <li key={mision.id}>
              <div>
                <p className="kicker">Misión · #{mision.id}</p>
                <h3>{mision.nombre}</h3>
                <p>{mision.presupuesto} créditos · {mision.objetivo} puntos · {mision.rolesRequeridos.join(" + ")}</p>
              </div>
              <Link href={`/equipos/guardados?misionId=${mision.id}`}>Asignar equipo ↗</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
