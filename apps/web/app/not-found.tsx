import Link from "next/link";

export default function NotFound() {
  return (
    <main className="pagina">
      <h1>No encontramos esa página</h1>
      <p>Revisa la dirección o vuelve al catálogo.</p>
      <Link href="/catalogo">Ir al catálogo</Link>
    </main>
  );
}
