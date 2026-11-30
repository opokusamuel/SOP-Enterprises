'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number.parseInt(process.env.PORT || '3000', 10);
const HOST = '0.0.0.0';
const PUBLIC_DIR = path.resolve(__dirname, 'public');

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
});

const SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy': [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self'",
    "connect-src 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    'upgrade-insecure-requests'
  ].join('; '),
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Permitted-Cross-Domain-Policies': 'none'
});

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQ = 120;
const ipHits = new Map();

setInterval(() => {
  const cutoff = Date.now() - RATE_WINDOW_MS;
  for (const [ip, timestamps] of ipHits.entries()) {
    const recent = timestamps.filter((t) => t > cutoff);
    if (recent.length === 0) ipHits.delete(ip);
    else ipHits.set(ip, recent);
  }
}, RATE_WINDOW_MS).unref();

function isRateLimited(req) {
  const fwd = req.headers['x-forwarded-for'];
  const ip = (typeof fwd === 'string' ? fwd.split(',')[0].trim() : req.socket.remoteAddress) || 'unknown';
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;
  const history = (ipHits.get(ip) || []).filter((t) => t > cutoff);
  history.push(now);
  ipHits.set(ip, history);
  return history.length > RATE_MAX_REQ;
}

function sendResponse(res, status, contentType, body, extraHeaders = {}) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': contentType,
    ...extraHeaders
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendResponse(res, 405, 'text/plain; charset=utf-8', 'Method Not Allowed', { Allow: 'GET, HEAD' });
    return;
  }

  if (isRateLimited(req)) {
    sendResponse(res, 429, 'text/plain; charset=utf-8', 'Too Many Requests', { 'Retry-After': '60' });
    return;
  }

  let pathname;
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    pathname = decodeURIComponent(url.pathname);
  } catch {
    sendResponse(res, 400, 'text/plain; charset=utf-8', 'Bad Request');
    return;
  }

  if (pathname === '/healthz') {
    sendResponse(res, 200, 'application/json; charset=utf-8', '{"status":"ok"}', { 'Cache-Control': 'no-store' });
    return;
  }

  if (pathname.includes('\0') || pathname.split('/').some((seg) => seg.startsWith('.'))) {
    sendResponse(res, 403, 'text/plain; charset=utf-8', 'Forbidden');
    return;
  }

  const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, relPath);

  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
    sendResponse(res, 403, 'text/plain; charset=utf-8', 'Forbidden');
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  const mime = MIME_TYPES[ext];
  if (!mime) {
    sendResponse(res, 404, 'text/plain; charset=utf-8', 'Not Found');
    return;
  }

  fs.stat(resolved, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      sendResponse(res, 404, 'text/plain; charset=utf-8', 'Not Found');
      return;
    }

    const cacheControl = ext === '.html' ? 'no-cache' : 'public, max-age=86400, immutable';
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': mime,
      'Content-Length': stats.size,
      'Cache-Control': cacheControl
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(resolved);
    stream.on('error', () => {
      if (!res.headersSent) sendResponse(res, 500, 'text/plain; charset=utf-8', 'Internal Server Error');
      else res.destroy();
    });
    stream.pipe(res);
  });
});

server.requestTimeout = 10_000;
server.headersTimeout = 5_000;
server.keepAliveTimeout = 5_000;

server.listen(PORT, HOST, () => {
  console.log(`SOP Enterprises hardened server listening on http://${HOST}:${PORT}`);
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
process.on('SIGINT', () => server.close(() => process.exit(0)));
