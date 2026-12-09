import { API_NEXO } from "@/lib/config";
export type Credenciales = { usuario: string; clave: string };
export type Usuario = { id: number; usuario: string; rol: "operador" | "coordinador" };
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };
export type ErrorApi = Error & { status: number; mensaje: string };

const API = API_NEXO.endsWith("/") ? API_NEXO.slice(0, -1) : API_NEXO;

function mensajeDeApi(cuerpo: unknown): string | undefined {
  if (!cuerpo || typeof cuerpo !== "object") return undefined;
  const datos = cuerpo as Record<string, unknown>;
  if (typeof datos.mensaje === "string") return datos.mensaje;
  if (typeof datos.message === "string") return datos.message;
  if (typeof datos.error === "string") return datos.error;
  if (datos.error && typeof datos.error === "object") {
    const anidado = datos.error as Record<string, unknown>;
    if (typeof anidado.mensaje === "string") return anidado.mensaje;
    if (typeof anidado.message === "string") return anidado.message;
  }
  if (typeof datos.detail === "string") return datos.detail;
  return undefined;
}

async function solicitar<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(`${API}${ruta}`, {
    ...opciones,
    // Permite que la API establezca y reciba su cookie de sesión HttpOnly.
    credentials: "include",
    headers: {
      ...(opciones.body ? { "Content-Type": "application/json" } : {}),
      ...(opciones.headers as Record<string, string> | undefined),
    },
    cache: "no-store",
  });

  if (!respuesta.ok) {
    let cuerpo: unknown = null;
    try {
      cuerpo = await respuesta.json();
    } catch {
      cuerpo = null;
    }
    const mensaje = mensajeDeApi(cuerpo) ?? String(respuesta.status);
    const error = new Error(mensaje) as ErrorApi;
    error.status = respuesta.status;
    error.mensaje = mensaje;
    throw error;
  }

  if (respuesta.status === 204) return undefined as T;
  try {
    return (await respuesta.json()) as T;
  } catch {
    throw new Error("Respuesta inválida");
  }
}

function esSesion(valor: unknown): valor is Sesion {
  if (typeof valor !== "object" || valor === null) return false;
  const sesion = valor as Record<string, unknown>;
  const usuario = sesion.usuario;
  if (typeof usuario !== "object" || usuario === null) return false;
  const datosUsuario = usuario as Record<string, unknown>;
  return (
    typeof sesion.token === "string" &&
    typeof sesion.expiraEn === "string" &&
    typeof datosUsuario.id === "number" &&
    typeof datosUsuario.usuario === "string" &&
    (datosUsuario.rol === "operador" || datosUsuario.rol === "coordinador")
  );
}

function esUsuario(valor: unknown): valor is Usuario {
  if (typeof valor !== "object" || valor === null) return false;
  const usuario = valor as Record<string, unknown>;
  return (
    typeof usuario.id === "number" &&
    typeof usuario.usuario === "string" &&
    (usuario.rol === "operador" || usuario.rol === "coordinador")
  );
}

async function solicitarSesion(ruta: string, datos: Credenciales): Promise<Sesion> {
  const valor: unknown = await solicitar(ruta, {
    method: "POST",
    body: JSON.stringify(datos),
  });
  if (!esSesion(valor)) throw new Error("Respuesta inválida");
  return valor;
}

export function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  return solicitarSesion("/auth/registro", datos);
}

export function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  return solicitarSesion("/auth/login", datos);
}

export async function obtenerUsuarioActual(token?: string): Promise<Usuario> {
  const valor: unknown = await solicitar("/auth/me", {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!esUsuario(valor)) throw new Error("Respuesta inválida");
  return valor;
}

export async function cerrarSesion(token?: string): Promise<void> {
  await solicitar<undefined>("/auth/logout", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}
