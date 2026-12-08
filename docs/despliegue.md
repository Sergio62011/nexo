# Publicación de NEXO en Vercel

## Configuración preparada

- **Framework:** Next.js.
- **Root Directory:** `apps/web`.
- **Fuentes externas a la raíz:** habilitar “Include source files outside of the Root Directory in the Build Step”; Next importa tipos desde `packages/dominio`.
- **Build:** `npm run build`.
- **Variable de entorno:** `NEXT_PUBLIC_NEXO_API=https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` para Production y Preview. La URL se usa al compilar el frontend; no guardar tokens aquí.
- **Ejemplo local:** `apps/web/.env.example`.

## Comprobación de humo después de publicar

Desde la raíz del repositorio, con las URLs públicas:

```bash
node scripts/comprobarPublicacion.cli.ts https://<dominio-vercel> https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2
```

El resultado esperado es `{"lista":true,"frontend":200,"api":200}`. Después, en una ventana privada/sesión nueva, comprobar `/catalogo`, una ruta directa `/heroes/37`, inicio de sesión y una operación CRUD con una cuenta de pruebas. No guardar credenciales ni tokens en este archivo.

## Registro real de publicación

- **URL HTTPS proporcionada:** https://nexoo-delta.vercel.app
- **Commit desplegado:** no identificado; `/catalogo` todavía responde 404.
- **Resultado del script:** `{ "lista": false, "frontend": 404, "api": 200 }` al consultar el frontend y la API v2.
- **Login y CRUD en sesión nueva:** pendiente de comprobar.
- **Ensayo de rollback:** pendiente; no se ha cambiado tráfico de producción.

## Rollback

En Vercel, abrir el proyecto y su lista de Deployments. En el despliegue anterior que estuvo en producción, abrir el menú y seleccionar **Instant Rollback**. Confirmar que `/catalogo` y el script de comprobación vuelven a responder. Registrar aquí la fecha, el despliegue restaurado y el resultado; después, para volver a la versión nueva, usar **Undo Rollback** y promover el despliegue correcto.

El rollback instantáneo reasigna tráfico a un despliegue anterior, no reconstruye el proyecto. Un rollback puede dejar variables de entorno con la configuración que tenía ese build; revisar las variables y hacer un build nuevo si cambiaron.
