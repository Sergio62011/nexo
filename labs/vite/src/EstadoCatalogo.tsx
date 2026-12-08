import { Aviso } from "./Aviso";

export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

export function EstadoCatalogo(props: Props) {
  if (props.estado === "cargando") {
    return <Aviso tipo="estado">Buscando héroes…</Aviso>;
  }

  if (props.estado === "error") {
    return (
      <Aviso tipo="error">
        <p>{props.error ?? "No se pudo cargar el catálogo."}</p>
        <button className="boton-primario" type="button" onClick={props.onReintentar}>
          Reintentar
        </button>
      </Aviso>
    );
  }

  if (props.heroes.length === 0) {
    return <Aviso tipo="informacion">Sin héroes</Aviso>;
  }

  return (
    <ul className="catalogo-panel" aria-label="Selección rápida de héroes">
      {props.heroes.map((heroe) => (
        <li key={heroe.id}>
          <button
            className="boton-primario"
            type="button"
            onClick={() => props.onSeleccionar(heroe.id)}
          >
            {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}
