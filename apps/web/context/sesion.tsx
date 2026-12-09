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

/** Sesión de interfaz: el token no se conserva en JavaScript. */
export type SesionActiva = { usuario: Usuario };

type ValorSesion = {
  sesion: SesionActiva | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

// La cookie la establece la API; el navegador la mantiene fuera del alcance de JS.
export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<SesionActiva | null>(null);
  const revision = useRef(0);

  useEffect(() => {
    const revisionActual = ++revision.current;
    let activa = true;

    // En el primer render recuperamos la sesión usando la cookie HttpOnly.
    void obtenerUsuarioActual()
      .then((usuario) => {
        if (!activa || revision.current !== revisionActual) return;
        setSesion({ usuario });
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
  }, []);

  const guardarSesion = useCallback((nuevaSesion: Sesion) => {
    revision.current += 1;
    // El token solo vive en la respuesta de login. La persistencia corresponde
    // a la cookie HttpOnly que establece la API mediante Set-Cookie.
    setSesion({ usuario: nuevaSesion.usuario });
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
