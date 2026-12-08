"use client";

import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { equipoReducer } from "@dominio/equipoReducer";
import { useSesion } from "./sesion";

type AccionEquipo =
  { tipo: "añadir"; id: number } | { tipo: "retirar"; id: number } | { tipo: "vaciar" };

type ValorEquipo = {
  ids: number[];
  despachar: (accion: AccionEquipo) => void;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

// Estado del equipo en formación, compartido por el escenario, las tarjetas y el panel.
// Paso 10: reemplaza useState por useReducer con tu equipoReducer:
//   import { equipoReducer } from "../../../packages/dominio/equipoReducer";
//   const [ids, despachar] = useReducer(equipoReducer, []);
// El Context guarda solo los IDs; los datos de cada héroe vienen del catálogo.
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const { sesion } = useSesion();
  const [ids, despachar] = useReducer(equipoReducer, []);

  useEffect(() => {
    if (!sesion && ids.length > 0) despachar({ tipo: "vaciar" });
  }, [ids.length, sesion]);

  return <EquipoContext.Provider value={{ ids, despachar }}>{children}</EquipoContext.Provider>;
}

export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
