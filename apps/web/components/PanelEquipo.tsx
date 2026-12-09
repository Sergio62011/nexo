"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { Heroe, Mision } from "@dominio/tipos";
import { resumirEquipo } from "@dominio/resumir";
import { useForm, useWatch } from "react-hook-form";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { equipoSchema, type DatosEquipo } from "../lib/formulario";
import { crearAsignacion, crearEquipo, type Equipo } from "../lib/operaciones";
import { interpretarEquipo } from "../lib/respuestaEquipo";
import styles from "./PanelEquipo.module.css";

type Props = { mision: Mision; heroes: Heroe[] };

function estiloArteMiniatura(heroe: Heroe): CSSProperties | undefined {
  if (!heroe.arte) return undefined;
  return {
    backgroundImage: `url("${heroe.arte.retrato}")`,
    backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
    backgroundPosition: `${heroe.arte.columnas > 1 ? (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100 : 0}% ${heroe.arte.filas > 1 ? (heroe.arte.fila / (heroe.arte.filas - 1)) * 100 : 0}%`,
  };
}

export function PanelEquipo({ mision, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [errorFormato, setErrorFormato] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);
  const [equipoPendiente, setEquipoPendiente] = useState<Equipo | null>(null);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<DatosEquipo>({
    resolver: zodResolver(equipoSchema),
    defaultValues: { nombre: "", integrantes: [0, 0] },
  });

  useEffect(() => {
    setValue("integrantes", ids.length > 0 ? ids : [0, 0], { shouldValidate: true });
  }, [ids, setValue]);

  const integrantesFormulario = useWatch({ control, name: "integrantes" });
  const heroesSeleccionados = ids
    .map((id) => heroes.find((heroe) => heroe.id === id))
    .filter((heroe): heroe is Heroe => Boolean(heroe));
  const resumen = resumirEquipo(heroesSeleccionados);
  const cumplePlazas = ids.length >= 2 && ids.length <= 4;
  const cumplePresupuesto = resumen.coste <= mision.presupuesto;
  const cumplePotencia = resumen.potencia >= mision.objetivo;
  const cumpleRoles = mision.rolesRequeridos.every((rol) => resumen.roles.includes(rol));
  const cumpleRequisitos = cumplePlazas && cumplePresupuesto && cumplePotencia && cumpleRoles;
  const requisitos = [
    { cumple: cumplePlazas, texto: `${ids.length} de 4 plazas · mínimo 2` },
    {
      cumple: cumplePresupuesto,
      texto: `${mision.presupuesto - resumen.coste} créditos disponibles`,
    },
    {
      cumple: cumplePotencia,
      texto: cumplePotencia
        ? "Objetivo de potencia alcanzado"
        : `Faltan ${mision.objetivo - resumen.potencia} puntos de potencia`,
    },
    ...mision.rolesRequeridos.map((rol) => ({
      cumple: resumen.roles.includes(rol),
      texto: `Rol ${rol}`,
    })),
  ];
  const porcentajeCoste =
    mision.presupuesto > 0 ? Math.min(100, (resumen.coste / mision.presupuesto) * 100) : 0;
  const porcentajePotencia =
    mision.objetivo > 0 ? Math.min(100, (resumen.potencia / mision.objetivo) * 100) : 0;

  function buscarAjustes() {
    document.getElementById("heroes")?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("buscar-heroe")?.focus({ preventScroll: true });
  }

  async function guardarEquipo(datosFormulario: DatosEquipo) {
    if (!sesion || cargando) return;
    if (!cumpleRequisitos && !equipoPendiente) {
      const faltantes = requisitos.filter((requisito) => !requisito.cumple).map((requisito) => requisito.texto);
      setErrorServidor(`No se envió el equipo. Corrige estos requisitos: ${faltantes.join("; ")}.`);
      return;
    }
    const validacion = equipoSchema.safeParse(datosFormulario);
    if (!validacion.success) return;

    setCargando(true);
    setErrorServidor(null);
    setErrorFormato(null);
    setResultado(null);
    let equipoConfirmado = equipoPendiente;
    try {
      if (!equipoConfirmado) {
        const respuesta = await crearEquipo(sesion.token, validacion.data);
        const interpretado = interpretarEquipo(respuesta);
        if (!interpretado.ok) {
          setErrorFormato(interpretado.error);
          return;
        }
        equipoConfirmado = interpretado.equipo;
        setEquipoPendiente(equipoConfirmado);
      }
      await crearAsignacion(sesion.token, {
        equipoId: equipoConfirmado.id,
        misionId: mision.id,
      });
      setResultado(
        `Equipo «${equipoConfirmado.nombre}» guardado y asignado a «${mision.nombre}».`,
      );
      setEquipoPendiente(null);
      reset({ nombre: "", integrantes: ids.length > 0 ? ids : [0, 0] });
    } catch (fallo) {
      const detalle =
        fallo instanceof TypeError
          ? "No hubo conexión con NEXO."
          : typeof fallo === "object" &&
              fallo !== null &&
              "status" in fallo &&
              typeof fallo.status === "number"
            ? `HTTP ${fallo.status}: ${fallo instanceof Error ? fallo.message : "Solicitud rechazada."}`
            : fallo instanceof Error
              ? fallo.message
              : "La solicitud fue rechazada.";
      if (
        typeof fallo === "object" &&
        fallo !== null &&
        "status" in fallo &&
        fallo.status === 401
      ) {
        if (equipoConfirmado) {
          setErrorServidor(
            `El equipo «${equipoConfirmado.nombre}» sí se guardó, pero la sesión expiró antes de asignarlo a la misión. Inicia sesión para reintentar.`,
          );
        }
        limpiarSesion();
        return;
      }
      setErrorServidor(
        equipoConfirmado
          ? `El equipo «${equipoConfirmado.nombre}» sí se guardó, pero falló la asignación a «${mision.nombre}». ${detalle}`
          : `No se pudo guardar el equipo. ${detalle}`,
      );
    } finally {
      setCargando(false);
    }
  }

  async function reintentarAsignacion() {
    if (!sesion || !equipoPendiente || cargando) return;
    setCargando(true);
    setErrorServidor(null);
    setResultado(null);
    try {
      await crearAsignacion(sesion.token, {
        equipoId: equipoPendiente.id,
        misionId: mision.id,
      });
      setResultado(
        `Equipo «${equipoPendiente.nombre}» guardado y asignado a «${mision.nombre}».`,
      );
      setEquipoPendiente(null);
      reset({ nombre: "", integrantes: ids.length > 0 ? ids : [0, 0] });
    } catch (fallo) {
      const detalle =
        typeof fallo === "object" &&
        fallo !== null &&
        "status" in fallo &&
        typeof fallo.status === "number"
          ? `HTTP ${fallo.status}: ${fallo instanceof Error ? fallo.message : "Solicitud rechazada."}`
          : fallo instanceof Error
            ? fallo.message
            : "No se pudo conectar con NEXO.";
      if (
        typeof fallo === "object" &&
        fallo !== null &&
        "status" in fallo &&
        fallo.status === 401
      ) {
        setErrorServidor(
          `El equipo «${equipoPendiente.nombre}» sigue guardado, pero la sesión expiró. Inicia sesión para reintentar la asignación.`,
        );
        limpiarSesion();
      } else {
        setErrorServidor(
          `El equipo «${equipoPendiente.nombre}» sí está guardado; no se pudo completar la asignación. ${detalle}`,
        );
      }
    } finally {
      setCargando(false);
    }
  }

  function formularioInvalido() {
    setErrorServidor(
      ids.length < 2
        ? "Recluta al menos dos héroes antes de guardar el equipo."
        : "Revisa el nombre del equipo y los campos marcados antes de volver a intentar.",
    );
  }

  return (
    <aside className={styles.panel} aria-label="Planificador de misión">
      <header className={styles.cabecera}>
        <p className="kicker">Planificador de misión</p>
        <span className={styles.estado}>En preparación</span>
      </header>

      <section className={styles.mision}>
        <h2>{mision.nombre}</h2>
        <p>{mision.descripcion ?? "Consulta el briefing para conocer las condiciones de esta misión."}</p>
        <Link href="#briefing-mision">Ver requisitos de esta misión ↗</Link>
      </section>

      <div className={styles.condiciones}>
        <div className={styles.datosResumen}>
          <strong>2–4 héroes</strong>
          <span>·</span>
          <strong>Máx. {mision.presupuesto} cr.</strong>
          <span>·</span>
          <strong>Mín. {mision.objetivo} pts</strong>
        </div>
        <p>
          Roles: <strong>{mision.rolesRequeridos.join(" + ") || "Sin restricciones"}</strong>
        </p>
      </div>

      <dl className={styles.datosMision}>
        <div>
          <dt>Riesgo</dt>
          <dd>{mision.riesgo ?? "No especificado"}</dd>
        </div>
        <div>
          <dt>Objetivo</dt>
          <dd>{mision.objetivo} pts</dd>
        </div>
      </dl>

      <section className={styles.formacion} aria-labelledby="titulo-formacion">
        <header>
          <h3 id="titulo-formacion">
            Tu formación <span>{ids.length}/4</span>
          </h3>
          <button
            type="button"
            onClick={() => despachar({ tipo: "vaciar" })}
            disabled={ids.length === 0}
          >
            Vaciar
          </button>
        </header>
        <ul className={styles.plazas}>
          {Array.from({ length: 4 }, (_, indice) => {
            const heroe = heroesSeleccionados[indice];
            return (
              <li key={heroe?.id ?? `plaza-${indice}`}>
                {heroe ? (
                  <div className={styles.plazaOcupada}>
                    {heroe.arte ? (
                      <span
                        className={`${styles.iconoPlaza} ${styles.retratoPlaza}`}
                        role="img"
                        aria-label={`Retrato de ${heroe.nombre}`}
                        style={estiloArteMiniatura(heroe)}
                      />
                    ) : (
                      <span className={styles.iconoPlaza} aria-hidden="true">
                        {heroe.nombre.slice(0, 1)}
                      </span>
                    )}
                    <span className={styles.nombrePlaza}>
                      <strong>{heroe.nombre}</strong>
                      <small>{heroe.rol}</small>
                    </span>
                    <button
                      type="button"
                      aria-label={`Retirar a ${heroe.nombre}`}
                      onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
                    >
                      Retirar
                    </button>
                  </div>
                ) : (
                  <Link className={styles.plazaVacia} href="#heroes">
                    <span className={styles.iconoPlaza} aria-hidden="true">
                      +
                    </span>
                    <span>Recluta un agente</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section
        className={styles.metricas}
        aria-label="Presupuesto y potencia del equipo"
        aria-live="polite"
      >
        <div className={styles.medidor}>
          <div>
            <span>Presupuesto</span>
            <strong>
              {resumen.coste} <small>/ {mision.presupuesto} cr.</small>
            </strong>
          </div>
          <div
            className={styles.barra}
            role="progressbar"
            aria-label="Presupuesto usado"
            aria-valuemin={0}
            aria-valuemax={mision.presupuesto}
            aria-valuenow={Math.min(resumen.coste, mision.presupuesto)}
          >
            <span style={{ width: `${porcentajeCoste}%` }} />
          </div>
        </div>
        <div className={styles.medidor}>
          <div>
            <span>Potencia del equipo</span>
            <strong>
              {resumen.potencia} <small>/ {mision.objetivo}</small>
            </strong>
          </div>
          <div
            className={styles.barra}
            role="progressbar"
            aria-label="Potencia alcanzada"
            aria-valuemin={0}
            aria-valuemax={mision.objetivo}
            aria-valuenow={Math.min(resumen.potencia, mision.objetivo)}
          >
            <span style={{ width: `${porcentajePotencia}%` }} />
          </div>
        </div>
      </section>

      <ul className={styles.requisitos} aria-label="Requisitos de la misión">
        {requisitos.map((requisito) => (
          <li key={requisito.texto} data-cumple={requisito.cumple}>
            <span aria-hidden="true">{requisito.cumple ? "✓" : "○"}</span>
            {requisito.texto}
          </li>
        ))}
      </ul>

      <section className={styles.preparacion}>
        <p className="kicker">Preparando el despliegue</p>
        <p>
          Completa los requisitos o solicita una propuesta que conserve tantos héroes como sea
          posible.
        </p>
        <button className="boton-primario" type="button" onClick={buscarAjustes}>
          Buscar ajustes para mi equipo <span aria-hidden="true">↗</span>
        </button>
        <p className={styles.nota}>
          Laboratorio interactivo · La formación permanece en esta sesión. Guardar el equipo en NEXO
          requiere iniciar sesión.
        </p>
      </section>

      <details className={styles.guardar}>
        <summary>Guardar formación en NEXO</summary>
        <form className={styles.formulario} onSubmit={handleSubmit(guardarEquipo, formularioInvalido)} noValidate>
          <label htmlFor="nombre-equipo">Nombre del equipo</label>
          <input
            id="nombre-equipo"
            autoComplete="off"
            placeholder="Ej. Guardianes del puerto"
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? "error-nombre-equipo" : undefined}
            {...register("nombre")}
          />
          {errors.nombre?.message && (
            <p className={styles.error} id="error-nombre-equipo" role="alert">
              {errors.nombre.message}
            </p>
          )}
          {(integrantesFormulario ?? []).map((_, indice) => (
            <input
              key={`integrante-${indice}`}
              type="number"
              hidden
              {...register(`integrantes.${indice}`, { valueAsNumber: true })}
            />
          ))}
          {!sesion ? (
            <p className={styles.iniciarSesion}>
              Inicia sesión para guardar esta formación.{" "}
              <Link href={`/ingresar?returnTo=${encodeURIComponent(`/formacion/${mision.id}`)}`}>
                Ingresar ↗
              </Link>
            </p>
          ) : (
            <button className="boton-primario" type="submit" disabled={cargando}>
              {cargando ? "Guardando y asignando…" : equipoPendiente ? "Reintentar asignación" : "Guardar equipo y asignar misión"}
            </button>
          )}
          {sesion && (
            <Link className={styles.enlaceGuardados} href="/equipos/guardados">
              Ver equipos guardados ↗
            </Link>
          )}
        </form>
      </details>
      {cargando && (
        <p className={styles.resultado} role="status">
          Guardando equipo en NEXO…
        </p>
      )}
      {errorServidor && (
        <div className={styles.error} role="alert">
          <p>{errorServidor}</p>
          {equipoPendiente && (
            <button className="boton-primario" type="button" disabled={cargando} onClick={() => void reintentarAsignacion()}>
              Reintentar asignación del equipo guardado
            </button>
          )}
        </div>
      )}
      {errorFormato && (
        <p className={styles.error} role="alert">
          Respuesta inválida de la API: {errorFormato}
        </p>
      )}
      {resultado && (
        <p className={styles.resultado} role="status">
          {resultado}
        </p>
      )}
    </aside>
  );
}
