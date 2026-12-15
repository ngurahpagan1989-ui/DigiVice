/**
 * ============================================================================
 * DIGI-PULSE D3 PRO ULTIMATE — OFFLINE-FIRST PWA SERVICE WORKER (ZERO DATABASE)
 * ============================================================================
 */
const CACHE_NAME = 'digipulse-d3-pro-v5';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/offline_fallback.css',
  './js/digimon_catalog.js',
  './js/sprite_assets.js',
  './js/sprite_engine.js',
  './js/hd_renderer.js',
  './js/audio_engine.js',
  './js/online_link.js',
  './js/game_engine.js',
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

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Do not cache PeerJS / WebRTC signaling traffic
  if (url.hostname.includes('peerjs') || url.protocol === 'ws:' || url.protocol === 'wss:') {
    return;
  }

  // Navigation requests: network-first with cached index.html fallback (preserves ?duel=... query params!)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Same-origin core assets & CDN assets (Tailwind/Fonts/PeerJS): Stale-While-Revalidate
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
