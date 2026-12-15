/**
 * ============================================================================
 * DIGI-PULSE D3 PRO — ZERO-DATABASE ONLINE LINK, LIVE P2P ROOM & PWA MANAGER
 * ============================================================================
 * Fitur online 100% tanpa database / backend pribadi:
 *  1. Shareable Online Duel / DNA Jogress / Gift Link & Code (WhatsApp/Telegram)
 *  2. Live Real-Time P2P Room (WebRTC via PeerJS) — Live PvP, Emote, Jogress & Trade
 *  3. Daily Global Raid Boss & Online Arena (seed UTC harian seragam sedunia)
 *  4. Backup/Restore Save Code & File JSON + Mirror IndexedDB untuk ketahanan di HP
 *  5. Smart PWA Install Handler (Android Chrome beforeinstallprompt + panduan iOS Safari)
 */
(function (root) {
  'use strict';

  const CAT = root.DIGI_CATALOG;

  // ==========================================================================
  // 1. BASE64URL COMPACT PACKET CODEC WITH CHECKSUM (ZERO SERVER REQUIRED)
  // ==========================================================================
  function calcChecksum(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    }
    return (h % 65536).toString(36).toUpperCase().padStart(3, '0');
  }

  function toBase64Url(jsonStr) {
    const bytes = new TextEncoder().encode(jsonStr);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(b64) {
    const pad = b64.replace(/-/g, '+').replace(/_/g, '/');
    const padded = pad + '='.repeat((4 - (pad.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function encodeLinkPacket(type, payload) {
    const body = JSON.stringify({ t: type, v: 1, ...payload });
    const chk = calcChecksum(body);
    const token = toBase64Url(body) + '.' + chk;
    return token;
  }

  function decodeLinkPacket(rawInput) {
    try {
      let str = String(rawInput || '').trim();
      if (!str) return null;

      // Support full URL paste (?duel=..., ?jogress=..., ?gift=...)
      if (str.includes('?') && (str.includes('duel=') || str.includes('jogress=') || str.includes('gift='))) {
        const u = new URL(str);
        str = u.searchParams.get('duel') || u.searchParams.get('jogress') || u.searchParams.get('gift') || str;
      }

      // Strip friendly prefix (D3DUEL-, D3DNA-, D3GIFT-)
      str = str.replace(/^D3(DUEL|DNA|GIFT)-/i, '').trim();
      const parts = str.split('.');
      if (parts.length !== 2) return null;
      const [b64, chk] = parts;
      const jsonStr = fromBase64Url(b64);
      if (calcChecksum(jsonStr) !== chk.toUpperCase()) return null;
      const obj = JSON.parse(jsonStr);
      if (!obj || !obj.t || !obj.sp || !CAT.DB[obj.sp]) return null;
      return obj;
    } catch (_) {
      return null;
    }
  }

  function buildShareUrl(paramName, token) {
    try {
      const base = (root.location && root.location.protocol.startsWith('http'))
        ? (root.location.origin + root.location.pathname)
        : '';
      return base ? `${base}?${paramName}=${encodeURIComponent(token)}` : token;
    } catch (_) {
      return token;
    }
  }

  async function shareOrCopy(title, text, urlOrCode) {
    const fullShare = urlOrCode && urlOrCode.startsWith('http') ? urlOrCode : '';
    try {
      if (root.navigator && typeof root.navigator.share === 'function' && fullShare) {
        await root.navigator.share({ title, text, url: fullShare });
        return 'SHARED';
      }
    } catch (_) {
      // Fall back to clipboard if user cancels or share unsupported
    }
    try {
      if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
        await root.navigator.clipboard.writeText(fullShare || urlOrCode);
        return 'COPIED';
      }
    } catch (_) {}
    return 'MANUAL';
  }

  // ==========================================================================
  // 2. DAILY GLOBAL ONLINE RAID & ARENA (DETERMINISTIC UTC SEED — NO DB!)
  // ==========================================================================
  function getTodayUTCKey() {
    const d = new Date();
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getDailyGlobalChallenge() {
    const dateKey = getTodayUTCKey();
    const h = CAT.hashStr('GLOBAL_RAID_' + dateKey);

    // Pick a rotating Legendary/Mythic/Ultra Boss for the entire world today!
    const raidPool = CAT.LIST.filter(d => d.stage >= 5 && (d.rarity === 'LEGENDARY' || d.rarity === 'MYTHIC'));
    const boss = raidPool[h % raidPool.length] || CAT.DB.ARMAGEDDEMON || CAT.DB.WARGREYMON || CAT.LIST[0];

    // 3 Deterministic Global Arena Tamer Opponents for today!
    const tamerNames = [
      'TAI_ID', 'SORA_JP', 'KAI_SG', 'RYU_MY', 'HIKARI_TH', 'KEN_PH',
      'DAVIS_VN', 'TAKUYA_KR', 'MARCUS_TW', 'MIREI_GLOBAL', 'YUMA_PRO', 'RINA_X'
    ];
    const arenaPool = CAT.LIST.filter(d => d.stage >= 3 && d.stage <= 5);
    const challengers = [0, 1, 2].map((idx) => {
      const chHash = CAT.hashStr(`ARENA_${dateKey}_${idx}`);
      const sp = arenaPool[chHash % arenaPool.length] || CAT.DB.GREYMON;
      return {
        tier: idx + 1,
        tamer: tamerNames[(chHash >> 3) % tamerNames.length],
        species: sp,
        rating: 1050 + idx * 240 + (chHash % 140),
        hpMult: 1.0 + idx * 0.25,
        atkMult: 0.58 + idx * 0.10,
        bitsReward: 180 + idx * 110,
        bpReward: 20 + idx * 15
      };
    });

    return {
      dateKey,
      boss,
      raidBits: 600,
      raidBp: 45,
      challengers
    };
  }

  function getOnlineRankTitle(bp) {
    if (bp >= 2500) return { label: '👑 OMEGA GRANDMASTER', color: '#fb7185' };
    if (bp >= 1800) return { label: '🌌 ROYAL KNIGHT',      color: '#facc15' };
    if (bp >= 1400) return { label: '⚡ PLATINUM TAMER',    color: '#38bdf8' };
    if (bp >= 1150) return { label: '🔥 GOLD TAMER',        color: '#fb923c' };
    return { label: '🛡️ BRONZE TAMER', color: '#94a3b8' };
  }

  // ==========================================================================
  // 3. LIVE SERVERLESS P2P ROOM MANAGER (WEBRTC VIA PEERJS — ZERO DATABASE!)
  // ==========================================================================
  const ROOM_PREFIX = 'digipulse-d3-room-v1-';

  class LiveP2PRoom {
    constructor() {
      this.peer = null;
      this.conn = null;
      this.role = null;      // 'HOST' | 'GUEST'
      this.roomCode = '';
      this.status = 'IDLE';  // IDLE, CONNECTING, WAITING, CONNECTED, ERROR
      this.statusMsg = 'Belum terhubung ke Room.';
      this.remoteProfile = null;
      this.chatLog = [];
      this.listeners = new Set();
    }

    onChange(fn) { this.listeners.add(fn); }
    emit(eventType, data) {
      this.listeners.forEach(fn => {
        try { fn(eventType, data, this); } catch (_) {}
      });
    }

    setStatus(status, msg) {
      this.status = status;
      this.statusMsg = msg;
      this.emit('STATUS', { status, msg });
    }

    disconnect() {
      try { if (this.conn) this.conn.close(); } catch (_) {}
      try { if (this.peer) this.peer.destroy(); } catch (_) {}
      this.conn = null;
      this.peer = null;
      this.role = null;
      this.roomCode = '';
      this.remoteProfile = null;
      this.setStatus('IDLE', 'Koneksi Room ditutup.');
    }

    ensurePeerLib() {
      if (typeof root.Peer === 'function') return true;
      this.setStatus('ERROR', 'Mode Live Room membutuhkan koneksi internet (PeerJS tidak termuat). Gunakan Link/Kode Duel yang bisa dipakai kapan saja!');
      return false;
    }

    createRoom(localProfile) {
      this.disconnect();
      if (!this.ensurePeerLib()) return;
      const code = String(1000 + Math.floor(Math.random() * 9000));
      this.roomCode = code;
      this.role = 'HOST';
      this.chatLog = [];
      this.setStatus('CONNECTING', `Membuat Room #${code}...`);

      try {
        this.peer = new root.Peer(ROOM_PREFIX + code, {
          debug: 0,
          config: {
            iceServers: [
              { urls: 'stun:stun.l.google.com:19302' },
              { urls: 'stun:stun1.l.google.com:19302' }
            ]
          }
        });

        this.peer.on('open', () => {
          this.setStatus('WAITING', `Room #${code} siap! Kirim kode/link ke temanmu.`);
        });

        this.peer.on('connection', (connection) => {
          if (this.conn && this.conn.open) {
            try { connection.close(); } catch (_) {}
            return;
          }
          this.attachConnection(connection, localProfile);
        });

        this.peer.on('error', (err) => {
          this.setStatus('ERROR', 'Gagal membuat Room: ' + (err && err.type ? err.type : 'Jaringan sibuk. Coba lagi!'));
        });
      } catch (e) {
        this.setStatus('ERROR', 'WebRTC tidak didukung di browser ini.');
      }
    }

    joinRoom(codeRaw, localProfile) {
      this.disconnect();
      if (!this.ensurePeerLib()) return;
      const code = String(codeRaw || '').replace(/[^0-9A-Z]/gi, '').trim().toUpperCase();
      if (!code) {
        this.setStatus('ERROR', 'Masukkan 4 digit kode Room temanmu!');
        return;
      }
      this.roomCode = code;
      this.role = 'GUEST';
      this.chatLog = [];
      this.setStatus('CONNECTING', `Menghubungkan ke Room #${code}...`);

      try {
        this.peer = new root.Peer(undefined, {
          debug: 0,
          config: {
            iceServers: [
              { urls: 'stun:stun.l.google.com:19302' },
              { urls: 'stun:stun1.l.google.com:19302' }
            ]
          }
        });

        this.peer.on('open', () => {
          const connection = this.peer.connect(ROOM_PREFIX + code, { reliable: true });
          this.attachConnection(connection, localProfile);
        });

        this.peer.on('error', (err) => {
          this.setStatus('ERROR', 'Room #' + code + ' tidak ditemukan / offline (' + (err?.type || 'error') + ').');
        });
      } catch (_) {
        this.setStatus('ERROR', 'WebRTC tidak tersedia.');
      }
    }

    attachConnection(connection, localProfile) {
      this.conn = connection;
      connection.on('open', () => {
        this.setStatus('CONNECTED', `Terhubung LIVE di Room #${this.roomCode}!`);
        this.send('HELLO', localProfile);
      });

      connection.on('data', (msg) => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'HELLO' || msg.type === 'PROFILE_UPDATE') {
          this.remoteProfile = msg.data;
          this.emit('REMOTE_PROFILE', msg.data);
        } else if (msg.type === 'EMOTE') {
          this.chatLog.push({ from: this.remoteProfile?.tamer || 'Teman', text: msg.data.text });
          if (this.chatLog.length > 10) this.chatLog.shift();
          this.emit('EMOTE', msg.data);
        } else {
          this.emit(msg.type, msg.data);
        }
      });

      connection.on('close', () => {
        this.remoteProfile = null;
        this.setStatus('IDLE', 'Teman keluar dari Room.');
      });

      connection.on('error', () => {
        this.setStatus('ERROR', 'Koneksi P2P terputus.');
      });
    }

    send(type, data) {
      if (this.conn && this.conn.open) {
        try { this.conn.send({ type, data }); return true; } catch (_) {}
      }
      return false;
    }
  }

  // ==========================================================================
  // 4. INDEXEDDB RESILIENT SAVE MIRROR (ANTI-RESET DI SAFARI / HP TANPA DB!)
  // ==========================================================================
  const IDB_NAME = 'digipulse_d3_local_mirror';
  const IDB_STORE = 'saves';

  function mirrorSaveToIDB(key, jsonStr) {
    try {
      if (!root.indexedDB) return;
      const req = root.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(jsonStr, key);
        } catch (_) {}
      };
    } catch (_) {}
  }

  function restoreSaveFromIDB(key, callback) {
    try {
      if (!root.indexedDB) return callback(null);
      const req = root.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction(IDB_STORE, 'readonly');
          const getReq = tx.objectStore(IDB_STORE).get(key);
          getReq.onsuccess = () => callback(getReq.result || null);
          getReq.onerror = () => callback(null);
        } catch (_) { callback(null); }
      };
      req.onerror = () => callback(null);
    } catch (_) {
      callback(null);
    }
  }

  // ==========================================================================
  // 5. PWA INSTALL & SERVICE WORKER LIFECYCLE MANAGER
  // ==========================================================================
  const pwaState = {
    deferredPrompt: null,
    isStandalone: false,
    isIOS: false,
    swReady: false,
    isOnline: (typeof navigator !== 'undefined' && 'onLine' in navigator) ? navigator.onLine : true
  };

  function detectPWAEnvironment() {
    try {
      const ua = (root.navigator && root.navigator.userAgent) || '';
      pwaState.isIOS = /iPad|iPhone|iPod/i.test(ua) && !root.MSStream;
      pwaState.isStandalone = Boolean(
        (root.matchMedia && root.matchMedia('(display-mode: standalone)').matches) ||
        (root.navigator && root.navigator.standalone === true)
      );
    } catch (_) {}
  }

  function initPWA(onUpdateUI) {
    detectPWAEnvironment();

    if (typeof root.addEventListener === 'function') {
      root.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        pwaState.deferredPrompt = e;
        if (onUpdateUI) onUpdateUI(pwaState);
      });

      root.addEventListener('appinstalled', () => {
        pwaState.deferredPrompt = null;
        pwaState.isStandalone = true;
        if (onUpdateUI) onUpdateUI(pwaState);
      });

      root.addEventListener('online', () => {
        pwaState.isOnline = true;
        if (onUpdateUI) onUpdateUI(pwaState);
      });

      root.addEventListener('offline', () => {
        pwaState.isOnline = false;
        if (onUpdateUI) onUpdateUI(pwaState);
      });
    }

    // Register Offline Service Worker only on http(s) / localhost (not file://)
    try {
      if (
        root.navigator &&
        'serviceWorker' in root.navigator &&
        root.location &&
        (root.location.protocol === 'https:' || root.location.hostname === 'localhost' || root.location.hostname === '127.0.0.1')
      ) {
        let swReloading = false;
        const hadController = Boolean(root.navigator.serviceWorker.controller);

        root.navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (hadController && !swReloading) {
            swReloading = true;
            root.location.reload();
          }
        });

        root.navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
          .then((reg) => {
            pwaState.swReady = true;
            if (onUpdateUI) onUpdateUI(pwaState);
            try { reg.update(); } catch (_) {}

            if (reg.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
            reg.addEventListener('updatefound', () => {
              const nw = reg.installing;
              if (!nw) return;
              nw.addEventListener('statechange', () => {
                if (nw.state === 'installed' && root.navigator.serviceWorker.controller) {
                  nw.postMessage({ type: 'SKIP_WAITING' });
                }
              });
            });

            // Cek update otomatis tiap kali pengguna kembali membuka aplikasi di HP
            if (typeof document !== 'undefined') {
              document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') {
                  try { reg.update(); } catch (_) {}
                }
              });
            }
          })
          .catch(() => {});
      }
    } catch (_) {}
  }

  async function forceAppRefresh() {
    try {
      if (typeof caches !== 'undefined') {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if (root.navigator && 'serviceWorker' in root.navigator) {
        const regs = await root.navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch (_) {}
    if (root.location) {
      const base = root.location.origin + root.location.pathname;
      root.location.replace(base + '?refresh=' + Date.now());
    }
  }

  async function triggerPWAInstall() {
    if (pwaState.deferredPrompt) {
      pwaState.deferredPrompt.prompt();
      const choice = await pwaState.deferredPrompt.userChoice;
      pwaState.deferredPrompt = null;
      return choice && choice.outcome === 'accepted' ? 'ACCEPTED' : 'DISMISSED';
    }
    if (pwaState.isStandalone) return 'ALREADY_INSTALLED';
    if (pwaState.isIOS) return 'IOS_GUIDE';
    return 'MANUAL_GUIDE';
  }

  const exported = {
    encodeLinkPacket,
    decodeLinkPacket,
    buildShareUrl,
    shareOrCopy,
    getTodayUTCKey,
    getDailyGlobalChallenge,
    getOnlineRankTitle,
    room: new LiveP2PRoom(),
    mirrorSaveToIDB,
    restoreSaveFromIDB,
    pwaState,
    initPWA,
    triggerPWAInstall,
    forceAppRefresh
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.DIGI_ONLINE = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
