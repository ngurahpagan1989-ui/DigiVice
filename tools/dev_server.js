/**
 * ============================================================================
 * DIGI-PULSE D3 PRO — LOCAL DEV STUDIO SERVER (SIMPAN MANIFEST LANGSUNG KE DISK)
 * ============================================================================
 * Jalankan lewat `dev_studio.bat` atau `node tools/dev_server.js`.
 * Hanya mendengarkan di localhost (127.0.0.1) agar aman, serta menyediakan API
 * lokal untuk Dev Sprite Studio:
 *   - GET  /api/dev/status         : Cek dukungan simpan langsung ke workspace
 *   - POST /api/dev/rescan         : Pindai ulang folder `sprites/` otomatis
 *   - POST /api/dev/save-manifest  : Simpan hasil mapping ke `js/sprite_manifest.js`
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const scanner = require('./scan_sprites.js');

const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 8765);
const HOST = '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 12 * 1024 * 1024) {
        reject(new Error('Payload terlalu besar'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  const pathname = decodeURIComponent(parsedUrl.pathname);

  // --- LOCAL DEV STUDIO API ---
  if (pathname === '/api/dev/status' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      canWriteDisk: true,
      mode: 'LOCAL_DEV_SERVER',
      port: PORT
    });
  }

  if (pathname === '/api/dev/rescan' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const { manifest, addedPacks } = scanner.buildSpriteManifest();
      scanner.writeManifestFile(manifest);
      const bumped = (body.bumpCache || addedPacks.length > 0) ? scanner.bumpMobileCacheVersion() : null;
      return sendJson(res, 200, {
        ok: true,
        manifest,
        addedPacks,
        bumped,
        savedAt: new Date().toISOString()
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: String(err && err.message || err) });
    }
  }

  if (pathname === '/api/dev/save-manifest' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      if (!body || !body.manifest || !body.manifest.packs) {
        return sendJson(res, 400, { ok: false, error: 'Format manifest tidak valid.' });
      }
      const cleanManifest = {
        ...body.manifest,
        version: Number(body.manifest.version || 1) + 1,
        updatedAt: new Date().toISOString()
      };
      scanner.writeManifestFile(cleanManifest);
      const bumped = body.bumpCache ? scanner.bumpMobileCacheVersion() : null;
      return sendJson(res, 200, {
        ok: true,
        manifest: cleanManifest,
        bumped,
        savedAt: cleanManifest.updatedAt
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: String(err && err.message || err) });
    }
  }

  // --- STATIC FILE SERVER (NO-CACHE UNTUK DEV CEPAT) ---
  const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const fullPath = path.resolve(ROOT_DIR, relPath);
  if (!fullPath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  fs.createReadStream(fullPath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log('================================================================');
  console.log('  DIGI-PULSE D3 PRO — DEV SPRITE STUDIO SERVER AKTIF!');
  console.log(`  Buka di browser : http://${HOST}:${PORT}/?dev=1`);
  console.log('  PIN Admin awal  : 2026 (bisa diganti di dalam Dev Panel)');
  console.log('  Tekan Ctrl+C di jendela ini untuk menghentikan server.');
  console.log('================================================================');
});
