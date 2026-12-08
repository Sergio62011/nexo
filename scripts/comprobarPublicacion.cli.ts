import { comprobarPublicacion } from "./comprobarPublicacion.ts";

declare const process: { argv: string[]; exitCode?: number };

const [frontend, api] = process.argv.slice(2);

if (!frontend || !api) {
  console.error("Uso: node scripts/comprobarPublicacion.cli.ts <URL-frontend> <URL-api-v2>");
  process.exitCode = 2;
} else {
  const resultado = await comprobarPublicacion(frontend, api);
  console.log(JSON.stringify(resultado, null, 2));
  if (!resultado.lista) process.exitCode = 1;
}
