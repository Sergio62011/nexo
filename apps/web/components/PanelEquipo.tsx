"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { Pendiente } from "./Pendiente";
import { crearEquipo } from "../lib/operaciones";

type Props = {
  misionId: number;
};

// Panel lateral de la formación: el equipo actual, sus cifras y el botón para guardar.
export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
  const [nombre, setNombre] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);

  async function guardarEquipo(evento?: FormEvent<HTMLFormElement>) {
    evento?.preventDefault();
    if (!sesion) return;

    setCargando(true);
    setError(null);
    setResultado(null);
    try {
      const creado = await crearEquipo(sesion.token, { nombre, integrantes: ids });
      setResultado(JSON.stringify(creado));
    } catch (fallo) {
      if (
        typeof fallo === "object" &&
        fallo !== null &&
        "status" in fallo &&
        fallo.status === 401
      ) {
        limpiarSesion();
        return;
      }
      setError(fallo instanceof Error ? fallo.message : "No se pudo guardar el equipo.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>
      <Pendiente pasos={[10, 6]} titulo="Puestos del escuadrón">
        Muestra los cuatro puestos con los héroes de ids y un botón para retirar cada uno. El
        reducer del paso 10 impide repetidos y un quinto integrante.
      </Pendiente>
      <Pendiente pasos={[5, 20]} titulo="Presupuesto, potencia y requisitos">
        Calcula coste, potencia y roles con resumirEquipo (paso 5) y compáralos con la misión. El
        nombre del equipo y los integrantes se validan con el formulario del paso 20.
      </Pendiente>
      <form onSubmit={guardarEquipo}>
        <label htmlFor="nombre-equipo">Nombre del equipo</label>
        <input
          id="nombre-equipo"
          required
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
          placeholder="Ej. Guardianes de NEXO"
        />
        {sesion ? (
          <button type="submit" disabled={cargando}>
            {cargando ? "Guardando…" : "Guardar equipo"}
          </button>
        ) : (
          <p>
            <Link href="/ingresar">Inicia sesión para guardar tu equipo.</Link>
          </p>
        )}
        {cargando && <p role="status">Enviando equipo…</p>}
        {error && <p role="alert">{error}</p>}
        {error && sesion && (
          <button type="button" onClick={() => void guardarEquipo()}>
            Reintentar
          </button>
        )}
        {resultado && <pre role="status">Respuesta: {resultado}</pre>}
      </form>
    </aside>
  );
}
