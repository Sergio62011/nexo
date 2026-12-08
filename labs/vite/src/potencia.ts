import type { Heroe } from "@dominio/tipos";

type Media = (fuerza: number, inteligencia: number, velocidad: number) => number;
type Motor = "WebAssembly" | "JavaScript";

type Calculadora = { media: Media; motor: Motor };

let calculadoraCompartida: Promise<Calculadora> | undefined;

export function mediaJavaScript(fuerza: number, inteligencia: number, velocidad: number) {
  return (fuerza + inteligencia + velocidad) / 3;
}

function calcularSumaMedias(equipo: Heroe[], media: Media) {
  const suma = equipo.reduce(
    (total, heroe) => total + media(heroe.fuerza, heroe.inteligencia, heroe.velocidad),
    0,
  );
  return Math.round(suma);
}

function calculadoraFallback(): Calculadora {
  return { media: mediaJavaScript, motor: "JavaScript" };
}

function cargarCalculadora(): Promise<Calculadora> {
  if (!calculadoraCompartida) {
    calculadoraCompartida = Promise.resolve()
      .then(() => WebAssembly.instantiateStreaming(fetch("/potencia.wasm")))
      .then(({ instance }) => {
        const exportada = instance.exports.media;
        if (typeof exportada !== "function") throw new Error("El módulo no exporta media.");
        const media: Media = (fuerza, inteligencia, velocidad) =>
          (exportada as Media)(fuerza, inteligencia, velocidad);
        return { media, motor: "WebAssembly" as const };
      })
      .catch(() => calculadoraFallback());
  }
  return calculadoraCompartida;
}

export async function calcularPotencia(equipo: Heroe[]) {
  const calculadora = await cargarCalculadora();
  return {
    potencia: calcularSumaMedias(equipo, calculadora.media),
    motor: calculadora.motor,
  };
}

export async function medirPotencia(equipo: Heroe[]) {
  const inicioWasm = performance.now();
  let motor: Motor = "JavaScript";
  let calcularMedia: Media = mediaJavaScript;

  try {
    const { instance } = await WebAssembly.instantiateStreaming(
      fetch("/potencia.wasm", { cache: "no-store" }),
    );
    const exportada = instance.exports.media;
    if (typeof exportada !== "function") throw new Error("El módulo no exporta media.");
    calcularMedia = (fuerza, inteligencia, velocidad) =>
      (exportada as Media)(fuerza, inteligencia, velocidad);
    motor = "WebAssembly";
  } catch {
    // El tiempo WASM incluye el intento fallido de carga/compilación y el fallback.
  }

  const potenciaWasm = calcularSumaMedias(equipo, calcularMedia);
  const tiempoWasmMs = performance.now() - inicioWasm;

  const inicioJavaScript = performance.now();
  const potenciaJavaScript = calcularSumaMedias(equipo, mediaJavaScript);
  const tiempoJavaScriptMs = performance.now() - inicioJavaScript;

  return { motor, potenciaWasm, potenciaJavaScript, tiempoWasmMs, tiempoJavaScriptMs };
}
