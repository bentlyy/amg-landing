# AGENTS — Landing pública AMG

Contexto exclusivo de `apps/landing`. No aplica al Core ni a los productos.

## Alcance
- Landing de marketing y ventas. No sirve login, cuenta ni contratación propia.
- Producción: `https://amgdeveloper.cl` y `www`, servidos por Cloudflare Pages.
- Repo git anidado: remoto `bentlyy/amg-landing`, branch `main`. Push a `main` despliega.
- `public/` es estático; `src/server.mjs` solo lo sirve en local/Docker y proxya `/api/*` al Core.

## Estructura
- `public/index.html`: landing principal (diseño v7, sin la sección “SEÑALES” ni copy de planilla).
- `public/sistemas.html`, `soluciones.html`, `nosotros.html`, `privacy.html`: páginas secundarias.
- `public/assets/tailwind.css`: Tailwind v3.4.17 ya compilado.
- `public/assets/landing.css`: CSS propio de la landing, se carga después de Tailwind.
- `public/assets/site.js`: tabs de programas en `sistemas.html`.
- `src/tailwind.css`: directivas fuente de Tailwind. No hay compilación de frontend ni dependencias externas; build valida SEO.
- `src/server.mjs`: estáticos, URLs limpias (`/sistemas` → `sistemas.html`), redirects legacy y proxy `/api`.
- `functions/api/[[path]].js`: proxy `/api/*` en Cloudflare Pages hacia `https://auth.amgdeveloper.cl`.
- `public/_redirects`: redirects de Pages; debe mantenerse alineado con `legacyRedirects` de `src/server.mjs`.

## Local y Docker
- `npm run dev` → `http://localhost:3000`. Para páginas estáticas no necesita el Core; `/api` sí.
- Docker: `docker compose -f docker-compose.dev.yml up -d --build landing`.
- No hay volume mount: después de editar `public/` hay que rebuildear el contenedor.
- `GET /health` responde `ok`.
- Variables relevantes: `PORT`, `AUTH_PUBLIC_URL`, `AUTH_INTERNAL_URL`, `CORE_URL`.

## Deploy
- Proyecto Cloudflare Pages: `amg-landing`.
- Automático: push a `main` ejecuta `.github/workflows/deploy.yml`.
- Manual: `npm run deploy` (requiere Wrangler y credenciales).
- Apex y `www` salen de este proyecto.
- Tras desplegar, verificar `https://amgdeveloper.cl/`, `/assets/landing.css`, páginas públicas y assets. Cloudflare puede tardar unos segundos.
- No commitear `.env` ni `.wrangler/`.

## Contenido y conversión
- Posicionamiento: software a medida para ventas, inventario, agenda, cobros, producción y datos.
- Secciones principales: `#inicio`, `#servicios`, `#proceso`, `#sistemas`, `#contacto`.
- Navbar consistente en toda la landing: `Inicio`, `Soluciones`, `Sistemas`, `Quiénes somos`; `Soluciones` apunta a `/soluciones` y `Sistemas` a `/sistemas`, no a secciones internas que cambien entre páginas.
- El formulario de contacto no tiene backend. `[data-mail-form]` arma un `mailto:` a `alejandro@amgdeveloper.cl` usando `data-subject`.
- Teléfono visible: `+56 9 3540 1714` (`tel:+56935401714`). WhatsApp corporativo en páginas que lo ofrecen.
- Un envío real requeriría endpoint propio, validación y antispam; no simular que el formulario “envía” sin backend.
- CTAs de header, menú móvil y hero deben apuntar a `#contacto`.

## SEO, iconos y caché
- `index.html` incluye title, description, canonical, `robots: index, follow`, theme-color, OG/Twitter y JSON-LD.
- Canonical de la home: `https://amgdeveloper.cl/`. No reintroducir `noindex` en producción.
- Iconos activos: `/favicon-amg.svg`, `/favicon-amg.ico`, `/apple-touch-icon-amg.png`, `/icon-512-amg.png`.
- Los archivos viejos (`favicon.ico`, `favicon.svg`, etc.) se conservan por compatibilidad.
- Los navegadores cachean favicons con fuerza. Si se cambia el icono, usar nombres nuevos o subir la versión del manifest; no confiar solo en sobrescribir el archivo.
- `site.webmanifest` define nombre, descripción, tema e iconos; se enlaza como `/site.webmanifest?v=2`.
- `robots.txt` bloquea `/api/`; rutas de identidad antiguas redirigen; `sitemap.xml` lista las páginas públicas. No declarar lastmod sin fechas verificadas.
- Imagen social: `/og-amg.png`, 1200×630.

## Diseño
- Paleta base: `#06080a` primario, `#fbf9f6` fondo, `#fc934f` acento, `#1e2022` primary-container.
- Marca: cuatro rectángulos redondeados en SVG inline; no usar imágenes externas para el logo.
- Tipografías: Plus Jakarta Sans y JetBrains Mono vía Google Fonts.
- Material Symbols se carga con subset `icon_names` en la URL. Si se agrega un icono nuevo, agregarlo al subset o se renderizará como texto.
- `check_circle` es obligatorio en el cierre de contacto; su ausencia inflaba el layout.
- Mantener foco visible, labels, `aria-live` del formulario y menú móvil con `<details>`.

## Verificación
- Ejecutar `npm test` (SEO y smoke test HTTP), `npm run build` valida SEO y `npm run seo:sitemap` regenera sitemap.
- Chequeo HTTP local: `/`, `/assets/landing.css`, `/favicon-amg.svg`, `/site.webmanifest?v=2`, `/sistemas`, `/soluciones`, `/nosotros`, `/privacy`.
- Validación visual/DOM con Chrome DevTools en `127.0.0.1:9223`.
- Verificar desktop y móvil: sin overflow horizontal, sin errores JS/red, contacto al final, 3 campos requeridos, `mailto:` y `tel:` presentes.
- `git diff --check` puede mostrar solo warnings de CRLF en Windows; no son errores.

## Reglas de trabajo
- Preservar el head de producción al cambiar la landing: SEO, canonical, OG/Twitter, JSON-LD, favicons y manifest.
- La landing de producción usa `/assets/landing.css`.
- No tocar el Core para cambios visuales de la landing.
- No imprimir ni commitear secretos.
- Commitear y desplegar solo cuando el usuario lo pida.

## Arquitectura SEO restaurada (22/12/2026)
- 29 rutas estáticas públicas con metadatos y canonical propios. Proyectos trasladados al portafolio; no recrear páginas de casos en la landing. Mantener directorios soluciones, sistemas, recursos y solicitud.
- No retirar `public/404.html`: impide fallback SPA de Pages. `public/_routes.json` restringe Functions a API. No configurar www/DNS sin permiso.
- Revisar `SEO-MIGRACION.md` antes de publicar; `SEO-PUBLICACION.md` es histórico. El evento local amg:marketing no envía datos, requiere integración aprobada.
