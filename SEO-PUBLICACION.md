> Documento histórico de la versión anterior de 34 páginas. Para la versión actual de 29 páginas y migración, consultar SEO-MIGRACION.md.

# AMG — Recuperación SEO y publicación controlada
Fecha: 22/12/2026. Basado en landing(1).rar (versión actual) y páginas preparadas el 15/12. **No es un despliegue ejecutado.**

## Qué cambió
- 34 URLs estáticas: 5 existentes + 7 servicios + 11 fichas de productos + 5 proyectos/casos + 5 recursos + 1 solicitud. El sitemap enumera las 34. No sustituimos ninguna app, SSO, Core, Control Center ni portafolio.
- Mantenemos las cuatro opciones del navbar original, las pinturas y el diseño principal. Los títulos de las tarjetas enlazan servicios; los detalles siguen con su modal. Los directorios de Soluciones/Sistemas incorporan enlaces comerciales, y el footer agrega proyectos, recursos, solicitud, privacidad y portafolio. Los accesos de demo originales se mantienen.
- Contacto: +56 9 3540 1714, alejandro@amgdeveloper.cl. Revisar que ambos reciben mensajes. No se ha enviado un mensaje de prueba.
- H1, title, descripción, canonical, OG/Twitter, idioma es-CL, Organization coherente, breadcrumbs; Service en servicios, SoftwareApplication en fichas, Article en guías. Sin calificaciones, precios ni clientes inventados. SoftwareApplication sin ofertas/reseñas no se promete como rich result de Google. Casos y artículos contienen ejemplos/estado explícitos: revisar alcance comercial antes de publicar.
- 404 raíz deshabilita el fallback SPA de Pages; XML y robots son estáticos. _routes.json limita Pages Functions a API. Proxy conserva autenticación, método y respuesta de Core y añade noindex/no-store. Local/Docker usa misma tabla de redirects que Pages y devuelve 404 real.
- Privacidad: se preserva la sección de LinkedIn; se añadió tratamiento observable de consultas y visita al sitio. Validar declaraciones con prácticas efectivas, proveedores y avisos de datos. No se hizo auditoría legal de la política.
- Imágenes originales conservadas. Versiones móviles comprimidas, srcset/width/height/lazy en pinturas decorativas, textura reducida en móvil, no se crean SVG que ya estaban ocultos a <=900px; caché versionada de CSS y JS. No se prometen mejoras de Lighthouse sin medir en producción.
- Eventos locales amg:marketing: contact_click, contact_prepare, demo_click, portfolio_click. Sin transmisión, cookies ni almacenamiento. No se incluyen credenciales o ID Analytics. No registrar eventos de formulario como lead entregado.

## Antes de reemplazar
1. Haz respaldo de la carpeta o repo original. Extrae ZIP y compara la carpeta landing contra apps/landing o root del repositorio bentlyy/amg-landing. Mantén .git, secretos, configuración de CI y .env fuera del reemplazo.
2. En la carpeta nueva ejecuta Node >=20: npm test, npm run build, npm run dev. No necesita servidor Core para las páginas de marketing.
3. Revisa las cuatro páginas principales en móvil y escritorio. Abre tarjetas y modales; prueba menú responsive, links de proyectos/recursos y acceso a demos sin enviar formularios reales. Prueba los 34 paths (listados en sitemap) y /ruta-inexistente (404). Confirma que aceptar una demo autentica mediante el flujo existente sin exponer datos.
4. Usa un branch/staging Cloudflare Pages, no main directamente. Verifica XML, 404 real, redirects legacy, /api/*, favicon, OG, imágenes, title y canonical. No indexar staging (aplica protección de acceso/controles apropiados al entorno). Cloudflare Pages documenta que 404.html deshabilita el fallback a index.html: https://developers.cloudflare.com/pages/configuration/serving-pages/
5. Ejecuta PageSpeed Insights en móvil/escritorio en '/', '/soluciones/software-a-medida', '/sistemas/inventario', '/solicitar-proyecto', prueba con fuentes reales. Toma tres mediciones por página y compara mediana. Baseline producción 82 móvil, 98 escritorio, LCP 4.9 / 1.0 s; no son puntuaciones de esta entrega.
6. Una vez aprobado el staging, publica mediante workflow ya existente, que ahora ejecuta npm test antes de deploy. El flujo publica al push a main; no hacer push mientras estás probando. Mantén rollback al último deploy bueno.

## Configuración Cloudflare pendiente (requiere acceso y decisión del propietario)
- Verifica que Pages build output es public, no existe un rewrite global a /index.html y las rutas de función son únicamente /api y /api/*.
- Crear una Redirect Rule exclusivamente para hostname equals www.amgdeveloper.cl, status 301, URL dinámica concat("https://amgdeveloper.cl", http.request.uri.path), preservar query string. No aplicar a *.amgdeveloper.cl ni modificar MX/TXT/SSO. Revisa reglas existentes para no duplicar y prueba /, /soluciones/software-a-medida?utm_source=test. HTTP -> HTTPS según configuración actual; confirmar cadena corta.
- Referencia oficial: https://developers.cloudflare.com/pages/how-to/www-redirect/
- Si el dominio pages.dev se usa públicamente, considera redirigir SOLO el hostname de producción verificado a apex, sin bloquear preview. No se aplicó ninguna regla.
- En robots.txt las señales de bots gestionadas por Cloudflare se conservan como configuración de zona. No se simularon ni cambiaron reglas de AI, firewall o credenciales. No activar HSTS includeSubDomains sin auditoría de todos los hosts.
- Verificar Cache-Control real de activos y asegurar que /api nunca se cachea. No activar cache everything global. Verificar los headers noindex de páginas privadas en los hosts de producto.

## Search Console y medición después del deploy autorizado
- En https://search.google.com/search-console/ verificar propiedad de dominio amgdeveloper.cl. Si falta, usar TXT de verificación de ESA cuenta sin eliminar registros actuales. Enviar https://amgdeveloper.cl/sitemap.xml. Revisar inspección de URL, canonical y rendimiento 28 días vs anterior. Pedir indexación de rutas principales solo tras verificar producción.
- https://www.bing.com/webmasters/ importar propiedad/especificar sitemap. No añadir las apps privadas al sitemap.
- GA4: configurar propiedad/flujo real y consentimiento/privacidad, decidir si se desea GTM. El sitio NO contiene tags de GA4/GTM ni envía datos analíticos desde el código entregado. Para integración autorizada, un adaptador escucha document.addEventListener('amg:marketing', event => ...), valida únicamente event.detail.event/channel/page_path y transmite si las preferencias lo permiten. No mandar correo, teléfono, nombre, texto de formulario, URL de retorno SSO o parámetros. contact_prepare y contact_click son intenciones, no lead_submit. Lead confirmado requeriría backend de recepción y deduplicación, fuera de esta entrega.
- Cloudflare Web Analytics puede estar insertado por Cloudflare, comprobar panel antes de añadir otro recolector.
- Looker Studio: construir vista SEO gratuita y conectar únicamente las cuentas autorizadas. Google Alerts en marca exacta. Monitorización de Control Center mediante APIs de solo lectura, historial y alertas; implementar en el proyecto correspondiente, no en landing estática.
- Perfil de Empresa Google solo si existe atención cara a cara real. No inventar dirección.

## Alcance pendiente fuera de la carpeta landing
Portafolio: sitemap, canonical, Person/ProfilePage, política de indexación de hub y comprobación de su rendimiento. Vitaria: robots que devuelve error de tenant y sitemap con host vitaria.app/rutas privadas (corregir desde su backend y definir dominio comercial). Apps y auth: conservar autenticación/noindex y corregir sitemap/robots en sus propios proyectos si procede. El código de esas aplicaciones no estaba incluido, no se modifica.

## Validación y límites
Pruebas reproducibles de 34 páginas SEO únicas, canonical/OG/schema, sitemap, enlaces y anclas, 34 accesibles desde portada, 60 pruebas Node de rutas, HEAD, 404, redirects, recursos, fallo explícito del proxy sin Core y proxy con upstream simulado (método, query, cuerpo, estado y cookies). 15 scripts JS parseados sin error. Revisado HTML/JS y assets por inspección estática. No se ejecutó un navegador local: el lanzador Chromium presente no tenía binario ejecutable. No se simuló aprobación visual ni Lighthouse. Pruebas Cloudflare y Core real, correo y analítica pendientes de staging. No se tocó producción ni se cambió DNS.
