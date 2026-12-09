"use client";

import paginaStyles from "@/components/Pagina.module.css";

export default function ErrorCatalogo({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const estado = "status" in error ? Number(error.status) : undefined;
  const mensaje =
    estado && Number.isFinite(estado)
      ? `${error.message} (HTTP ${estado})`
      : "Error de conexión. No se recibió respuesta HTTP. Comprueba tu conexión y reintenta.";

  return (
    <main className={paginaStyles.pagina} role="alert">
      <h1>No se pudo cargar el catálogo</h1>
      <p>{mensaje}</p>
      <button className="boton-primario" type="button" onClick={reset}>
        Reintentar
      </button>
    </main>
  );
}
