import { z } from "zod";

export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "Escribe al menos 3 caracteres.")
    .max(60, "Máximo 60 caracteres."),
  integrantes: z
    .array(
      z.number().int("Cada ID debe ser un número entero.").positive("Cada ID debe ser positivo."),
    )
    .min(2, "El equipo necesita al menos 2 integrantes.")
    .max(4, "El equipo admite máximo 4 integrantes.")
    .refine((integrantes) => new Set(integrantes).size === integrantes.length, {
      message: "No repitas el ID de un héroe.",
    }),
});

export type DatosEquipo = z.infer<typeof equipoSchema>;

export function leerFormulario(form: FormData | HTMLFormElement) {
  const datos = form instanceof FormData ? form : new FormData(form);
  const nombre = datos.get("nombre");
  const integrantes = datos.getAll("integrantes").map((valor) => {
    if (typeof valor !== "string" || valor.trim() === "") return Number.NaN;
    return Number(valor);
  });

  return equipoSchema.safeParse({
    nombre: typeof nombre === "string" ? nombre : "",
    integrantes,
  });
}
