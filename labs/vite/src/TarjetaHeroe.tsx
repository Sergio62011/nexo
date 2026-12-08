import type { CSSProperties } from "react";
import type { Heroe } from "@dominio/tipos";

type TarjetaHeroeProps = {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
};

export function TarjetaHeroe({ heroe, onReclutar }: TarjetaHeroeProps) {
  const estiloRetrato: CSSProperties | undefined = heroe.arte
    ? {
        backgroundImage: `url("${heroe.arte.retrato}")`,
        backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
        backgroundPosition: `${heroe.arte.columnas > 1 ? (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100 : 0}% ${heroe.arte.filas > 1 ? (heroe.arte.fila / (heroe.arte.filas - 1)) * 100 : 0}%`,
      }
    : undefined;

  return (
    <article className="tarjeta-heroe superficie">
      {heroe.arte && (
        <div
          className="retrato"
          role="img"
          aria-label={`Retrato de ${heroe.nombre}`}
          style={estiloRetrato}
        />
      )}
      <div className="ficha">
        <small>{heroe.rol}</small>
        <h3>{heroe.nombre}</h3>
        <p>{heroe.coste} créditos</p>
        <dl className="estadisticas">
          {(["fuerza", "inteligencia", "velocidad"] as const).map((atributo) => (
            <div key={atributo}>
              <dt>{atributo}</dt>
              <dd>{heroe[atributo]}</dd>
            </div>
          ))}
        </dl>
        <button
          className="boton-primario"
          type="button"
          onClick={() => onReclutar(heroe)}
          aria-label={`Reclutar a ${heroe.nombre}`}
        >
          Reclutar
        </button>
      </div>
    </article>
  );
}
