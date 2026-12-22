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

const legacyRedirects = new Map((await readFile(resolve(publicDir, '_redirects'), 'utf8'))
  .split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('#'))
  .map(line => { const [from, to, status] = line.split(/\s+/); return [from, {to, status: Number(status)}]; }));
const securityHeaders = {'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin'};
function withQuery(to, search) {
  if (!search) return to;
  const [path, hash] = to.split('#');
  return path + search + (hash ? '#' + hash : '');
}
async function missing(req,res) {
  const data = await readFile(resolve(publicDir,'404.html'));
  res.writeHead(404, {...securityHeaders, 'Content-Type':'text/html; charset=utf-8',
    'X-Robots-Tag':'noindex', 'Cache-Control':'no-store'});
  res.end(req.method === 'HEAD' ? undefined : data);
}


function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8', ...headers });
  res.end(body);
}

function redirect(res, location, status = 302) {
  res.writeHead(status, { ...securityHeaders, Location: location, 'Cache-Control': 'no-store' });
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
    responseHeaders['x-robots-tag'] = 'noindex';
    responseHeaders['cache-control'] = 'no-store';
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

    if (pathname === '/api' || pathname.startsWith('/api/')) return proxyAuth(req, res, url);
    if (pathname === '/health') return send(res, 200, req.method === 'HEAD' ? '' : 'ok', {'X-Robots-Tag':'noindex'});
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res,405,'Método no permitido',{'Allow':'GET, HEAD'});
    const legacy = legacyRedirects.get(pathname);
    if (legacy) return redirect(res, withQuery(legacy.to,url.search),legacy.status);
    // Keep local/Docker route normalization consistent with Pages.
    if (pathname === '/index.html') return redirect(res,'/'+url.search,301);
    if (pathname === '/404' || pathname === '/404.html') return missing(req,res);
    if (pathname !== '/' && pathname.endsWith('/')) {
      const clean = pathname.replace(/\/+$/,'');
      if (await findFile(clean)) return redirect(res,clean+url.search,301);
    }
    if (pathname.endsWith('.html')) {
      if (await findFile(pathname)) return redirect(res,pathname.slice(0,-5)+url.search,301);
    }
    if (pathname === '/') pathname = '/index.html';
    // Build configuration files are not public resources.
    if (pathname.split('/').some(part=>part.startsWith('_') || part.startsWith('.'))) return missing(req,res);
    const filePath = await findFile(pathname);
    if (!filePath) return missing(req,res);

    const data = await readFile(filePath);
    const isHtml = extname(filePath).toLowerCase() === '.html';
    res.writeHead(200, {
      ...securityHeaders,
      'Content-Type': types[extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': isHtml ? 'no-cache' : pathname === '/robots.txt' || pathname === '/sitemap.xml' ? 'public, max-age=300' : 'public, max-age=3600',
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    send(res, 500, 'Error interno');
  }
});

server.listen(port, () => console.log(`AMG landing en http://localhost:${port} (auth ${authPublicUrl})`));
