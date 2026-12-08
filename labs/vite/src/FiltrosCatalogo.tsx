import type { ValoresFiltros } from "./FormularioFiltros";
import { FormularioFiltros } from "./FormularioFiltros";

type FiltrosCatalogoProps = ValoresFiltros & {
  roles: string[];
  onNombreChange: (nombre: string) => void;
  onRolChange: (rol: string) => void;
  onAplicar: (valores: ValoresFiltros) => void;
};

export function FiltrosCatalogo(props: FiltrosCatalogoProps) {
  return (
    <section className="panel-filtros superficie" aria-labelledby="titulo-filtros">
      <h2 id="titulo-filtros">Filtrar el catálogo</h2>
      <FormularioFiltros {...props} />
    </section>
  );
}
