import { z } from "zod";
import type { Heroe } from "./tipos";

export const HeroeSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  rol: z.string(),
  poder: z.string().optional(),
  descripcion: z.string().optional(),
  coste: z.number(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  arte: z
    .object({
      retrato: z.string(),
      columna: z.number(),
      fila: z.number(),
      columnas: z.number(),
      filas: z.number(),
    })
    .optional(),
});

export const CatalogoSchema = z.object({ heroes: z.array(HeroeSchema) });

export function esHeroe(valor: unknown): valor is Heroe {
  return HeroeSchema.safeParse(valor).success;
}

export function validarCatalogo(valor: unknown): Heroe[] {
  const resultado = CatalogoSchema.safeParse(valor);
  if (!resultado.success) {
    throw new Error(
      `Catálogo inválido: ${resultado.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")}`,
    );
  }
  return resultado.data.heroes;
}
