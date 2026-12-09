import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  const coste = equipo.reduce((total, heroe) => total + heroe.coste, 0);
  const sumaEstadisticas = equipo.reduce(
    (total, heroe) => total + heroe.fuerza + heroe.inteligencia + heroe.velocidad,
    0,
  );
  const potencia = Math.round(sumaEstadisticas / 3);
  const roles = [...new Set(equipo.map((heroe) => heroe.rol))];

  return { coste, potencia, roles };
}


export function calcularSaldo(presupuesto: number, heroes: { coste: number }[]) {
  const costeTotal = heroes.reduce((t, h) => t + h.coste, 0);

  return {
    costeTotal,
    saldo: presupuesto - costeTotal,
    excede: costeTotal > presupuesto,
  };
}