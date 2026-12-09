"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { CSSProperties } from "react";
import type { Heroe } from "@dominio/tipos";
import { esHeroe } from "@dominio/catalogo";
import { obtenerHeroe } from "@/lib/servicios";
import styles from "./ExpedienteHeroe.module.css";

const ATLAS_CUERPOS =
  "https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/cuerpos-completos.png";
const suscribirPortal = () => () => {};
const obtenerPortalServidor = () => null;
const obtenerPortalCliente = () => document.body;

type Props = {
  heroe: Heroe;
  seleccionada: boolean;
  onCerrar: () => void;
  onReclutar: () => void;
  presentacion?: "modal" | "pagina";
  cargarDetalle?: boolean;
};

export function ExpedienteHeroe({
  heroe,
  seleccionada,
  onCerrar,
  onReclutar,
  presentacion = "modal",
  cargarDetalle = true,
}: Props) {
  const dialogo = useRef<HTMLElement>(null);
  const destinoPortal = useSyncExternalStore(
    suscribirPortal,
    obtenerPortalCliente,
    obtenerPortalServidor,
  );
  const [datos, setDatos] = useState(heroe);
  const [cargando, setCargando] = useState(cargarDetalle);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const arte: CSSProperties | undefined = datos.arte
    ? {
        backgroundImage: `url("${ATLAS_CUERPOS}")`,
        backgroundSize: `${datos.arte.columnas * 100}% ${datos.arte.filas * 100}%`,
        backgroundPosition: `${datos.arte.columnas > 1 ? (datos.arte.columna / (datos.arte.columnas - 1)) * 100 : 0}% ${datos.arte.filas > 1 ? (datos.arte.fila / (datos.arte.filas - 1)) * 100 : 0}%`,
      }
    : undefined;

  useEffect(() => {
    if (presentacion !== "modal") return;
    const elemento = dialogo.current;
    if (!elemento) return;
    const focoAnterior =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    elemento.focus();

    function gestionarTeclado(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        evento.preventDefault();
        onCerrar();
        return;
      }
      if (evento.key !== "Tab" || !elemento) return;
      const controles = elemento.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (controles.length === 0) {
        evento.preventDefault();
        elemento.focus();
        return;
      }
      const primero = controles[0];
      const ultimo = controles[controles.length - 1];
      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primero.focus();
      }
    }

    document.addEventListener("keydown", gestionarTeclado);
    return () => {
      document.removeEventListener("keydown", gestionarTeclado);
      focoAnterior?.focus();
    };
  }, [onCerrar, destinoPortal, presentacion]);

  useEffect(() => {
    if (!cargarDetalle) return;
    const controller = new AbortController();
    void obtenerHeroe(heroe.id, controller.signal)
      .then((respuesta: unknown) => {
        if (!esHeroe(respuesta)) throw new Error("Respuesta inválida");
        setDatos((actual) => ({ ...actual, ...respuesta }));
      })
      .catch((fallo: unknown) => {
        if (controller.signal.aborted) return;
        setError(fallo instanceof Error ? fallo.message : "No se pudo cargar el expediente.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });
    return () => controller.abort();
  }, [cargarDetalle, heroe.id, intento]);

  const ficha = (
    <section
      ref={dialogo}
      className={styles.dialogo}
      role={presentacion === "modal" ? "dialog" : undefined}
      aria-modal={presentacion === "modal" ? true : undefined}
      tabIndex={-1}
      aria-labelledby="expediente-nombre"
      aria-describedby="expediente-descripcion"
      onClick={(evento) => evento.stopPropagation()}
    >
      <div className={styles.contenido}>
        <div className={styles.encabezado}>
          <p className="kicker">Expediente / {datos.rol}</p>
          <button className={styles.cerrar} type="button" onClick={onCerrar} autoFocus>
            {presentacion === "modal" ? "Cerrar ×" : "← Volver al catálogo"}
          </button>
        </div>
        <div className={styles.detalle}>
          <figure className={styles.retrato}>
            {heroe.arte ? (
              <div
                className={styles.figura}
                role="img"
                aria-label={`Cuerpo completo de ${datos.nombre}`}
                style={arte}
              />
            ) : (
              <span className={styles.inicial}>{datos.nombre.slice(0, 1)}</span>
            )}
            <figcaption>NEXO / {String(datos.id).padStart(2, "0")}</figcaption>
          </figure>
          <div className={styles.informacion}>
            <h2 id="expediente-nombre">{datos.nombre}</h2>
            <p id="expediente-descripcion" className={styles.descripcion}>
              {datos.descripcion ??
                `${datos.nombre} forma parte de la red NEXO. Su especialidad es ${datos.rol.toLowerCase()} y su afinidad es ${(datos.poder ?? "trabajo en equipo").toLowerCase()}.`}
            </p>
            <div className={styles.resumen}>
              <span>
                Poder <strong>{datos.poder ?? datos.rol}</strong>
              </span>
              <span>{datos.coste} créditos</span>
            </div>
            <dl className={styles.estadisticas}>
              {(
                [
                  ["Fuerza", datos.fuerza],
                  ["Inteligencia", datos.inteligencia],
                  ["Velocidad", datos.velocidad],
                ] as const
              ).map(([nombre, valor]) => (
                <div key={nombre}>
                  <dt>{nombre}</dt>
                  <dd>
                    {valor}
                    <span> / 100</span>
                  </dd>
                  <div className={styles.barra} aria-hidden="true">
                    <span style={{ width: `${Math.min(100, Math.max(0, valor))}%` }} />
                  </div>
                </div>
              ))}
            </dl>
            {cargando && (
              <p className={styles.estado} role="status">
                Actualizando expediente…
              </p>
            )}
            {error && (
              <div className={styles.error} role="alert">
                <p>{error}</p>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setCargando(true);
                    setIntento((valor) => valor + 1);
                  }}
                >
                  Reintentar
                </button>
              </div>
            )}
            <button
              className={styles.reclutar}
              type="button"
              onClick={() => {
                onReclutar();
                onCerrar();
              }}
            >
              {seleccionada ? "Retirar del equipo" : "Reclutar"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );

  if (presentacion === "pagina") {
    return <main className={styles.pagina}>{ficha}</main>;
  }
  if (!destinoPortal) return null;

  return createPortal(
    <div
      className={styles.fondoModal}
      onClick={(evento) => {
        evento.stopPropagation();
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      {ficha}
    </div>,
    destinoPortal,
  );
}
