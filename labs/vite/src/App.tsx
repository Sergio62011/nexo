import { useEffect, useMemo, useReducer, useState } from "react";
import type { ChangeEvent } from "react";
import type { Heroe } from "@dominio/tipos";
import { equipoReducer } from "@dominio/equipoReducer";
import { serializarFiltros } from "@dominio/filtros";
import { filtrarHeroes } from "@dominio/filtrar";
import { resumirEquipo } from "@dominio/resumir";
import { sumarCreditos } from "@dominio/reclutar";
import { normalizarIds } from "@dominio/normalizarIds";
import { calcularPotencia, medirPotencia } from "./potencia";
import { Aviso } from "./Aviso";
import { Dialogo } from "./Dialogo";
import { EstadoCatalogo } from "./EstadoCatalogo";
import { FiltrosCatalogo } from "./FiltrosCatalogo";
import type { ValoresFiltros } from "./FormularioFiltros";
import { SeleccionProvider, useSeleccionHeroe } from "./SeleccionContext";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";

const urlCatalogo =
  (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") +
  "/catalogo";

type CatalogoPanelProps = {
  url: string;
  onCatalogo: (heroes: Heroe[]) => void;
  onReclutar: (heroe: Heroe) => void;
};

function leerFiltrosURL() {
  const parametros = new URLSearchParams(window.location.search);
  const nombre = parametros.get("nombre") ?? "";
  const rol = parametros.get("rol") ?? "";
  return { nombre: nombre.length <= 80 ? nombre : "", rol: rol.length <= 60 ? rol : "" };
}

function CatalogoPanel({ url, onCatalogo, onReclutar }: CatalogoPanelProps) {
  const { estado, reintentar } = useCatalogo(url);
  const [busqueda, setBusqueda] = useState(() => leerFiltrosURL().nombre);
  const [rolFiltro, setRolFiltro] = useState(() => leerFiltrosURL().rol);

  useEffect(() => {
    if (estado.estado === "exito") onCatalogo(estado.datos);
  }, [estado, onCatalogo]);

  useEffect(() => {
    function sincronizarDesdeURL() {
      const filtros = leerFiltrosURL();
      setBusqueda(filtros.nombre);
      setRolFiltro(filtros.rol);
    }
    window.addEventListener("popstate", sincronizarDesdeURL);
    return () => window.removeEventListener("popstate", sincronizarDesdeURL);
  }, []);

  if (estado.estado === "cargando")
    return (
      <EstadoCatalogo
        estado="cargando"
        heroes={[]}
        onReintentar={reintentar}
        onSeleccionar={() => {}}
      />
    );
  if (estado.estado === "error")
    return (
      <EstadoCatalogo
        estado="error"
        heroes={[]}
        error={estado.mensaje}
        onReintentar={reintentar}
        onSeleccionar={() => {}}
      />
    );

  const heroesVisibles = filtrarHeroes(estado.datos, busqueda).filter(
    (heroe) => !rolFiltro || heroe.rol === rolFiltro,
  );
  const roles = [...new Set(estado.datos.map((heroe) => heroe.rol))];

  function aplicarFiltros({ nombre, rol }: ValoresFiltros) {
    const query = serializarFiltros(nombre, rol);
    window.history.pushState(
      null,
      "",
      `${window.location.pathname}?${query}${window.location.hash}`,
    );
    setBusqueda(nombre);
    setRolFiltro(rol);
  }

  return (
    <>
      <h2>{estado.datos.length} héroes disponibles</h2>
      <FiltrosCatalogo
        nombre={busqueda}
        rol={rolFiltro}
        roles={roles}
        onNombreChange={setBusqueda}
        onRolChange={setRolFiltro}
        onAplicar={aplicarFiltros}
      />
      <EstadoCatalogo
        estado="listo"
        heroes={heroesVisibles}
        onReintentar={reintentar}
        onSeleccionar={(id) => {
          const seleccionado = estado.datos.find((heroe) => heroe.id === id);
          if (seleccionado) onReclutar(seleccionado);
        }}
      />
      <div className="catalogo">
        {heroesVisibles.map((heroe) => (
          <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={onReclutar} />
        ))}
      </div>
    </>
  );
}

function AppContenido() {
  const [equipoIds, dispatch] = useReducer(equipoReducer, [] as number[]);
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [catalogoMontado, setCatalogoMontado] = useState(true);
  const [mensajeEquipo, setMensajeEquipo] = useState("");
  const [mensajeImportacion, setMensajeImportacion] = useState("");
  const [motorPotencia, setMotorPotencia] = useState("JavaScript");
  const [medicion, setMedicion] = useState<Awaited<ReturnType<typeof medirPotencia>> | null>(null);
  const [midiendo, setMidiendo] = useState(false);
  const [etiquetaMision, setEtiquetaMision] = useState<{
    nombre: string;
    presupuesto: number;
  } | null>(null);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const { heroe, seleccionar } = useSeleccionHeroe();
  const equipo = useMemo(
    () =>
      equipoIds
        .map((id) => heroes.find((actual) => actual.id === id))
        .filter((actual): actual is Heroe => actual !== undefined),
    [equipoIds, heroes],
  );
  const resumenEquipo = resumirEquipo(equipo);
  const [potenciaWasm, setPotenciaWasm] = useState(resumenEquipo.potencia);

  useEffect(() => {
    let vigente = true;
    void calcularPotencia(equipo).then(({ potencia, motor }) => {
      if (vigente) {
        setMotorPotencia(motor);
        setPotenciaWasm(potencia);
      }
    });
    return () => {
      vigente = false;
    };
  }, [equipo]);

  async function comprobarRendimiento() {
    setMidiendo(true);
    try {
      setMedicion(await medirPotencia(equipo));
    } finally {
      setMidiendo(false);
    }
  }

  async function cargarEtiquetaMision() {
    const { etiquetaMision: crearEtiqueta } = await import("@dominio/etiqueta");
    setEtiquetaMision(crearEtiqueta());
  }

  function reclutar(heroeNuevo: Heroe) {
    if (equipoIds.includes(heroeNuevo.id)) {
      setMensajeEquipo(`${heroeNuevo.nombre} ya está en el equipo.`);
      return;
    }
    if (equipoIds.length >= 4) {
      setMensajeEquipo("El equipo ya tiene cuatro integrantes.");
      return;
    }
    dispatch({ tipo: "añadir", id: heroeNuevo.id });
    seleccionar(heroeNuevo);
    setMensajeEquipo("");
  }

  async function importarSeleccion(evento: ChangeEvent<HTMLInputElement>) {
    const entrada = evento.currentTarget;
    const archivo = entrada.files?.[0];
    if (!archivo) return;

    try {
      const valor: unknown = JSON.parse(await archivo.text());
      if (!Array.isArray(valor)) {
        throw new Error("El archivo debe contener una lista JSON de IDs.");
      }

      const idsDisponibles = normalizarIds(valor).filter((id) =>
        heroes.some((heroeActual) => heroeActual.id === id),
      );
      const idsImportados = idsDisponibles.slice(0, 4);
      dispatch({ tipo: "vaciar" });
      idsImportados.forEach((id) => dispatch({ tipo: "añadir", id }));
      setMensajeImportacion(
        `Selección importada: ${idsImportados.length} héroes válidos. El equipo admite hasta cuatro.`,
      );
    } catch (fallo) {
      setMensajeImportacion(
        fallo instanceof Error ? fallo.message : "No se pudo leer el archivo de selección.",
      );
    } finally {
      entrada.value = "";
    }
  }

  return (
    <main>
      <header>
        <p className="kicker">RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>
      <nav className="acciones-principales" aria-label="Acciones del laboratorio">
        <button
          className="boton-primario"
          type="button"
          onClick={() => setCatalogoMontado((montado) => !montado)}
        >
          {catalogoMontado ? "Desmontar catálogo" : "Montar catálogo"}
        </button>
        <button type="button" className="boton-secundario" onClick={() => setDialogoAbierto(true)}>
          Ayuda de uso
        </button>
      </nav>
      <Dialogo
        abierto={dialogoAbierto}
        titulo="Cómo usar el catálogo"
        onCerrar={() => setDialogoAbierto(false)}
      >
        <p>
          Usa los filtros para encontrar héroes. Los controles, botones y diálogo se pueden manejar
          con teclado. Pulsa Escape para cerrar esta ventana.
        </p>
      </Dialogo>
      {heroe && (
        <Aviso tipo="estado">
          Héroe seleccionado: <strong>{heroe.nombre}</strong>
        </Aviso>
      )}
      <section className="panel-equipo superficie" aria-label="Resumen del equipo">
        <h2>Equipo: {equipo.length} héroes</h2>
        <p>
          Coste: {sumarCreditos(...equipo.map((integrante) => integrante.coste))} créditos ·
          Potencia: {potenciaWasm} <small>({motorPotencia})</small>
        </p>
        <button
          className="boton-primario"
          type="button"
          onClick={() => void comprobarRendimiento()}
          disabled={midiendo}
        >
          {midiendo ? "Midiendo…" : "Comparar WASM y JavaScript"}
        </button>
        {medicion && (
          <p role="status">
            Paridad:{" "}
            {medicion.potenciaWasm === medicion.potenciaJavaScript ? "coincide" : "difiere"} ·
            WASM/carga: {medicion.tiempoWasmMs.toFixed(3)} ms · JavaScript:{" "}
            {medicion.tiempoJavaScriptMs.toFixed(3)} ms
          </p>
        )}
        <p>Roles: {resumenEquipo.roles.length ? resumenEquipo.roles.join(", ") : "Sin roles"}</p>
        {equipo.length === 0 && <Aviso tipo="informacion">Aún no has reclutado héroes.</Aviso>}
        {mensajeEquipo && <Aviso tipo="informacion">{mensajeEquipo}</Aviso>}
        <label htmlFor="importar-seleccion">Importar selección desde un archivo JSON de IDs</label>
        <input
          id="importar-seleccion"
          type="file"
          accept="application/json,.json"
          disabled={heroes.length === 0}
          aria-describedby="ayuda-importar-seleccion"
          onChange={(evento) => void importarSeleccion(evento)}
        />
        <small id="ayuda-importar-seleccion">
          {heroes.length === 0
            ? "Espera a que cargue el catálogo para importar una selección."
            : "Ejemplo: [2, 9]. Se importan solo IDs numéricos válidos del catálogo."}
        </small>
        {mensajeImportacion && <Aviso tipo="estado">{mensajeImportacion}</Aviso>}
        {equipo.map((integrante) => (
          <button
            className="boton-primario"
            key={integrante.id}
            type="button"
            onClick={() => dispatch({ tipo: "retirar", id: integrante.id })}
          >
            Retirar {integrante.nombre}
          </button>
        ))}
        {equipo.length > 0 && (
          <button
            className="boton-primario"
            type="button"
            onClick={() => dispatch({ tipo: "vaciar" })}
          >
            Vaciar equipo
          </button>
        )}
      </section>
      <section className="panel-mision superficie" aria-label="Demostración de carga dinámica">
        <h2>Información de misión</h2>
        <button
          className="boton-primario"
          type="button"
          onClick={() => void cargarEtiquetaMision()}
        >
          Cargar ejemplo de misión
        </button>
        {etiquetaMision && (
          <p role="status">
            {etiquetaMision.nombre} · Presupuesto: {etiquetaMision.presupuesto}
          </p>
        )}
      </section>
      {catalogoMontado ? (
        <CatalogoPanel url={urlCatalogo} onCatalogo={setHeroes} onReclutar={reclutar} />
      ) : (
        <p>Catálogo desmontado. Si había una petición activa, su AbortController la cancela.</p>
      )}
    </main>
  );
}

export function App() {
  return (
    <SeleccionProvider>
      <AppContenido />
    </SeleccionProvider>
  );
}
