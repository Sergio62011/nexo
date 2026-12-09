import Link from "next/link";
import paginaStyles from "@/components/Pagina.module.css";

export default function HeroeNotFound() {
  return (
    <main className={paginaStyles.pagina}>
      <h1>No encontramos ese héroe</h1>
      <p>El identificador de la ruta no es válido.</p>
      <Link href="/catalogo">Volver al catálogo</Link>
    </main>
  );
}
