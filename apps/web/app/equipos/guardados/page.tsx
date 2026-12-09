import Link from "next/link";
import { RestEquipos } from "../../../components/RestEquipos";
import paginaStyles from "../../../components/Pagina.module.css";

export default function EquiposGuardados() {
  return (
    <main className={paginaStyles.pagina}>
      <Link className={paginaStyles.volverCampana} href="/formacion/1">← Volver a Sala de mando</Link>
      <header className={paginaStyles.cabeceraFormacion}>
        <div>
          <p className="kicker">Archivo de operaciones</p>
          <h1>Equipos guardados</h1>
          <p>Recupera tus escuadrones, revisa sus métricas y administra sus despliegues.</p>
        </div>
      </header>
      <RestEquipos />
    </main>
  );
}
