import { notFound } from "next/navigation";
import { obtenerHeroe, type ErrorHttp } from "@/lib/servicios";
import { esHeroe } from "@dominio/catalogo";
import { ExpedienteHeroePagina } from "@/components/ExpedienteHeroePagina";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  let respuesta: unknown;
  try {
    respuesta = await obtenerHeroe(Number(id));
  } catch (fallo) {
    if (fallo instanceof Error && "status" in fallo && (fallo as ErrorHttp).status === 404) {
      notFound();
    }
    throw fallo;
  }
  if (!esHeroe(respuesta)) throw new Error("Respuesta inválida");
  return <ExpedienteHeroePagina heroe={respuesta} />;
}
