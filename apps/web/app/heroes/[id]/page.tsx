import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerHeroe, type ErrorHttp } from "@/lib/servicios";
import type { Heroe } from "@dominio/tipos";
import paginaStyles from "@/components/Pagina.module.css";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  let heroe: Heroe;
  try {
    heroe = await obtenerHeroe(Number(id));
  } catch (fallo) {
    if (fallo instanceof Error && "status" in fallo && (fallo as ErrorHttp).status === 404) {
      notFound();
    }
    throw fallo;
  }
  return (
    <main className={paginaStyles.pagina}>
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente de héroe</p>
      <h1>{heroe.nombre}</h1>
      <p>Rol: {heroe.rol}</p>
      <p>Coste: {heroe.coste} créditos</p>
      <dl>
        <dt>Fuerza</dt>
        <dd>{heroe.fuerza}</dd>
        <dt>Inteligencia</dt>
        <dd>{heroe.inteligencia}</dd>
        <dt>Velocidad</dt>
        <dd>{heroe.velocidad}</dd>
      </dl>
    </main>
  );
}
