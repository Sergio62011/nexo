export function etiquetaMision(mision?: { nombre?: string | null; presupuesto?: number | null }) {
  const { nombre, presupuesto } = mision ?? {};
  return {
    nombre: nombre ?? "Sin misión",
    presupuesto: presupuesto ?? 100,
  };
}
