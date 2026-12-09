import Link from "next/link";
import { notFound } from "next/navigation";
import { BriefingMision } from "../../../components/BriefingMision";
import { ListaCatalogo } from "../../../components/ListaCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { EscenarioFormacion } from "../../../components/EscenarioFormacion";
import { resumirEquipo, calcularSaldo } from "@dominio/resumir";
import { consultarMision } from "../../../lib/consultas";
import { obtenerHeroes } from "../../../lib/servicios";
import { obtenerMisionesServidor } from "../../../lib/misionesServidor";
import styles from "../../../components/Pagina.module.css";
import { FormacionMisionPropia } from "../../../components/FormacionMisionPropia";

type Props = { params: Promise<{ id: string }> };

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!Number.isInteger(misionId) || misionId < 1) notFound();

  const misiones = await obtenerMisionesServidor();
  const datosMision = misiones.find((mision) => mision.id === misionId);
  if (!datosMision) return <FormacionMisionPropia id={misionId} />;

  const [mision, paginaInicial] = await Promise.all([consultarMision(misionId), obtenerHeroes(1)]);
  const cantidadPaginas = Math.ceil(
    paginaInicial.count / Math.max(paginaInicial.results.length, 1),
  );
  const paginasRestantes = await Promise.all(
    Array.from({ length: Math.max(0, cantidadPaginas - 1) }, (_, indice) =>
      obtenerHeroes(indice + 2),
    ),
  );
  const heroesCatalogo = [paginaInicial, ...paginasRestantes].flatMap((pagina) => pagina.results);
  const paginaCatalogoCompleta = {
    ...paginaInicial,
    count: heroesCatalogo.length,
    next: null,
    previous: null,
    results: heroesCatalogo,
  };
  const idsSugeridos = new Set(mision.heroes.map((heroe) => heroe.id));
  const resumenSugeridos = resumirEquipo(
    heroesCatalogo.filter((heroe) => idsSugeridos.has(heroe.id)),
  );
  const saldo = calcularSaldo(
    100,
    heroesCatalogo.filter((heroe) => idsSugeridos.has(heroe.id)),
  );
  console.log(mision);
  console.log(saldo);

  return (
    <main className={`${styles.sala} tema-formacion`}>
      <div className={styles.cabeceraSala}>
        <Link className={styles.volverCampana} href="/">
          ← Volver a la campaña
        </Link>
        <header className={styles.cabeceraFormacion}>
          <div>
            <p className="kicker">Preparación del escuadrón</p>
            <h1>{mision.nombre}</h1>
            <p>Recluta tus unidades. Equilibra los roles. Prepara la operación.</p>
          </div>
          <details className={styles.detallesMision} id="briefing-mision">
            <summary>Objetivo y condiciones ↗</summary>
            <BriefingMision
              misionId={misionId}
              mision={mision}
              datos={datosMision}
              resumenSugeridos={resumenSugeridos}
            />
          </details>
        </header>
      </div>
      <EscenarioFormacion mision={datosMision} heroes={heroesCatalogo} />
      <div className={styles.zonaArsenal}>
        <section id="heroes" aria-label="Héroes disponibles">
          <ListaCatalogo inicial={paginaCatalogoCompleta} mision={datosMision} />
        </section>
        <PanelEquipo mision={datosMision} heroes={heroesCatalogo} />
      </div>
    </main>
  );
}
