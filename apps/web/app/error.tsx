"use client";

import paginaStyles from "@/components/Pagina.module.css";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className={paginaStyles.pagina} role="alert">
      <h1>Conexión interrumpida</h1>
      <p>{error.message || "No pudimos cargar los datos desde el centro de operaciones."}</p>
      <button className="boton-primario" type="button" onClick={() => reset()}>
        Reintentar
      </button>
    </main>
  );
}
