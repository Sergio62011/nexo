import Link from "next/link";
import { notFound } from "next/navigation";
import { BriefingMision } from "../../../components/BriefingMision";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";
import { consultarMision } from "../../../lib/consultas";

type Props = { params: Promise<{ id: string }> };

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!Number.isInteger(misionId) || misionId < 1) notFound();

  const mision = await consultarMision(misionId);

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · {mision.nombre}</h1>
      <BriefingMision misionId={misionId} mision={mision} />
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo />
          <Pendiente pasos={[17, 25]} titulo="Héroes para reclutar">
            Reutiliza la lista del catálogo con TarjetaHeroe. El botón Reclutar despacha
            {' { tipo: "añadir", id } '} y marca la tarjeta como seleccionada.
          </Pendiente>
        </section>
        <PanelEquipo misionId={misionId} />
      </div>
    </main>
  );
}
