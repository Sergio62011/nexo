import paginaStyles from "@/components/Pagina.module.css";
import cargaStyles from "@/components/Carga.module.css";

export default function Loading() {
  return (
    <main className={paginaStyles.pagina}>
      <p role="status">Cargando NEXO…</p>
      <div className={cargaStyles.esqueleto} aria-hidden="true">
        <div className={cargaStyles.bloque} />
        <div className={cargaStyles.bloque} />
      </div>
    </main>
  );
}
