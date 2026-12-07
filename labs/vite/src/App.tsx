import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { validarCatalogo } from "../../../packages/dominio/catalogo";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutar as agregarAlEquipo, sumarCreditos } from "../../../packages/dominio/reclutar";
import catalogoFixture from "./catalogo.fixture.json";
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  const [catalogo, setCatalogo] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(null);
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [mensajeEquipo, setMensajeEquipo] = useState("");
  const [etiquetaMision, setEtiquetaMision] = useState<{ nombre: string; presupuesto: number } | null>(null);
  const resumenEquipo = resumirEquipo(equipo);

  async function cargarEtiquetaMision() {
    const { etiquetaMision: crearEtiqueta } = await import("../../../packages/dominio/etiqueta");
    setEtiquetaMision(crearEtiqueta());
  }

  function reclutar(heroe: Heroe) {
    const nuevoEquipo = agregarAlEquipo(equipo, heroe);
    if (nuevoEquipo === equipo) {
      setMensajeEquipo(equipo.some(integrante => integrante.id === heroe.id)
        ? `${heroe.nombre} ya está en el equipo.`
        : "El equipo ya tiene cuatro integrantes.");
      return;
    }
    setHeroeSeleccionado(heroe);
    setEquipo(nuevoEquipo);
    setMensajeEquipo("");
  }

  useEffect(() => {
    const controller = new AbortController();
    setCatalogo({ estado: "cargando" });

    async function cargarCatalogo() {
      try {
        const usarFixtureInvalido = new URLSearchParams(window.location.search).has("fixture-invalido");
        let datos: unknown;
        if (usarFixtureInvalido) {
          datos = catalogoFixture;
        } else {
          const respuesta = await fetch(
            (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo",
            { signal: controller.signal },
          );
          if (!respuesta.ok) throw new Error("No pudimos cargar los héroes");
          datos = await respuesta.json();
        }

        const heroes = validarCatalogo(datos);
        if (!controller.signal.aborted) setCatalogo({ estado: "exito", datos: heroes });
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        const mensaje = error instanceof Error ? error.message : "Ocurrió un error inesperado";
        setCatalogo({ estado: "error", mensaje });
      }
    }

    void cargarCatalogo();
    return () => controller.abort();
  }, [intento]);

  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    {catalogo.estado === "cargando" ? <p role="status">Buscando héroes…</p> : null}
    {catalogo.estado === "error" ? <div role="alert"><p>{catalogo.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div> : null}
    {catalogo.estado === "exito" ? <>
      <h2>{catalogo.datos.length} héroes disponibles</h2>
      {heroeSeleccionado && <p role="status">Héroe seleccionado: <strong>{heroeSeleccionado.nombre}</strong></p>}
      <section aria-label="Resumen del equipo">
        <h2>Equipo: {equipo.length} héroes</h2>
        <p>Coste: {sumarCreditos(...equipo.map(integrante => integrante.coste))} créditos · Potencia: {resumenEquipo.potencia}</p>
        <p>Roles: {resumenEquipo.roles.length ? resumenEquipo.roles.join(", ") : "Sin roles"}</p>
        {mensajeEquipo && <p role="status">{mensajeEquipo}</p>}
      </section>
      <section aria-label="Demostración de carga dinámica">
        <h2>Información de misión</h2>
        <button type="button" onClick={() => void cargarEtiquetaMision()}>Cargar ejemplo de misión</button>
        {etiquetaMision && <p role="status">{etiquetaMision.nombre} · Presupuesto: {etiquetaMision.presupuesto}</p>}
      </section>
      <label htmlFor="buscar-heroe">Buscar héroe</label>
      <input id="buscar-heroe" type="search" value={busqueda} onChange={evento => setBusqueda(evento.currentTarget.value)} placeholder="Ej. Bruma" />
      {filtrarHeroes(catalogo.datos, busqueda).length === 0 ? <p>No hay héroes que coincidan con la búsqueda.</p> : null}
      <div className="catalogo">{filtrarHeroes(catalogo.datos, busqueda).map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={reclutar} />)}</div>
    </> : null}
  </main>;
}
