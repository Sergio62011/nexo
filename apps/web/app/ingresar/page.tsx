"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSesion } from "@/context/sesion";
import { iniciarSesion, registrarUsuario, type Credenciales } from "@/lib/autenticacion";
import styles from "@/components/Ingreso.module.css";
import paginaStyles from "@/components/Pagina.module.css";

export default function Ingresar() {
  const router = useRouter();
  const { sesion, guardarSesion } = useSesion();
  const [modo, setModo] = useState<"ingresar" | "registrar">("ingresar");
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (cargando) return;
    setCargando(true);
    setError(null);
    const credenciales: Credenciales = { usuario, clave };
    try {
      const nuevaSesion =
        modo === "ingresar"
          ? await iniciarSesion(credenciales)
          : await registrarUsuario(credenciales);
      guardarSesion(nuevaSesion);
      const destinoSolicitado = new URLSearchParams(window.location.search).get("returnTo");
      const destino =
        destinoSolicitado?.startsWith("/") && !destinoSolicitado.startsWith("//")
          ? destinoSolicitado
          : "/formacion/1";
      router.push(destino);
      router.refresh();
    } catch (fallo) {
      if (fallo instanceof TypeError) {
        setError("No se pudo conectar con NEXO. Revisa tu conexión e inténtalo de nuevo.");
      } else if (
        typeof fallo === "object" &&
        fallo !== null &&
        "status" in fallo &&
        typeof fallo.status === "number"
      ) {
        setError(
          `HTTP ${fallo.status}: ${fallo instanceof Error ? fallo.message : "Solicitud rechazada."}`,
        );
      } else {
        setError(fallo instanceof Error ? fallo.message : "No se pudo completar la solicitud.");
      }
    } finally {
      setCargando(false);
    }
  }

  if (sesion) {
    return (
      <main className={`${paginaStyles.pagina} ${styles.acceso}`}>
        <section className={styles.presentacion}>
          <p className="kicker">Central en línea</p>
          <h1>Tu escuadrón te espera.</h1>
          <p>La sesión está activa. Continúa con tus equipos o vuelve a la campaña.</p>
        </section>
        <section className={styles.sesionActiva} aria-labelledby="titulo-sesion-activa">
          <p className="kicker">Agente conectado</p>
          <h2 id="titulo-sesion-activa">Hola, {sesion.usuario.usuario}</h2>
          <p>Rol: {sesion.usuario.rol}</p>
          <Link className="boton-primario" href="/formacion/1">
            Ir a Sala de mando
          </Link>
          <Link href="/equipos/guardados">Ver equipos guardados</Link>
          <Link href="/">Volver a campaña</Link>
        </section>
      </main>
    );
  }

  return (
    <main className={`${paginaStyles.pagina} ${styles.acceso}`}>
      <section className={styles.presentacion}>
        <p className="kicker">Acceso a NEXO / Sector 07</p>
        <h1>La ciudad cuenta contigo.</h1>
        <p>
          Inicia sesión para guardar tu escuadrón, revisar tus operaciones y asignarlo a una misión.
        </p>
      </section>
      <section className={styles.tarjetaAcceso} aria-labelledby="titulo-acceso">
        <div className={styles.modos} aria-label="Acceso o registro">
          <button
            className={`${styles.modo} ${modo === "ingresar" ? styles.modoActivo : ""}`}
            type="button"
            aria-pressed={modo === "ingresar"}
            disabled={cargando}
            onClick={() => {
              setError(null);
              setModo("ingresar");
            }}
          >
            Ingresar
          </button>
          <button
            className={`${styles.modo} ${modo === "registrar" ? styles.modoActivo : ""}`}
            type="button"
            aria-pressed={modo === "registrar"}
            disabled={cargando}
            onClick={() => {
              setError(null);
              setModo("registrar");
            }}
          >
            Crear cuenta
          </button>
        </div>
        <div>
          <p className="kicker">{modo === "ingresar" ? "Bienvenido de vuelta" : "Nuevo agente"}</p>
          <h2 id="titulo-acceso">
            {modo === "ingresar" ? "Entra a tu central." : "Activa tu cuenta."}
          </h2>
        </div>
        <form className={styles.formulario} onSubmit={enviar}>
          <label htmlFor="usuario">Usuario</label>
          <input
            id="usuario"
            name="usuario"
            autoComplete="username"
            autoCapitalize="none"
            required
            value={usuario}
            onChange={(evento) => setUsuario(evento.target.value)}
          />
          <label htmlFor="clave">Clave</label>
          <input
            id="clave"
            name="clave"
            type="password"
            autoComplete={modo === "ingresar" ? "current-password" : "new-password"}
            required
            value={clave}
            onChange={(evento) => setClave(evento.target.value)}
          />
          {modo === "registrar" && (
            <small className={styles.ayuda}>El servidor asigna tu ID y rol de agente.</small>
          )}
          <button className="boton-primario" type="submit" disabled={cargando}>
            {cargando ? "Conectando…" : modo === "ingresar" ? "Ingresar a NEXO" : "Crear cuenta"}
          </button>
        </form>
        {cargando && (
          <p className={styles.mensajeEstado} role="status">
            Verificando acceso…
          </p>
        )}
        {error && (
          <p className={styles.mensajeError} role="alert">
            {error}
          </p>
        )}
        <p className={styles.ayuda}>
          La API mantiene tu sesión en una cookie HttpOnly. Al volver, NEXO comprobará tu acceso.
        </p>
        <Link href="/">Volver a campaña</Link>
      </section>
    </main>
  );
}
