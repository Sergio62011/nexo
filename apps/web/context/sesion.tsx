"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { obtenerUsuarioActual } from "../lib/autenticacion";

import type { Sesion, Usuario } from "../lib/autenticacion";
export type { Sesion, Usuario } from "../lib/autenticacion";

type ValorSesion = {
  sesion: Sesion | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

// La API docente pide guardar el token solo en memoria: nada de localStorage
// ni cookies. Al recargar, la persona vuelve a iniciar sesión (paso 19).
export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const revision = useRef(0);

  useEffect(() => {
    if (!sesion) return;
    const token = sesion.token;
    const revisionActual = ++revision.current;
    let activa = true;

    void obtenerUsuarioActual(token)
      .then((usuario) => {
        if (!activa || revision.current !== revisionActual) return;
        setSesion((actual) => (actual?.token === token ? { ...actual, usuario } : actual));
      })
      .catch((fallo: unknown) => {
        if (!activa || revision.current !== revisionActual) return;
        if (
          typeof fallo === "object" &&
          fallo !== null &&
          "status" in fallo &&
          fallo.status === 401
        ) {
          setSesion(null);
        }
      });

    return () => {
      activa = false;
      if (revision.current === revisionActual) revision.current += 1;
    };
  }, [sesion?.token]);

  const guardarSesion = useCallback((nuevaSesion: Sesion) => {
    revision.current += 1;
    setSesion(nuevaSesion);
  }, []);

  const limpiarSesion = useCallback(() => {
    revision.current += 1;
    setSesion(null);
  }, []);

  return (
    <SesionContext.Provider value={{ sesion, guardarSesion, limpiarSesion }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}
