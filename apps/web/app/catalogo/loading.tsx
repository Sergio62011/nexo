import paginaStyles from "@/components/Pagina.module.css";

export default function LoadingCatalogo() {
  return (
    <main className={paginaStyles.pagina}>
      <p role="status">Cargando catálogo de héroes…</p>
    </main>
  );
}
