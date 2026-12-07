import { useEffect, useState } from "react";
import { validarCatalogo } from "../../../packages/dominio/catalogo";
import { cargarJSON } from "../../../packages/dominio/cargar";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import type { Heroe } from "../../../packages/dominio/tipos";
import catalogoFixture from "./catalogo.fixture.json";

export function useCatalogo(url: string) {
  const [estado, setEstado] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setEstado({ estado: "cargando" });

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

  return { estado, reintentar: () => setIntento(n => n + 1) };
}
