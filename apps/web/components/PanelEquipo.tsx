"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { equipoSchema, type DatosEquipo } from "../lib/formulario";
import { crearEquipo } from "../lib/operaciones";
import { interpretarEquipo } from "../lib/respuestaEquipo";

type Props = { misionId: number };

export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
  const [cantidad, setCantidad] = useState(2);
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [errorFormato, setErrorFormato] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm<DatosEquipo>({
    resolver: zodResolver(equipoSchema),
    defaultValues: {
      nombre: "",
      integrantes: ids.length >= 2 && ids.length <= 4 ? ids : [0, 0],
    },
  });

  async function guardarEquipo(datosFormulario: DatosEquipo) {
    if (!sesion || cargando) return;
    const validacion = equipoSchema.safeParse(datosFormulario);
    if (!validacion.success) return;

    setCargando(true);
    setErrorServidor(null);
    setErrorFormato(null);
    setResultado(null);
    try {
      const respuesta = await crearEquipo(sesion.token, validacion.data);
      const interpretado = interpretarEquipo(respuesta);
      if (!interpretado.ok) {
        setErrorFormato(interpretado.error);
        return;
      }
      setResultado(
        `Equipo «${interpretado.equipo.nombre}» guardado (ID ${interpretado.equipo.id}).`,
      );
      reset({ nombre: "", integrantes: [0, 0] });
      setCantidad(2);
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
      setErrorServidor(fallo instanceof Error ? fallo.message : "No se pudo guardar el equipo.");
    } finally {
      setCargando(false);
    }
  }

  function agregarIntegrante() {
    if (cantidad >= 4) return;
    setValue("integrantes", [...getValues("integrantes"), 0], { shouldValidate: true });
    setCantidad((actual) => actual + 1);
  }

  function quitarIntegrante(indice: number) {
    if (cantidad <= 2) return;
    setValue(
      "integrantes",
      getValues("integrantes").filter((_, actual) => actual !== indice),
      { shouldValidate: true },
    );
    setCantidad((actual) => actual - 1);
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes seleccionados
      </p>
      <form onSubmit={handleSubmit(guardarEquipo)} noValidate>
        <h2>Guardar un equipo</h2>
        <label htmlFor="nombre-equipo">Nombre del equipo</label>
        <input
          id="nombre-equipo"
          autoComplete="off"
          aria-invalid={Boolean(errors.nombre)}
          aria-describedby={errors.nombre ? "error-nombre-equipo" : undefined}
          {...register("nombre")}
        />
        {errors.nombre?.message && (
          <p id="error-nombre-equipo" role="alert">
            {errors.nombre.message}
          </p>
        )}

        <fieldset>
          <legend>Integrantes (entre 2 y 4 héroes)</legend>
          {Array.from({ length: cantidad }, (_, indice) => {
            const mensaje =
              errors.integrantes?.[indice]?.message ??
              (indice === 0 ? errors.integrantes?.root?.message : undefined);
            return (
              <div key={`integrante-${indice}`}>
                <label htmlFor={`integrante-${indice}`}>ID del héroe {indice + 1}</label>
                <input
                  id={`integrante-${indice}`}
                  type="number"
                  min="1"
                  step="1"
                  aria-invalid={Boolean(mensaje)}
                  aria-describedby={mensaje ? `error-integrante-${indice}` : undefined}
                  {...register(`integrantes.${indice}`, { valueAsNumber: true })}
                />
                {cantidad > 2 && (
                  <button type="button" onClick={() => quitarIntegrante(indice)}>
                    Quitar integrante {indice + 1}
                  </button>
                )}
                {mensaje && (
                  <p id={`error-integrante-${indice}`} role="alert">
                    {mensaje}
                  </p>
                )}
              </div>
            );
          })}
          {errors.integrantes?.message && <p role="alert">{errors.integrantes.message}</p>}
          <button type="button" onClick={agregarIntegrante} disabled={cantidad >= 4}>
            Añadir integrante
          </button>
        </fieldset>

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
        {errorServidor && <p role="alert">{errorServidor}</p>}
        {errorFormato && <p role="alert">Respuesta de la API no válida: {errorFormato}</p>}
        {errorServidor && sesion && (
          <button type="button" onClick={() => void handleSubmit(guardarEquipo)()}>
            Reintentar
          </button>
        )}
        {resultado && <p role="status">{resultado}</p>}
      </form>
    </aside>
  );
}
