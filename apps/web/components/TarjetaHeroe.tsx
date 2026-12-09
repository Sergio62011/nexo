"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import type { Heroe } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { ExpedienteHeroe } from "./ExpedienteHeroe";
import styles from "./TarjetaHeroe.module.css";

const ATLAS_CUERPOS =
  "https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/cuerpos-completos.png";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
};

export function TarjetaHeroe({ heroe, seleccionada: seleccionadaProp }: Props) {
  const { ids, despachar } = useEquipo();
  const [expedienteAbierto, setExpedienteAbierto] = useState(false);
  const seleccionada = seleccionadaProp ?? ids.includes(heroe.id);
  const estiloRetrato: CSSProperties | undefined = heroe.arte
    ? {
        backgroundImage: `url("${ATLAS_CUERPOS}")`,
        backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
        backgroundPosition: `${heroe.arte.columnas > 1 ? (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100 : 0}% ${heroe.arte.filas > 1 ? (heroe.arte.fila / (heroe.arte.filas - 1)) * 100 : 0}%`,
      }
    : undefined;

  return (
    <article
      className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}
      aria-label={`Héroe ${heroe.nombre}${seleccionada ? ", seleccionado" : ""}`}
      onClick={(evento) => {
        if (evento.target instanceof Element && evento.target.closest("button, a, dialog")) {
          return;
        }
        setExpedienteAbierto(true);
      }}
    >
      <div className={styles.imagen}>
        {heroe.arte && (
          <button
            className={styles.retrato}
            type="button"
            aria-label={`Abrir expediente de ${heroe.nombre}`}
            style={estiloRetrato}
            onClick={() => setExpedienteAbierto(true)}
          />
        )}
        <span className={styles.rol}>{heroe.rol}</span>
        {seleccionada ? (
          <span className={styles.enEquipo}>En tu equipo</span>
        ) : (
          <button
            className={styles.expediente}
            type="button"
            onClick={() => setExpedienteAbierto(true)}
          >
            Ver expediente ↗
          </button>
        )}
      </div>
      <div className={styles.cuerpo}>
        <div className={styles.identidad}>
          <div>
            <p className={styles.tipo}>{heroe.poder ?? "Agente NEXO"}</p>
            <h3 className={styles.nombre}>
              <EnlaceHeroe heroe={heroe} onSeleccionar={() => setExpedienteAbierto(true)} />
            </h3>
          </div>
          <p className={styles.coste}>
            <strong>{heroe.coste}</strong>
            <small>créditos</small>
          </p>
        </div>
        <dl className={styles.estadisticas}>
          {(["fuerza", "inteligencia", "velocidad"] as const).map((atributo) => (
            <div key={atributo}>
              <dt>{atributo === "inteligencia" ? "Intelecto" : atributo}</dt>
              <dd>{heroe[atributo]}</dd>
              <span className={styles.barra} aria-hidden="true">
                <span style={{ width: `${Math.min(100, Math.max(0, heroe[atributo]))}%` }} />
              </span>
            </div>
          ))}
        </dl>
        <div className={styles.acciones}>
          <button
            className={styles.botonReclutar}
            type="button"
            disabled={!seleccionada && ids.length >= 4}
            onClick={() => despachar({ tipo: seleccionada ? "retirar" : "añadir", id: heroe.id })}
          >
            {seleccionada
              ? "✓ En equipo · retirar"
              : ids.length >= 4
                ? "Equipo completo"
                : "+ Reclutar agente"}
          </button>
        </div>
      </div>
      {expedienteAbierto && (
        <ExpedienteHeroe
          heroe={heroe}
          seleccionada={seleccionada}
          onCerrar={() => setExpedienteAbierto(false)}
          onReclutar={() => despachar({ tipo: seleccionada ? "retirar" : "añadir", id: heroe.id })}
        />
      )}
    </article>
  );
}
