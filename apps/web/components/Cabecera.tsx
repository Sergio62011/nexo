"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { cerrarSesion } from "../lib/autenticacion";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, limpiarSesion } = useSesion();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState<string | null>(null);
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  async function salir() {
    if (!sesion) return;
    setSaliendo(true);
    setErrorSalida(null);
    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
      router.push("/");
      router.refresh();
    } catch (fallo) {
      if (
        typeof fallo === "object" &&
        fallo !== null &&
        "status" in fallo &&
        fallo.status === 401
      ) {
        limpiarSesion();
        router.push("/");
        router.refresh();
      } else {
        setErrorSalida(fallo instanceof Error ? fallo.message : "No se pudo cerrar la sesión.");
      }
    } finally {
      setSaliendo(false);
    }
  }

  return (
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span>{sesion.usuario.usuario}</span>
          <button
            type="button"
            className="boton-primario"
            disabled={saliendo}
            onClick={() => void salir()}
          >
            {saliendo ? "Saliendo…" : errorSalida ? "Reintentar salida" : "Salir"}
          </button>
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
      {errorSalida && <p role="alert">{errorSalida}</p>}
    </header>
  );
}
