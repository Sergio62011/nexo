# Avance declarado

## 1. Gestores de paquetes

Pruebas del navegador: no disponibles
Verificación local declarada: sí
Evidencia: npm i, luego npm ci

## 2. Primer proyecto React y Vite

Pruebas del navegador: no disponibles
Verificación local declarada: sí
Evidencia: al darle reclutar a un heroe, aparece su nombre con heroe seleccionado

## 3. TypeScript profundizado

Pruebas del navegador: no disponibles
Verificación local declarada: sí
Evidencia: Probe catalogoco invalido en http://localhost:5173/?fixture-invalido y mostro la pagina de error

## 4. Funciones flecha y anónimas

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: en mi proyecto lo probe con los 3 casos, ademas busque varios heroes para ver que si funcionara

## 5. Recorrer arrays y objetos

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: el coste y la potencia cuando no hay ningin heroe es 0, hice comprobaciones con varias combinaciones diferentes de heroes y el coste y potencia cambian

## 6. Spread y rest

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: se rechazan duplicados y  quinto heroe, se muestran mensajes en la ui para los 2 casos

## 7. JavaScript moderno

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: en la interfaz se añadio el boton que carga la mision y se muestra el mensaje corrrectamente


## 8. Funciones síncronas y asíncronas

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: comprobado

## 9. Hooks desde cero

Pruebas del navegador: no disponibles
Verificación local declarada: sí
Evidencia: se cancela al darle desmontar en la interfaz, aoarece en red en el inspector de codigo

## 10. Gestión de estado global

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: se hizo la validacion en la pagina y pues se comprobo que si funciona

## 11. Formatos de intercambio

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: al darle click en aplicar filtros, se poinen los datos en la URL

## 12. Componentes UI modernos

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

export function EstadoCatalogo(props: Props) {
  if (props.estado === "cargando") {
    return <p role="status">Buscando héroes…</p>;
  }

  if (props.estado === "error") {
    return <div role="alert">
      <p>{props.error ?? "No se pudo cargar el catálogo."}</p>
      <button type="button" onClick={props.onReintentar}>Reintentar</button>
    </div>;
  }

  if (props.heroes.length === 0) {
    return <p>Sin héroes</p>;
  }

  return <ul aria-label="Héroes del catálogo">
    {props.heroes.map(heroe => (
      <li key={heroe.id}>
        <button type="button" onClick={() => props.onSeleccionar(heroe.id)}>{heroe.nombre}</button>
      </li>
    ))}
  </ul>;
}

## 13. Tooling y flujo de desarrollo

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: {
  "name": "nexo-taller",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --config labs/vite/vite.config.ts",
    "build": "npm run typecheck && vite build --config labs/vite/vite.config.ts",
    "preview": "vite preview --config labs/vite/vite.config.ts",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "format:check": "prettier --check .",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/react": "18.3.12",
    "@types/react-dom": "18.3.1",
    "@vitejs/plugin-react": "6.3.0",
    "eslint": "^10.16.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.8",
    "globals": "^17.15.0",
    "prettier": "^3.10.2",
    "typescript": "5.6.3",
    "typescript-eslint": "^8.75.0",
    "vite": "8.4.0",
    "vitest": "^5.1.2"
  }
}


## 14. Testing frontend

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: import type { Accion } from "../packages/dominio/equipoReducer";

type ReducerEquipo = (estado: number[], accion: Accion) => number[];

function coincide(actual: unknown, esperado: number[]): actual is number[] {
  return (
    Array.isArray(actual) &&
    actual.length === esperado.length &&
    actual.every((id, indice) => id === esperado[indice])
  );
}

export function probarReducer(reducer: ReducerEquipo): boolean {
  function comprobar(estado: number[], accion: Accion, esperado: number[]): boolean {
    const copiaOriginal = [...estado];
    const resultado = reducer(estado, accion);
    return coincide(estado, copiaOriginal) && coincide(resultado, esperado);
  }

  try {
    return (
      comprobar([], { tipo: "añadir", id: 7 }, [7]) &&
      comprobar([7], { tipo: "añadir", id: 7 }, [7]) &&
      comprobar([1, 2, 3, 4], { tipo: "añadir", id: 5 }, [1, 2, 3, 4]) &&
      comprobar([1, 2, 3], { tipo: "retirar", id: 2 }, [1, 3]) &&
      comprobar([1, 2], { tipo: "vaciar" }, [])
    );
  } catch {
    return false;
  }
}

## 15. Meta-frameworks

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: 

Borrador conservado de la versión anterior:
export default function Loading() {
  return <p role="status">Cargando central de operaciones…</p>;
}
al verificar en next, funciona cuando no existe una ruta valida y demas

## 16. Arquitecturas de rendering

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: 

Borrador conservado de la versión anterior:
export const dynamic = "force-dynamic";

export default async function CatalogoPage() {
  const respuesta = await fetch("https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/catalogo", { cache: "no-store" });
  if (!respuesta.ok) throw new Error("No se pudo cargar el catálogo");
  const datos = await respuesta.json();
  return <main><h1>Catálogo</h1><p>{datos.heroes.length} héroes disponibles</p></main>;
}
en la interfaz el catalogo muestra los nombres filtrables, cada héroe enlaza a su ruta dinámica

## 17. Servicios web

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: 

Borrador conservado de la versión anterior:
# Fronteras de NEXO

Navegador → BFF Next.js → catálogo público
                       → base de datos

GET catálogo: sin sesión, solo lectura.
POST equipo: sesión verificada en servidor.

Métodos y estados observados en Network:

Datos que nunca deben llegar al navegador:

Origen permitido y configuración CORS:
fnciona, mientras se hace la peticion a la api se muestra un mensaje de cargando 


## 18. REST API

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: 

Borrador conservado de la versión anterior:
import { cargarJSON } from "./cargar";

export type Pagina<T> = { results: T[]; next: string | null };

export async function cargarPaginas<T>(url: string, signal?: AbortSignal): Promise<T[]> {
  const resultado: T[] = [];
  let siguiente: string | null = url;
  while (siguiente) {
    const pagina: Pagina<T> = await cargarJSON<Pagina<T>>(siguiente, signal);
    resultado.push(...pagina.results);
    siguiente = pagina.next;
  }
  return resultado;
}


## 19. Autenticación y autorización

Pruebas del navegador: superadas
Verificación local declarada: sí
Evidencia: 

Borrador conservado de la versión anterior:
# Casos de acceso

Proveedor de sesiones:
Ubicación de la verificación en servidor:

Sin sesión → crear equipo → 401
Operador A → editar equipo de B → 403 o 404
Operador → publicar misión → 403
Coordinador → publicar misión válida → éxito
Cerrar sesión → repetir escritura → 401

Resultado y evidencia por caso:
verigfique que si iniciar sesion y se registrara, cree un usuario llamado aaa-123 con contraseña 1234567891

## 20. Formularios complejos

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
import { z } from "zod";

export const equipoSchema = z.object({
  nombre: z.string().trim().min(3).max(60),
  integrantes: z.array(z.object({ id: z.number().int().positive() })).min(2).max(4),
});

export type EntradaEquipo = z.infer<typeof equipoSchema>;


## 21. APIs type-safe

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
"use server";

export type ResultadoGuardar =
  | { ok: true; id: string }
  | { ok: false; error: string };

export async function guardarEquipo(entrada: unknown): Promise<ResultadoGuardar> {
  return { ok: false, error: "Implementa sesión, esquema, reglas y persistencia" };
}


## 22. GraphQL

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
type Heroe { id: ID!, nombre: String!, rol: String! }
type Lugar { id: ID!, nombre: String! }
type Mision { id: ID!, nombre: String!, lugar: Lugar!, heroes: [Heroe!]! }
type Asignacion { id: ID!, mision: Mision! }
input AsignarInput { misionId: ID!, equipoId: ID! }
type Query { mision(id: ID!): Mision }
type Mutation { asignarEquipo(input: AsignarInput!): Asignacion! }


## 23. Reactividad y signals

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
import { signal, computed } from "@preact/signals-react";

export const costes = signal<number[]>([]);
export const presupuesto = signal(100);
export const disponible = computed(() => presupuesto.value - costes.value.reduce((s, n) => s + n, 0));

export function añadirCoste(coste: number) {
  costes.value = [...costes.value, coste];
}


## 24. WebAssembly

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
(module
  (func (export "media") (param $f f64) (param $i f64) (param $v f64) (result f64)
    local.get $f
    local.get $i
    f64.add
    local.get $v
    f64.add
    f64.const 3
    f64.div))


## 25. Performance web

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
# Medición de NEXO

URL y commit:
Dispositivo, red y herramienta:

Antes (tres ejecuciones, mediana):
LCP:
CLS:
TBT (laboratorio; no equivale a INP):
Tamaño de JS:

Cambio aplicado:
Después, mismas condiciones:

INP de campo, si hay datos suficientes:
Limitaciones:


## 26. Desarrollo asistido por IA

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
# Registro de IA

## Uso 1
Problema:
Prompt sin datos privados:
Fragmento recibido:
Cambio tras revisión:
Prueba ejecutada y resultado:

## Uso 2
Problema:
Prompt:
Revisión:
Prueba:

## Uso 3
Problema:
Prompt:
Revisión:
Prueba:

## Sugerencia rechazada
Propuesta:
Motivo técnico:


## 27. CI/CD y DevOps

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
name: Calidad
on: [push, pull_request]
jobs:
  verificar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test -- --run
      - run: npm run build


## 28. Despliegue en producción

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
# Publicación

Proveedor de frontend/servidor:
Base persistente:
URL HTTPS:
Commit publicado:
Variables por entorno (solo nombres):
Migraciones aplicadas:

## Prueba de humo
Ruta directa /catalogo:
Iniciar sesión:
Crear y recuperar tras recarga:
Cerrar sesión y denegar escritura:

## Rollback
Versión anterior:
Pasos para restaurarla:
Compatibilidad de base de datos:
Resultado de ensayo:


## 29. Profesionalización frontend

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: 

Borrador conservado de la versión anterior:
# Demostración de cinco minutos

0:00 · Problema y arquitectura
1:00 · Catálogo, estados y accesibilidad
2:00 · Equipo, validación y persistencia
3:00 · Autorización y pruebas negativas
4:00 · Performance, WASM y despliegue

Feedback recibido:
Mejora aplicada:
Commit de la mejora:
Licencias y procedencia de recursos:
PR revisado:


## 30. Tokens primitivos: la paleta de NEXO

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: sin registrar

## 31. Tokens semánticos y tema de formación

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: sin registrar

## 32. Escalas de texto, espacio y movimiento

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: sin registrar

## 33. Estilos base globales

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: sin registrar

## 34. Contraste comprobable de la paleta

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: sin registrar

## 35. Tokens en la app Next.js

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: sin registrar

## 36. Componentes que solo usan tokens

Pruebas del navegador: pendientes
Verificación local declarada: pendiente
Evidencia: sin registrar
