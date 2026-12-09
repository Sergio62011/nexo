import { PanelCoordinacion } from "../../components/PanelCoordinacion";
import paginaStyles from "../../components/Pagina.module.css";

export default function Coordinacion() {
  return (
    <main className={paginaStyles.pagina}>
      <header className={paginaStyles.cabeceraFormacion}>
        <div>
          <p className="kicker">Sala de coordinación</p>
          <h1>Centro de operaciones</h1>
          <p>Publica misiones y prepara el siguiente despliegue de Ciudad Nexo.</p>
        </div>
      </header>
      <PanelCoordinacion />
    </main>
  );
}
