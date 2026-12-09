import type { Heroe } from "./tipos";

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const normalizar = (valor: string) =>
    valor
      .trim()
      .toLocaleLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const consulta = normalizar(texto);
  if (consulta === "") return heroes;

  return heroes.filter((heroe) => {
    const datos = [
      heroe.nombre,
      heroe.rol,
      heroe.poder ?? "",
      String(heroe.coste),
      `fuerza ${heroe.fuerza}`,
      `inteligencia intelecto ${heroe.inteligencia}`,
      `velocidad ${heroe.velocidad}`,
    ]
      .map(normalizar)
      .join(" ");
    return datos.includes(consulta);
  });
};
