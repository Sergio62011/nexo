import Link from "next/link";
import { RestEquipos } from "../../../components/RestEquipos";
import paginaStyles from "../../../components/Pagina.module.css";

export default function EquiposGuardados() {
  return (
    <main className={paginaStyles.pagina}>
      <Link href="/formacion/1">← Volver a Sala de mando</Link>
      <p className="kicker">Operaciones de tu cuenta</p>
      <h1>Equipos guardados.</h1>
      <p>Consulta y administra los equipos persistidos en la API de NEXO.</p>
      <RestEquipos />
    </main>
  );
}
