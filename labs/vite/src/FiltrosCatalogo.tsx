import type { ValoresFiltros } from "./FormularioFiltros";
import { FormularioFiltros } from "./FormularioFiltros";

type FiltrosCatalogoProps = ValoresFiltros & {
  roles: string[];
  onAplicar: (valores: ValoresFiltros) => void;
};

export function FiltrosCatalogo(props: FiltrosCatalogoProps) {
  return <section className="panel-filtros" aria-labelledby="titulo-filtros">
    <h2 id="titulo-filtros">Filtrar el catálogo</h2>
    <FormularioFiltros {...props} />
  </section>;
}
