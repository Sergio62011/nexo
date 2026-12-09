import { ListaCatalogo } from "@/components/ListaCatalogo";
import { EnlaceHeroe } from "@/components/EnlaceHeroe";
import { obtenerHeroes } from "@/lib/servicios";
import paginaStyles from "@/components/Pagina.module.css";

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default async function Catalogo() {
  const paginaInicial = await obtenerHeroes(1);

  return (
    <main className={paginaStyles.pagina}>
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <section aria-labelledby="titulo-ruta-demo">
        <h2 id="titulo-ruta-demo">Prueba de ruta dinámica</h2>
        <p>
          <EnlaceHeroe heroe={{ id: 73, nombre: "Órbita" }} />
        </p>
      </section>
      <ListaCatalogo inicial={paginaInicial} />
    </main>
  );
}
