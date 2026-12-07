import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { Heroe } from "@dominio/tipos";

type Seleccion = { heroe: Heroe | null; seleccionar: Dispatch<SetStateAction<Heroe | null>> };
const ContextoSeleccion = createContext<Seleccion | null>(null);

export function SeleccionProvider({ children }: { children: ReactNode }) {
  const [heroe, seleccionar] = useState<Heroe | null>(null);
  return (
    <ContextoSeleccion.Provider value={{ heroe, seleccionar }}>
      {children}
    </ContextoSeleccion.Provider>
  );
}

export function useSeleccionHeroe() {
  const contexto = useContext(ContextoSeleccion);
  if (!contexto) throw new Error("useSeleccionHeroe debe usarse dentro de SeleccionProvider");
  return contexto;
}
