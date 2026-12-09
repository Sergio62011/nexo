"use client";

import styles from "./EnlaceHeroe.module.css";

type HeroeEnlace = { id: number; nombre: string };

export function rutaHeroe(id: number): string {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("El ID del héroe debe ser un entero positivo.");
  }
  return `/heroes/${id}`;
}

export function EnlaceHeroe({
  heroe,
  onSeleccionar,
}: {
  heroe: HeroeEnlace;
  onSeleccionar?: () => void;
}) {
  return (
    <a
      className={styles.enlace}
      href={rutaHeroe(heroe.id)}
      onClick={(evento) => {
        if (
          !onSeleccionar ||
          evento.metaKey ||
          evento.ctrlKey ||
          evento.shiftKey ||
          evento.altKey
        ) {
          return;
        }
        evento.preventDefault();
        onSeleccionar();
      }}
    >
      {heroe.nombre}
    </a>
  );
}
