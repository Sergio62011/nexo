# Revisión de usos de IA

Este registro describe tres usos de IA en el proyecto. Revisé cada propuesta y ejecuté pruebas; no se incluyeron credenciales ni datos personales.

## 1. Normalización de una selección importada

- **Prompt:** Implementar `normalizarIds(valor)` para aceptar solo enteros positivos, conservar su orden, quitar duplicados y no mutar la entrada. Analizar también la propuesta `valor.map(Number).filter(Boolean)`.
- **Fragmento recibido:** `valor.map(Number).filter(Boolean)`.
- **Revisión humana:** Rechacé la propuesta. No comprueba `Array.isArray`, convierte texto como `"2"` y booleanos como `true`, conserva números negativos y decimales y no quita duplicados. `filter(Boolean)` solo elimina valores falsy; no valida el contrato.
- **Corrección:** Comprobar que la entrada sea un array; aceptar cada elemento solo si su tipo original es `number`, `Number.isInteger(elemento)` y `elemento > 0`; acumularlo en un `Set` y devolver un array nuevo. La uso al importar un JSON de selección; los errores de otros formularios siguen mostrándose por sus propios validadores.
- **Prueba:** `npm test -- tests/normalizarIds.test.ts` cubre la entrada indicada, tipos coercibles, valores inválidos, duplicados, orden e inmutabilidad.

## 2. Cálculo de potencia con WebAssembly

- **Prompt:** Crear una función WASM que calcule la media de tres estadísticas y conectarla al catálogo con fallback JavaScript y medición.
- **Fragmento recibido:** WAT que suma tres parámetros `f64` y divide el total entre `3`; en la aplicación se suman las medias y se redondea al final.
- **Revisión humana:** Mantuve la media sin redondear en WASM y JavaScript, añadí fallback ante fallo de carga y comprobé la paridad. El tiempo medido incluye el intento de cargar/compilar el módulo; no asumo que WASM sea más rápido.
- **Prueba:** `npm test -- tests/potencia.test.ts` verifica paridad y fallback; la compilación y `npm run build` verifican que el binario se genera y se copia a `dist`.

## 3. Caché del catálogo público

- **Prompt:** Crear caché en memoria que deduplique cargas pendientes, conserve éxitos, permita reintentar errores y no deje que una petición anterior reemplace el resultado luego de invalidar.
- **Fragmento recibido:** Caché genérica con una promesa pendiente, un valor exitoso y una generación que cambia al invalidar.
- **Revisión humana:** Verifiqué el orden de llamadas simultáneas, el reintento tras rechazo y el caso en que la petición antigua termina después de la nueva. Limité la caché al catálogo público del navegador; no almaceno datos de sesión.
- **Prueba:** `npm test -- tests/cacheCatalogo.test.ts` verifica deduplicación, invalidación, reintento y protección contra respuestas antiguas.
