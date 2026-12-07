import { useEffect, useReducer, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import { SeleccionProvider, useSeleccionHeroe } from "./SeleccionContext";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";

const urlCatalogo = (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";

type CatalogoPanelProps = {
  url: string;
  onCatalogo: (heroes: Heroe[]) => void;
  onReclutar: (heroe: Heroe) => void;
};

function CatalogoPanel({ url, onCatalogo, onReclutar }: CatalogoPanelProps) {
  const { estado, reintentar } = useCatalogo(url);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    if (estado.estado === "exito") onCatalogo(estado.datos);
  }, [estado, onCatalogo]);

  if (estado.estado === "cargando") return <p role="status">Buscando héroes…</p>;
  if (estado.estado === "error") return <div role="alert"><p>{estado.mensaje}</p><button onClick={reintentar}>Reintentar</button></div>;

  const heroesVisibles = filtrarHeroes(estado.datos, busqueda);
  return <>
    <h2>{estado.datos.length} héroes disponibles</h2>
    <label htmlFor="buscar-heroe">Buscar héroe</label>
    <input id="buscar-heroe" type="search" value={busqueda} onChange={evento => setBusqueda(evento.currentTarget.value)} placeholder="Ej. Bruma" />
    {heroesVisibles.length === 0 ? <p>No hay héroes que coincidan con la búsqueda.</p> : null}
    <div className="catalogo">{heroesVisibles.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={onReclutar} />)}</div>
  </>;
}

function AppContenido() {
  const [equipoIds, dispatch] = useReducer(equipoReducer, [] as number[]);
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [catalogoMontado, setCatalogoMontado] = useState(true);
  const [mensajeEquipo, setMensajeEquipo] = useState("");
  const [etiquetaMision, setEtiquetaMision] = useState<{ nombre: string; presupuesto: number } | null>(null);
  const { heroe, seleccionar } = useSeleccionHeroe();
  const equipo = equipoIds.map(id => heroes.find(actual => actual.id === id)).filter((actual): actual is Heroe => actual !== undefined);
  const resumenEquipo = resumirEquipo(equipo);

  async function cargarEtiquetaMision() {
    const { etiquetaMision: crearEtiqueta } = await import("../../../packages/dominio/etiqueta");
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

  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    <button type="button" onClick={() => setCatalogoMontado(montado => !montado)}>
      {catalogoMontado ? "Desmontar catálogo" : "Montar catálogo"}
    </button>
    {heroe && <p role="status">Héroe seleccionado: <strong>{heroe.nombre}</strong></p>}
    <section aria-label="Resumen del equipo">
      <h2>Equipo: {equipo.length} héroes</h2>
      <p>Coste: {sumarCreditos(...equipo.map(integrante => integrante.coste))} créditos · Potencia: {resumenEquipo.potencia}</p>
      <p>Roles: {resumenEquipo.roles.length ? resumenEquipo.roles.join(", ") : "Sin roles"}</p>
      {mensajeEquipo && <p role="status">{mensajeEquipo}</p>}
      {equipo.map(integrante => <button key={integrante.id} type="button" onClick={() => dispatch({ tipo: "retirar", id: integrante.id })}>Retirar {integrante.nombre}</button>)}
      {equipo.length > 0 && <button type="button" onClick={() => dispatch({ tipo: "vaciar" })}>Vaciar equipo</button>}
    </section>
    <section aria-label="Demostración de carga dinámica">
      <h2>Información de misión</h2>
      <button type="button" onClick={() => void cargarEtiquetaMision()}>Cargar ejemplo de misión</button>
      {etiquetaMision && <p role="status">{etiquetaMision.nombre} · Presupuesto: {etiquetaMision.presupuesto}</p>}
    </section>
    {catalogoMontado
      ? <CatalogoPanel url={urlCatalogo} onCatalogo={setHeroes} onReclutar={reclutar} />
      : <p>Catálogo desmontado. Si había una petición activa, su AbortController la cancela.</p>}
  </main>;
}

export function App() {
  return <SeleccionProvider><AppContenido /></SeleccionProvider>;
}
