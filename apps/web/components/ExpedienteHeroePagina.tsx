"use client";

import { useRouter } from "next/navigation";
import type { Heroe } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { ExpedienteHeroe } from "./ExpedienteHeroe";

export function ExpedienteHeroePagina({ heroe }: { heroe: Heroe }) {
  const router = useRouter();
  const { ids, despachar } = useEquipo();
  const seleccionada = ids.includes(heroe.id);

  return (
    <ExpedienteHeroe
      heroe={heroe}
      seleccionada={seleccionada}
      presentacion="pagina"
      cargarDetalle={false}
      onCerrar={() => router.push("/catalogo")}
      onReclutar={() =>
        despachar({ tipo: seleccionada ? "retirar" : "añadir", id: heroe.id })
      }
    />
  );
}
