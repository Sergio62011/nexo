type CanalesRGB = readonly [number, number, number];

function leerHex(hex: string): CanalesRGB {
  if (!/^#[\da-f]{6}$/i.test(hex)) {
    throw new Error("Color hexadecimal inválido");
  }

  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function linealizar(canal: number): number {
  const normalizado = canal / 255;
  return normalizado <= 0.04045
    ? normalizado / 12.92
    : ((normalizado + 0.055) / 1.055) ** 2.4;
}

function luminanciaSinRedondear(hex: string): number {
  const [rojo, verde, azul] = leerHex(hex).map(linealizar);
  return 0.2126 * rojo + 0.7152 * verde + 0.0722 * azul;
}

export function luminancia(hex: string): number {
  return luminanciaSinRedondear(hex);
}

export function contraste(a: string, b: string): number {
  const luminanciaA = luminanciaSinRedondear(a);
  const luminanciaB = luminanciaSinRedondear(b);
  const clara = Math.max(luminanciaA, luminanciaB);
  const oscura = Math.min(luminanciaA, luminanciaB);
  return Math.round(((clara + 0.05) / (oscura + 0.05)) * 100) / 100;
}

export function cumpleAA(texto: string, fondo: string, grande = false): boolean {
  const luminanciaTexto = luminanciaSinRedondear(texto);
  const luminanciaFondo = luminanciaSinRedondear(fondo);
  const clara = Math.max(luminanciaTexto, luminanciaFondo);
  const oscura = Math.min(luminanciaTexto, luminanciaFondo);
  const razon = (clara + 0.05) / (oscura + 0.05);
  return razon >= (grande ? 3 : 4.5);
}
