import Link from "next/link";

export default function HeroeNotFound() {
  return (
    <main className="pagina">
      <h1>No encontramos ese héroe</h1>
      <p>El identificador de la ruta no es válido.</p>
      <Link href="/catalogo">Volver al catálogo</Link>
    </main>
  );
}
