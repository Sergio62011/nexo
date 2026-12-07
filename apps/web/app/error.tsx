"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="pagina" role="alert">
      <h1>Algo salió mal</h1>
      <p>No pudimos mostrar esta página.</p>
      <button type="button" onClick={() => reset()}>
        Intentar de nuevo
      </button>
    </main>
  );
}
