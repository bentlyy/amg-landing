# AMG Landing (pública)

Landing de venta y marketing. No sirve cuenta ni contratación propia: esas rutas se resuelven contra el Core.

- `public/`: HTML/CSS/assets de la landing.
- `src/server.mjs`: estáticos con URLs limpias, redirects legacy y proxy `/api` + auth hacia Core (uso local/Docker).
- `functions/api/[[path]].js`: proxy `/api/*` en Cloudflare Pages hacia `https://auth.amgdeveloper.cl`.
- `public/_redirects`: rutas de identidad y redirects legacy para Pages.
- Variables: `AUTH_PUBLIC_URL` (URL pública del Core en enlaces/redirects), `AUTH_INTERNAL_URL` (URL interna para proxy; default igual a pública).
- Rutas fuera de la landing: `/login`, `/registro`, `/recuperar`, `/reset`, `/verificar-email`, `/invitacion` van al Core.
- Secciones locales: `/#contacto`, `/#mi-cuenta`, `/#tus-aplicaciones`, `/#apps-contratar`.
- Legacy: `/productos`, `/prototipos*` y `/contacto` redirigen a páginas locales; `/mi-cuenta`, `/mis-aplicaciones` y `/contratar` redirigen a sus secciones.
- `/api` se proxea al Core para que el login y el catálogo funcionen en el mismo origen.

## Cloudflare Pages

- Proyecto: `amg-landing` (`https://amg-landing-88k.pages.dev`).
- Deploy automático: push a `main` ejecuta `.github/workflows/deploy.yml`.
- Secretos del repo: `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`.
- Deploy manual: `npm run deploy`.
- El apex `amgdeveloper.cl` y `www` se sirven desde este proyecto.

### Local

```powershell
npm run dev          # http://localhost:3000
```
