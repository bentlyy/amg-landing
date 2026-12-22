# AMG Landing — marketing y SEO

Landing pública independiente, sin autenticación local. Mantiene los archivos, diseño y proxy del proyecto original; mantiene 29 páginas comerciales y de recursos; los 5 casos anteriores se trasladan al portafolio mediante 301. No sustituye ninguna aplicación, el portafolio, Core ni Control Center.

## Local (Node 20+)

```bash
npm test                # auditoría de metadatos/enlaces y pruebas HTTP
npm run dev             # http://localhost:3000
npm run seo:sitemap     # regenerar al cambiar páginas
npm run build           # auditoría SEO (no compila frontend)
```

- HTML estático en public; Node sirve URLs limpias y 404; /api se proxea a Core.
- Cloudflare Pages proyecto amg-landing, carpeta public, Functions solo /api. Redirecciones en public/_redirects.
- Variables AUTH_PUBLIC_URL, AUTH_INTERNAL_URL y CORE_URL existentes. No se requieren credenciales para revisar la landing.
- Las rutas de identidad históricas redirigen como antes; la autenticación sigue en auth.amgdeveloper.cl y los once productos enlazados.
- El formulario prepara mailto; el visitante debe enviar desde su cliente de correo. No es un lead enviado.
- Antes de subir a main, revisar SEO-MIGRACION.md (actual) y SEO-PUBLICACION.md (histórico). El workflow ejecuta npm test antes de publicar. El deploy no se realizó en esta entrega.
