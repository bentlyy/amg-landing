import { createServer, request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const publicDir = resolve(__dirname, '..', 'public');
const port = Number(process.env.PORT || 3000);

const authPublicUrl = (process.env.AUTH_PUBLIC_URL || process.env.CORE_URL || 'http://localhost:3108').replace(/\/+$/, '');
const authInternalUrl = (process.env.AUTH_INTERNAL_URL || authPublicUrl).replace(/\/+$/, '');
const authTarget = new URL(authInternalUrl);
const authRequest = authTarget.protocol === 'https:' ? httpsRequest : httpRequest;

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
};

const authRoutes = new Set([
  '/login', '/registro', '/recuperar', '/reset', '/verificar-email', '/invitacion',
]);
const authAssets = new Set(['/assets/amg.css', '/assets/amg.js']);

const legacyRedirects = {
  '/prototipos': '/sistemas#programas',
  '/prototipos-publicos': '/sistemas#programas',
  '/prototipos.html': '/sistemas#programas',
  '/prototipos-publicos.html': '/sistemas#programas',
  '/productos': '/sistemas#programas',
  '/producto.html': '/sistemas#programas',
  '/pagina-seo.html': '/sistemas#programas',
  '/contacto': '/#contacto',
  '/contacto.html': '/#contacto',
  '/mi-cuenta': '/#mi-cuenta',
  '/cuenta.html': '/#mi-cuenta',
  '/mis-aplicaciones': '/#tus-aplicaciones',
  '/aplicaciones.html': '/#tus-aplicaciones',
  '/contratar': '/#apps-contratar',
  '/contratar.html': '/#apps-contratar',
  '/auth.html': '/login',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
  res.end(body);
}

function redirect(res, location, status = 302) {
  res.writeHead(status, { Location: location, 'Cache-Control': 'no-store' });
  res.end();
}

function safePath(pathname) {
  const relative = pathname.replace(/^[/\\]+/, '');
  const candidate = resolve(publicDir, relative);
  if (candidate !== publicDir && !candidate.startsWith(publicDir + sep)) return null;
  return candidate;
}

async function findFile(pathname) {
  const candidates = [];
  const base = safePath(pathname);
  if (!base) return null;
  candidates.push(base);
  if (!extname(pathname)) candidates.push(`${base}.html`);
  for (const candidate of candidates) {
    const info = await stat(candidate).catch(() => null);
    if (info?.isFile()) return candidate;
    if (info?.isDirectory()) {
      const index = resolve(candidate, 'index.html');
      const indexInfo = await stat(index).catch(() => null);
      if (indexInfo?.isFile()) return index;
    }
  }
  return null;
}

function proxyAuth(req, res, url) {
  const headers = { ...req.headers, host: authTarget.host };
  headers['x-forwarded-host'] = req.headers.host || '';
  headers['x-forwarded-proto'] = req.headers['x-forwarded-proto'] || (req.socket.encrypted ? 'https' : 'http');
  delete headers.connection;

  const proxyReq = authRequest({
    protocol: authTarget.protocol,
    hostname: authTarget.hostname,
    port: authTarget.port || undefined,
    method: req.method,
    path: `${url.pathname}${url.search}`,
    headers,
  }, (proxyRes) => {
    const responseHeaders = { ...proxyRes.headers };
    delete responseHeaders.connection;
    res.writeHead(proxyRes.statusCode || 502, responseHeaders);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', () => {
    if (!res.headersSent) send(res, 502, 'No se pudo conectar con el servicio de identidad');
    else res.destroy();
  });
  req.pipe(proxyReq);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return send(res, 400, 'Solicitud inválida');
    }

    const requestOrigin = `${req.headers['x-forwarded-proto'] || (req.socket.encrypted ? 'https' : 'http')}://${req.headers.host || 'localhost'}`;
    const sameAuthOrigin = authPublicUrl === requestOrigin;

    if (pathname === '/api' || pathname.startsWith('/api/')) return proxyAuth(req, res, url);
    if (authAssets.has(pathname)) return proxyAuth(req, res, url);
    if (pathname === '/health') return send(res, 200, 'ok');
    if (authRoutes.has(pathname)) {
      return sameAuthOrigin ? proxyAuth(req, res, url) : redirect(res, `${authPublicUrl}${pathname}${url.search}`);
    }
    if (legacyRedirects[pathname]) return redirect(res, legacyRedirects[pathname], 301);

    if (pathname === '/') pathname = '/index.html';
    const filePath = await findFile(pathname);
    if (!filePath) return send(res, 404, 'Not found');

    const data = await readFile(filePath);
    const isHtml = extname(filePath).toLowerCase() === '.html';
    res.writeHead(200, {
      'Content-Type': types[extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': isHtml ? 'no-cache' : 'public, max-age=3600',
    });
    res.end(data);
  } catch {
    send(res, 500, 'Error interno');
  }
});

server.listen(port, () => console.log(`AMG landing en http://localhost:${port} (auth ${authPublicUrl})`));
