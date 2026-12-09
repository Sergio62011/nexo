"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { cerrarSesion } from "../lib/autenticacion";
import styles from "./Cabecera.module.css";

const enlaces = [{ href: "/", texto: "Campaña" }];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, limpiarSesion } = useSesion();
  const { ids } = useEquipo();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState<string | null>(null);
  const actual = (href: string) =>
    ruta === href || (href === "/formacion/1" && ruta.startsWith("/formacion/"))
      ? "page"
      : undefined;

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
    <header className={styles.cabecera}>
      <Link href="/" className={styles.marca}>
        <span>NEXO</span>
        <small>OPERATIONS NETWORK</small>
      </Link>
      <nav className={styles.navegacion} aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        <Link href="/formacion/1" aria-current={actual("/formacion/1")}>
          Sala de mando <span className={styles.contador}>{ids.length}</span>
        </Link>
        <a href="https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo#taller">El reto ↗</a>
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className={styles.sesion}>
          <span className={styles.estado}>Central en línea</span>
          <span className={styles.usuario}>{sesion.usuario.usuario}</span>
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
        <div className={styles.sesion}>
          <span className={styles.estado}>Central en línea</span>
          <Link href="/ingresar" className={styles.ingresar}>
            Ingresar
          </Link>
        </div>
      )}
      {errorSalida && (
        <p className={styles.errorSalida} role="alert">
          {errorSalida}
        </p>
      )}
    </header>
  );
}
