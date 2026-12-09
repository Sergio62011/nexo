import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { obtenerMisionesServidor } from "@/lib/misionesServidor";
import { MisionesCampana } from "@/components/MisionesCampana";
import portadaStyles from "@/components/Portada.module.css";
import misionStyles from "@/components/TarjetasMision.module.css";

function EsqueletoMisiones() {
  return (
    <section className={misionStyles.seccion} aria-labelledby="titulo-misiones" aria-busy="true">
      <p className="kicker">Operaciones disponibles</p>
      <h2 id="titulo-misiones">Cargando misiones…</h2>
      <p className={misionStyles.carga} role="status">
        Consultando el centro de operaciones.
      </p>
    </section>
  );
}

async function ListaMisiones() {
  // Mantiene la portada prerenderizable y carga los datos no-store solo
  // cuando llega una petición real, dentro del límite Suspense.
  await connection();
  const misiones = await obtenerMisionesServidor().catch((fallo: unknown) => {
    console.error("[Campaña] Falló la carga de misiones en el servidor:", fallo);
    throw fallo;
  });

  return <MisionesCampana inicial={misiones} />;
}

// La portada contiene solo markup local; la ruta completa se renderiza en servidor
// porque la lista de misiones usa el fetch no-store del paso 16.
export default function Campana() {
  return (
    <main className={portadaStyles.campana}>
      <section className={portadaStyles.portada} aria-labelledby="titulo-portada">
        <div className={portadaStyles.textoPortada}>
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">
            El mañana necesita <span className={portadaStyles.acento}>un equipo.</span>
          </h1>
          <p>
            Elige a quienes harán la diferencia.
            <br />
            Forma tu escuadrón. Protege la ciudad.
          </p>
          <Link className="boton-primario" href="#misiones">
            Elegir una misión <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className={portadaStyles.imagenMarco}>
          <Image
            src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/guardianes.png"
            alt="Tres guardianes de Ciudad Nexo en una azotea al anochecer"
            fill
            priority
            sizes="100vw"
            className={portadaStyles.imagen}
          />
        </div>
        <div className={portadaStyles.datosPortada} aria-hidden="true">
          <span>01 / Protocolo amanecer</span>
          <span>18 agentes · 6 misiones</span>
        </div>
      </section>

      <section className={portadaStyles.cinta} aria-label="Identidad de campaña">
        <span>Un universo original</span>
        <p>Distintos poderes. Un mismo propósito.</p>
        <span>Reto 04 / Frontend</span>
      </section>

      <div id="misiones">
        <Suspense fallback={<EsqueletoMisiones />}>
          <ListaMisiones />
        </Suspense>
      </div>
    </main>
  );
}
