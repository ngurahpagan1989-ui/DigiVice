/**
 * ============================================================================
 * DIGI-PULSE D3 PRO ULTIMATE — OFFLINE-FIRST PWA SERVICE WORKER (AUTO-UPDATE)
 * ============================================================================
 * - Kode aplikasi (.html, .js, .css, .webmanifest): Network-First agar HP/PWA
 *   SELALU langsung menerima update terbaru saat online, dengan fallback cache
 *   saat offline.
 * - Aset statis berat (sprites/*.png, icons/*.png): Stale-While-Revalidate.
 */
const CACHE_NAME = 'digipulse-d3-pro-v13';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/offline_fallback.css?v=13',
  './js/digimon_catalog.js?v=13',
  './js/sprite_manifest.js?v=13',
  './js/sprite_assets.js?v=13',
  './js/sprite_engine.js?v=13',
  './js/hd_renderer.js?v=13',
  './js/audio_engine.js?v=13',
  './js/online_link.js?v=13',
  './js/game_engine.js?v=13',
  './js/dev_sprite_studio.js?v=13',
  './sprites/agumon/agumon_3.png',
  './sprites/agumon/agumon_shadow_1.png',
  './sprites/agu/agu_3.png',
  './sprites/agu/agu_shadow_1.png',
  './sprites/agumon_adventure/agumon_adventure_5.png',
  './sprites/agumon_adventure/agumon_adventure_shadow_1.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Jangan cache traffic signaling WebRTC / PeerJS
  if (url.hostname.includes('peerjs') || url.protocol === 'ws:' || url.protocol === 'wss:') {
    return;
  }

  // 1. Navigasi halaman HTML: Network-First dengan bypass HTTP disk-cache
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  // 2. File kode lokal (JS, CSS, HTML, manifest): Network-First agar versi mobile selalu terbaru!
  const isSameOrigin = url.origin === self.location.origin;
  const isCodeAsset = isSameOrigin && /\.(js|css|html|webmanifest)$/i.test(url.pathname);
  if (isCodeAsset) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((netRes) => {
          if (netRes && netRes.status === 200) {
            const clone = netRes.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return netRes;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // 3. Sprite PNG on-demand (10.000+ file): gunakan network/HTTP cache standar
  // agar tidak memenuhi kuota Cache Storage HP (khususnya Safari iOS), dengan fallback cache offline
  if (isSameOrigin && /\/sprites\//i.test(url.pathname)) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }

  // 4. Aset ikon & CDN: Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((netRes) => {
          if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {
            const clone = netRes.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return netRes;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
