import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { etiquetaMision } from "@dominio/etiqueta";
import { obtenerMisionesServidor } from "@/lib/misionesServidor";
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

  return (
    <section
      className={`${misionStyles.seccion} ${portadaStyles.seccionMisiones}`}
      aria-labelledby="titulo-misiones"
    >
      <header className={misionStyles.encabezado}>
        <p className="kicker">01 / El objetivo</p>
        <h2 id="titulo-misiones">La ciudad no espera.</h2>
        <p>Conoce el objetivo y sus condiciones. Abre una misión antes de reunir a tu equipo.</p>
      </header>
      {misiones.length === 0 ? (
        <p className={misionStyles.vacio} role="status">
          No hay misiones disponibles en este momento.
        </p>
      ) : (
        <ul className={misionStyles.lista}>
          {misiones.map((mision) => {
            const etiqueta = etiquetaMision(mision);
            return (
              <li className={misionStyles.item} key={mision.id}>
                <article className={misionStyles.tarjeta}>
                  <div className={misionStyles.imagenMision}>
                    <Image
                      src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/ciudad-misiones.png"
                      alt=""
                      fill
                      sizes="(max-width: 48rem) 100vw, 33vw"
                      className={misionStyles.imagen}
                      style={{ objectPosition: `${((mision.id - 1) % 3) * 50}% 55%` }}
                    />
                    <span className={misionStyles.badges}>
                      <span className={misionStyles.riesgo}>
                        Riesgo {mision.riesgo?.toLowerCase() ?? "no especificado"}
                      </span>
                    </span>
                  </div>
                  <div className={misionStyles.contenido}>
                    <p className={misionStyles.operacion}>
                      Operación {String(mision.id).padStart(2, "0")}
                    </p>
                    <h3>{etiqueta.nombre}</h3>
                    <p className={misionStyles.descripcion}>
                      {mision.descripcion ?? "Consulta el briefing para conocer las condiciones de esta misión."}
                    </p>
                    <dl className={misionStyles.datos}>
                      <div>
                        <dt>Equipo</dt>
                        <dd>2–4</dd>
                        <small>héroes</small>
                      </div>
                      <div>
                        <dt>Presupuesto</dt>
                        <dd>{etiqueta.presupuesto}</dd>
                        <small>créditos máx.</small>
                      </div>
                      <div>
                        <dt>Potencia</dt>
                        <dd>{mision.objetivo}</dd>
                        <small>potencia mín.</small>
                      </div>
                    </dl>
                    <div className={misionStyles.roles}>
                      <strong>Necesita</strong>
                      {mision.rolesRequeridos.length > 0 ? (
                        <span className={misionStyles.etiquetas}>
                          {mision.rolesRequeridos.map((rol) => (
                            <span className={misionStyles.etiqueta} key={rol}>
                              {rol}
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span>Sin restricciones</span>
                      )}
                    </div>
                    <Link className={misionStyles.abrirMision} href={`/formacion/${mision.id}`}>
                      Ver briefing y requisitos <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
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
