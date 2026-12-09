# Evidencias NEXO · pasos 1–29

Una prueba automatizada se identifica por su comando y archivo. Los registros manuales se atribuyen a `docs/avance.md` y no se presentan como pruebas automatizadas. El verificador solo comprueba campos, pasos y duplicados; no verifica que el archivo exista ni que la prueba descrita haya pasado.

| Paso | Ruta                                  | Símbolo                                                                     | Prueba o evidencia real                                                                                                      |
| ---: | ------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
|    1 | `package.json`                        | `scripts`                                                                   | Declaración del estudiante en `docs/avance.md`: `npm i` y luego `npm ci`; no repetido en esta revisión.                      |
|    2 | `labs/vite/src/TarjetaHeroe.tsx`      | `TarjetaHeroe`                                                              | Declaración del estudiante en `docs/avance.md`: al reclutar, aparece “Héroe seleccionado”.                                   |
|    3 | `packages/dominio/estado.ts`          | `EstadoCarga<T>`                                                            | Declaración del estudiante en `docs/avance.md`: fixture inválido muestra el error del catálogo.                              |
|    4 | `packages/dominio/filtrar.ts`         | `filtrarHeroes`                                                             | `npm test -- --run tests/unit/dominio.test.ts`: búsqueda sin mayúsculas y sin coincidencias.                                 |
|    5 | `packages/dominio/resumir.ts`         | `resumirEquipo`                                                             | `npm test -- --run tests/unit/dominio.test.ts`: coste, potencia y roles del equipo.                                          |
|    6 | `packages/dominio/reclutar.ts`        | `reclutar`, `sumarCreditos`                                                 | Declaración del estudiante en `docs/avance.md`: duplicado y quinto héroe rechazados en la UI.                                |
|    7 | `packages/dominio/etiqueta.ts`        | `etiquetaMision`                                                            | Declaración del estudiante en `docs/avance.md`: botón carga y muestra la etiqueta de misión.                                 |
|    8 | `packages/dominio/cargar.ts`          | `cargarJSON`                                                                | Declaración del estudiante en `docs/avance.md`: carga asíncrona comprobada; sin prueba unitaria específica registrada.       |
|    9 | `labs/vite/src/useCatalogo.ts`        | `useCatalogo`                                                               | Declaración del estudiante en `docs/avance.md`: desmontar el catálogo cancela la solicitud observada en Network.             |
|   10 | `packages/dominio/equipoReducer.ts`   | `equipoReducer`                                                             | `npm test -- --run tests/equipo.test.ts`: contrato del reducer y casos defectuosos.                                          |
|   11 | `packages/dominio/filtros.ts`         | `serializarFiltros`                                                         | `npm test -- --run tests/unit/dominio.test.ts`: URLSearchParams conserva espacios, `ñ` y `&`.                                |
|   12 | `labs/vite/src/EstadoCatalogo.tsx`    | `EstadoCatalogo`                                                            | Declaración del estudiante en `docs/avance.md`; `npm run build` compila la app.                                              |
|   13 | `package.json`                        | `dev`, `lint`, `typecheck`, `test`, `build`                                 | Verificación local: lint, typecheck, 66 pruebas y build de raíz pasaron; ver salida local de esta revisión.                  |
|   14 | `tests/equipo.contrato.ts`            | `probarReducer`                                                             | `npm test -- --run tests/equipo.test.ts`: acepta el reducer correcto y distingue cinco defectos.                             |
|   15 | `apps/web/components/EnlaceHeroe.tsx` | `rutaHeroe`, `EnlaceHeroe`                                                  | `npm test -- --run tests/heroe.test.tsx`: rutas válidas, rechazos y HTML del enlace.                                         |
|   16 | `apps/web/lib/catalogoServidor.ts`, `apps/web/lib/misionesServidor.ts`, `apps/web/app/page.tsx`, `apps/web/app/formacion/[id]/page.tsx` | `cargarCatalogoServidor`, `ListaMisiones`, `Formacion` | `npm --prefix apps/web run build`: `/` queda como HTML prerenderizado parcial; portada estática y misiones paginadas desde `GET /misiones` con `no-store`. |
|   17 | `apps/web/lib/servicios.ts`           | `obtenerHeroes`, `obtenerHeroe`, `crearEquipo`                              | `npm --prefix apps/web run build` pasa; una petición real de servicio no se repitió en esta revisión.                        |
|   18 | `apps/web/lib/operaciones.ts`         | operaciones de equipos y asignaciones                                       | `npm --prefix apps/web run build` pasa; CRUD real de producción sigue sin evidencia registrada.                              |
|   19 | `apps/web/lib/autenticacion.ts`       | `registrarUsuario`, `iniciarSesion`, `obtenerUsuarioActual`, `cerrarSesion` | `npm test -- --run tests/autenticacion.test.ts`: éxito, HTTP, red y logout 204 simulados.                                    |
|   20 | `apps/web/lib/formulario.ts`          | `equipoSchema`, `leerFormulario`                                            | `npm test -- --run tests/formulario.test.ts`: conversión, límites y entradas inválidas.                                      |
|   21 | `apps/web/lib/respuestaEquipo.ts`     | `esEquipo`, `interpretarEquipo`                                             | `npm test -- --run tests/respuestaEquipo.test.ts`: guarda un equipo válido y rechaza formato incorrecto.                     |
|   22 | `apps/web/lib/consultas.ts`, `apps/web/components/BriefingMision.tsx` | `consultarMision`, `asignarEquipo`, `BriefingMision` | `npm test -- --run tests/consultas.test.ts`: variables, Bearer y errores GraphQL simulados; build de Next compilado. |
|   23 | `labs/signals/src/presupuesto.ts`     | `crearPresupuesto`                                                          | `npm --prefix labs/signals run build`: TypeScript y Vite compilan Signals.                                                   |
|   24 | `wasm/potencia.wat`                   | export `media`                                                              | `npm test -- --run tests/potencia.test.ts`: paridad y fallback; `npm run build` incluye el WASM.                             |
|   25 | `apps/web/lib/cacheCatalogo.ts`       | `crearCacheCatalogo`                                                        | `npm test -- --run tests/cacheCatalogo.test.ts`: deduplicación, invalidación, reintento y carrera.                           |
|   26 | `packages/dominio/normalizarIds.ts`   | `normalizarIds`                                                             | `npm test -- --run tests/normalizarIds.test.ts`: tipos válidos, duplicados, orden e inmutabilidad; revisión en `docs/ia.md`. |
|   27 | `.github/workflows/ci.yml`            | job `verificar`                                                             | Lint, typecheck, 66 pruebas y builds locales pasan; una ejecución real de Actions no está registrada.                        |
|   28 | `scripts/comprobarPublicacion.ts`     | `comprobarPublicacion`                                                      |                                                                                                                              |
|   29 | `packages/dominio/revisarEntrega.ts`  | `revisarEntrega`                                                            | `npm test -- --run tests/revisarEntrega.test.ts`: límites 1–29, faltantes, duplicados e índice de evidencias.                |

## Pendientes de evidencia

- **Paso 28:** la URL proporcionada es `https://nexoo-delta.vercel.app`, pero la prueba da frontend 404 y API 200. Falta corregir la ruta, identificar el commit desplegado, comprobar login/CRUD y registrar el ensayo de rollback.
- También faltan evidencias del README ejecutado desde cero, PR revisado, feedback y mejora asociada, ensayo de sustentación de cinco minutos, licencias de recursos y registro de incidencias.

## Criterio técnico

`revisarEntrega` agrupa las entradas por paso con `Map`, elimina del resultado los pasos completos con `filter` y considera completo un único registro cuyos tres campos pasan `every`. [Map](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Map), [filter](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) y [every](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array/every) describen esas operaciones.

## Componentes UI modernos · tokens del sistema de diseño

Los tokens primitivos de `packages/estilos/primitivos.css` nombran valores de marca, como lima u oro. `packages/estilos/semanticos.css` los asigna a propósitos como `--color-acento` y `--color-foco`, que son los únicos tokens que deben consumir los componentes. Así, `.tema-formacion` cambia solo el acento, su estado hover y el foco a dorado; las tarjetas y botones conservan sus estilos y no hay que duplicar reglas de componentes.

## Contraste comprobable · campos y bordes

`npm test -- --run tests/contraste.test.ts` protege la luminancia relativa y los pares de texto/acento de la paleta. El borde `#304243` sobre el fondo `#0c181a` alcanza solo 1.71:1, insuficiente para distinguir con claridad el límite de un control. Por eso los campos deben usar el token semántico `--color-borde-fuerte`, que apunta a `--nexo-salvia-400` y supera 3:1 sobre el fondo.

## Componentes que solo usan tokens · paso 36

`apps/web/components/TarjetaHeroe.module.css` define superficie, borde, selección, hover, tipografía y movimiento con tokens compartidos. Las tarjetas usan `useEquipo` y el botón global `.boton-primario`; la misma tarjeta aparece en catálogo y formación. Los demás componentes de Next usan módulos CSS locales para sus estilos y variables semánticas para color, espacio y tipografía. La búsqueda `rg -n '#[0-9a-fA-F]{3,8}' apps/web/components --glob '*.module.css'` no encontró colores escritos a mano. `npm --prefix apps/web run build` pasó.

Captura comparativa de la tarjeta junto a la referencia: pendiente de registrar desde el navegador después de iniciar Next.js.
