import { useEffect, useState } from "react";
import { validarCatalogo } from "@dominio/catalogo";
import { cargarJSON } from "@dominio/cargar";
import type { EstadoCarga } from "@dominio/estado";
import type { Heroe } from "@dominio/tipos";
import catalogoFixture from "./catalogo.fixture.json";

export function useCatalogo(url: string) {
  const [estado, setEstado] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function cargar() {
      try {
        const datos: unknown = new URLSearchParams(window.location.search).has("fixture-invalido")
          ? catalogoFixture
          : await cargarJSON<unknown>(url, controller.signal);
        const heroes = validarCatalogo(datos);
        if (!controller.signal.aborted) setEstado({ estado: "exito", datos: heroes });
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        setEstado({
          estado: "error",
          mensaje: error instanceof Error ? error.message : "Ocurrió un error inesperado",
        });
      }
    }

    void cargar();
    return () => controller.abort();
  }, [url, intento]);

  function reintentar() {
    setEstado({ estado: "cargando" });
    setIntento((n) => n + 1);
  }

  return { estado, reintentar };
}
