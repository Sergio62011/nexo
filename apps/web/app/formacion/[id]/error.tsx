"use client";

export default function ErrorFormacion({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="pagina" role="alert">
      <h1>No se pudo cargar la misión</h1>
      <p>{error.message}</p>
      <button type="button" onClick={reset}>
        Reintentar
      </button>
    </main>
  );
}
