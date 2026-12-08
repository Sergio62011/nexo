"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSesion } from "@/context/sesion";
import { iniciarSesion, registrarUsuario, type Credenciales } from "@/lib/autenticacion";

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
      router.push("/");
      router.refresh();
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : "No se pudo completar la solicitud.");
    } finally {
      setCargando(false);
    }
  }

  if (sesion) {
    return (
      <main className="pagina">
        <p className="kicker">Sesión activa</p>
        <h1>Hola, {sesion.usuario.usuario}</h1>
        <p>Ya puedes gestionar tus equipos.</p>
        <Link href="/equipos">Ir a Mis equipos</Link>
      </main>
    );
  }

  return (
    <main className="pagina">
      <p className="kicker">Acceso a NEXO</p>
      <h1>{modo === "ingresar" ? "Ingresar" : "Crear cuenta"}</h1>
      <form onSubmit={enviar}>
        <label htmlFor="usuario">Usuario</label>
        <input
          id="usuario"
          name="usuario"
          autoComplete="username"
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
        <button type="submit" disabled={cargando}>
          {cargando ? "Conectando…" : modo === "ingresar" ? "Ingresar" : "Registrarme"}
        </button>
      </form>
      {cargando && <p role="status">Procesando la solicitud…</p>}
      {error && <p role="alert">{error}</p>}
      <p>
        {modo === "ingresar" ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
        <button
          type="button"
          disabled={cargando}
          onClick={() => {
            setError(null);
            setModo(modo === "ingresar" ? "registrar" : "ingresar");
          }}
        >
          {modo === "ingresar" ? "Regístrate" : "Ingresa"}
        </button>
      </p>
    </main>
  );
}
