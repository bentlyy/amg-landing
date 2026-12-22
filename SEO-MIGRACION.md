# AMG — Migración SEO de proyectos al portafolio
Fecha de verificación pública: 22/12/2026. Esta entrega no realiza ningún despliegue.

## Estado real observado
- Portafolio: home y seis estudios de caso cargan, canonical propio, descripción, H1, robots index/follow y JSON-LD presentes. Sitemap de 7 URLs. Robots permite búsqueda y referencia; Cloudflare añade reglas de rastreadores de entrenamiento. Sin imágenes rotas detectadas en la home.
- /api/session: signedIn false. /hub y /hub/open/vitaria redirigen a auth.amgdeveloper.cl/login; login visible, noindex/nofollow. No se han probado credenciales, sesión iniciada, permisos ni cierre de sesión real.
- Landing en producción todavía enlaza /proyectos; /proyectos/vitaria muestra la página antigua, y www.amgdeveloper.cl/ sirve la home bajo WWW. La migración y el redirect WWW aún están pendientes de publicar.

## Cambios y decisiones
- Landing: 29 URLs, con 5 rutas de casos sustituidas por 301; portafolio: 7 URLs. No se elimina ninguna ficha comercial.
- 28 HTML actualizados: enlaces de proyectos del footer apuntan a portafolio/#proyectos; fichas de Vitaria y TallerPro añaden acceso a sus respectivos casos. CSS y JS existentes, servidor Node, Functions API, configuraciones de auth y CI sin cambios.
- El directorio /proyectos se redirige a la home canónica del portafolio; el enlace visible abre la sección #proyectos. Se elimina el contenido duplicado y las cinco URLs salen del sitemap.
- /contacto y variantes redirigen a /solicitar-proyecto, la página comercial de solicitud.
- 25 rutas históricas/migradas con equivalencia exacta, con alias de barra final y .html = 75 reglas 301. /terminos sin equivalente, cualquier proyecto desconocido y rutas técnicas no se redirigen masivamente. Se conservan redirects anteriores de otras rutas, no se cambian flujos de identidad.
- Las reglas están en public/_redirects (Cloudflare Pages y Node utilizan el mismo fichero). El CSV separado reproduce 75 reglas con parámetro preserve query string y agrega una regla específica WWW -> apex con path y query conservados. El CSV no es una lista completa de todas las redirecciones de la cuenta.
- No se han tocado los 10 redirects de hosts legacy a demo, DNS, SSL, cookies, Core, Auth, Suite o Control Center.

## Publicación (orden seguro)
1. Respaldar landing actual y confirmar que el directorio de entrada corresponde a apps/landing o repo amg-landing. Reemplazar solo landing; eliminar físicamente public/proyectos.html y public/proyectos/ si se hace copia encima. NO sobrescribir variables .env, secretos, .git ni otros proyectos.
2. Ejecutar npm test y npm run build (Node 20+). El workflow existente de deploy prueba antes de publicar. Publicar mediante flujo habitual, no cambiar infraestructura.
3. Probar en producción con curl -I o navegador:
   - /, /sistemas, /sistemas/vitaria, /solicitar-proyecto y /sitemap.xml: 200 y URLs canónicas 29.
   - /proyectos/vitaria?utm_source=prueba: 301 a portafolio.amgdeveloper.cl/proyectos/vitaria (el CSV edge garantiza conservar query; no confundir comportamiento local con el de Pages).
   - /proyectos/suite-amg: 301 a portafolio.amgdeveloper.cl/proyectos/amg-suite.
   - /productos/citas: 301 a /sistemas/agenda-reservas.
   - /portafolio/taller: 301 a portafolio.amgdeveloper.cl/proyectos/tallerpro.
   - /terminos y /proyectos/desconocido: 404.
   - Workspace y cuenta demo: inicio de sesión, retorno, apertura autorizada, cierre sesión. Comprobar cada producto de interés.
4. Cloudflare -> nivel cuenta -> Bulk Redirects. No crear Single Redirect adicional (ya hay 10). Revisar la lista existente amg_seo_redirects y sus reglas activas antes de importar. Si una fuente existente coincide, actualizar ese destino en la lista ORIGINAL y no duplicarla. Si no hay coincidencias, crear amg_seo_migration, importar AMG-Cloudflare-Redirects.csv sin encabezado y activar Bulk Redirect Rule asociada. Si la lista anterior tiene otras entradas, no borrarlas ni sustituirlas. Comprobar que WWW es proxied y tiene TLS válido, no crear ni cambiar DNS sin autorización. Las 75 reglas de Pages ya implementan la migración, la capa Bulk es opcional para gestión centralizada/conservación de query; la regla WWW sí es necesaria si no hay redirección de host.
5. Verificar WWW/ y WWW/sistemas?utm_source=prueba redirigen a apex conservando ruta y query; verificar los 10 hosts demo aún funcionan. Si regla previa entra en conflicto, resolver solo la fuente afectada, no desactivar todas.
6. Google Search Console (propiedad de dominio amgdeveloper.cl): enviar https://amgdeveloper.cl/sitemap.xml y https://portafolio.amgdeveloper.cl/sitemap.xml. Si se prefiere visibilidad separada, añadir propiedad URL-prefix del portafolio. No enviar los paths 301. Inspeccionar destino y solicitar indexación de URLs prioritarias, no borrar URLs antiguas ni usar herramientas de retirada para la migración normal.
7. Tras 7–14 días, revisar informe de páginas (redirigidas, no indexadas, 404, 5xx), sitemap, impresiones, CTR y consultas; no esperar indexación instantánea. Configurar después GA4/Cloudflare Web Analytics y tablero Looker Studio con GSC, bajo autorización y respetando consentimiento.

Fuentes técnicas: https://developers.cloudflare.com/pages/configuration/redirects/ ; https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/reference/csv-file-format/ ; https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/create-dashboard/ .
## Pruebas locales
29/29 páginas enlazadas desde portada, 951 enlaces internos, 0 incidencias del validador. 148 tests Node pasaron, incluyendo GET y HEAD, redirecciones y preservación de query mediante el servidor local, 404, recursos y proxy API simulado. No se ha ejecutado despliegue Cloudflare ni prueba de sesión autenticada con credenciales ni revisión visual post-cambio. El informe SEO-PUBLICACION.md documenta la versión anterior usando 34 páginas; no es el estado actual de esta entrega.
