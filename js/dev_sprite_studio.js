/**
 * ============================================================================
 * DIGI-PULSE D3 PRO ULTIMATE — ADMIN GATE & DEV SPRITE STUDIO
 * ============================================================================
 * Fitur khusus Admin / Dev (tersembunyi dari pemain biasa):
 *  1. Kunci Akses Admin berbasis PIN Hash (buka lewat ketuk logo bezel 5x,
 *     shortcut Ctrl+Shift+D, atau URL ?dev=1 / ?admin=1). PIN awal: 2026.
 *  2. Dev Sprite Studio — 3 Tab:
 *     - POSE           : Grid visual frame PNG, klik-untuk-petakan pose,
 *                        live preview 192x192 piksel tajam (450ms idle),
 *                        1-klik uji langsung di layar utama Digivice.
 *     - SPESIES & WARNA: Pemetaan cepat 2.048 Digimon ke sprite pack +
 *                        Auto-Recolor / Varian Warna (10 preset tajam).
 *     - SIMPAN & SYNC  : Rescan folder sprites/ langsung & Simpan ke disk
 *                        via dev_server.js (dev_studio.bat), Export/Copy
 *                        sprite_manifest.js, serta Uji Upload PNG lokal.
 */
(function () {
  'use strict';

  const CAT = window.DIGI_CATALOG;
  const ASSETS = window.DIGI_SPRITE_ASSETS;
  const SFX = window.DIGI_AUDIO;
  const ENG = window.DIGI_ENGINE_API;

  if (!CAT || !ASSETS) return;

  // ==========================================================================
  // 1. KUNCI AKSES ADMIN / DEV (PIN HASH, KETUK BEZEL 5x, CTRL+SHIFT+D, ?dev=1)
  // ==========================================================================
  const ADMIN_SESSION_KEY = 'digipulse_admin_unlocked_v1';
  const ADMIN_PIN_HASH_KEY = 'digipulse_admin_pin_hash_v1';

  function hashPin(pinStr) {
    const str = 'DIGI_ADMIN_SALT_D3::' + String(pinStr || '').trim();
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16);
  }

  // Hash dari PIN default '2026' (tidak ditulis teks polos sebagai pembanding langsung)
  const DEFAULT_PIN_HASH = hashPin('2026');

  function getStoredPinHash() {
    try {
      return localStorage.getItem(ADMIN_PIN_HASH_KEY) || DEFAULT_PIN_HASH;
    } catch (_) {
      return DEFAULT_PIN_HASH;
    }
  }

  function isAdminUnlocked() {
    try {
      return localStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function syncAdminVisibility() {
    const unlocked = isAdminUnlocked();
    const devBtn = document.getElementById('openDevBtn');
    const studioBtn = document.getElementById('openStudioBtn');
    if (devBtn) devBtn.classList.toggle('hidden', !unlocked);
    if (studioBtn) studioBtn.classList.toggle('hidden', !unlocked);
  }

  function unlockAdminSession(openStudioAfter = false) {
    try { localStorage.setItem(ADMIN_SESSION_KEY, '1'); } catch (_) {}
    syncAdminVisibility();
    if (SFX) SFX.playHappy();
    if (ENG) ENG.setSpeech('🔐 Mode Admin/Dev aktif! Tombol ⚡ Dev & 🎨 Studio terbuka.');
    if (openStudioAfter) openSpriteStudio();
  }

  function lockAdminSession() {
    try { localStorage.removeItem(ADMIN_SESSION_KEY); } catch (_) {}
    syncAdminVisibility();
    closeSpriteStudio();
    const devModal = document.getElementById('devModal');
    if (devModal) devModal.classList.add('hidden');
    if (SFX) SFX.beepCancel();
    if (ENG) ENG.setSpeech('🔒 Mode Admin dikunci kembali.');
  }

  let pendingOpenStudioOnUnlock = false;

  function openAdminPinModal(openStudioAfter = false) {
    pendingOpenStudioOnUnlock = openStudioAfter;
    if (isAdminUnlocked()) {
      if (openStudioAfter) openSpriteStudio();
      return;
    }
    const modal = document.getElementById('adminPinModal');
    const input = document.getElementById('adminPinInput');
    const errEl = document.getElementById('adminPinError');
    if (!modal || !input) return;
    input.value = '';
    if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }
    modal.classList.remove('hidden');
    setTimeout(() => input.focus(), 60);
  }

  function closeAdminPinModal() {
    const modal = document.getElementById('adminPinModal');
    if (modal) modal.classList.add('hidden');
  }

  function verifyPinAttempt() {
    const input = document.getElementById('adminPinInput');
    const errEl = document.getElementById('adminPinError');
    const val = (input && input.value || '').trim();
    if (!val) return;
    if (hashPin(val) === getStoredPinHash()) {
      closeAdminPinModal();
      unlockAdminSession(pendingOpenStudioOnUnlock);
    } else {
      if (SFX) SFX.beepCancel();
      if (errEl) {
        errEl.textContent = '❌ PIN Admin salah! (Default awal: 2026)';
        errEl.classList.remove('hidden');
      }
      if (input) { input.select(); input.focus(); }
    }
  }

  // Binding Modal PIN Admin
  const pinSubmit = document.getElementById('submitAdminPinBtn');
  const pinCancel = document.getElementById('cancelAdminPinBtn');
  const pinClose = document.getElementById('closeAdminPinModal');
  const pinInput = document.getElementById('adminPinInput');
  if (pinSubmit) pinSubmit.addEventListener('click', verifyPinAttempt);
  if (pinCancel) pinCancel.addEventListener('click', closeAdminPinModal);
  if (pinClose) pinClose.addEventListener('click', closeAdminPinModal);
  if (pinInput) {
    pinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') verifyPinAttempt();
      if (e.key === 'Escape') closeAdminPinModal();
    });
  }

  // Trigger Rahasia #1: Ketuk teks bezel `DIGI-PULSE D3 PRO` 5x cepat (jalan di HP & PC!)
  const brandTrigger = document.getElementById('bezelBrandTrigger');
  let brandTapCount = 0;
  let brandTapTimer = null;
  if (brandTrigger) {
    brandTrigger.addEventListener('click', () => {
      brandTapCount++;
      clearTimeout(brandTapTimer);
      brandTapTimer = setTimeout(() => { brandTapCount = 0; }, 2200);
      if (brandTapCount >= 5) {
        brandTapCount = 0;
        if (SFX) SFX.beepSelect();
        if (isAdminUnlocked()) openSpriteStudio();
        else openAdminPinModal(true);
      }
    });
  }

  // Trigger Rahasia #2: Shortcut Keyboard PC `Ctrl + Shift + D`
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
      e.preventDefault();
      if (isAdminUnlocked()) openSpriteStudio();
      else openAdminPinModal(true);
    }
  });

  // Trigger Rahasia #3: Tombol di Dev Panel & Header Admin
  const openStudioBtn = document.getElementById('openStudioBtn');
  if (openStudioBtn) {
    openStudioBtn.addEventListener('click', () => {
      if (!isAdminUnlocked()) return openAdminPinModal(true);
      if (SFX) SFX.beepConfirm();
      openSpriteStudio();
    });
  }
  const devOpenStudio = document.getElementById('devOpenStudio');
  if (devOpenStudio) {
    devOpenStudio.addEventListener('click', () => {
      const dm = document.getElementById('devModal');
      if (dm) dm.classList.add('hidden');
      if (SFX) SFX.beepConfirm();
      openSpriteStudio();
    });
  }
  const devLockAdmin = document.getElementById('devLockAdmin');
  if (devLockAdmin) devLockAdmin.addEventListener('click', lockAdminSession);

  const devChangePin = document.getElementById('devChangePin');
  if (devChangePin) {
    devChangePin.addEventListener('click', () => {
      const newPin = window.prompt('Masukkan PIN Admin baru (minimal 4 karakter):');
      if (!newPin || newPin.trim().length < 4) return;
      try {
        localStorage.setItem(ADMIN_PIN_HASH_KEY, hashPin(newPin.trim()));
        if (SFX) SFX.playHappy();
        if (ENG) ENG.setSpeech('🔑 PIN Admin baru berhasil disimpan di perangkat ini!');
      } catch (_) {}
    });
  }

  // ==========================================================================
  // 2. DEV SPRITE STUDIO STATE & LOCAL SERVER DETECTION
  // ==========================================================================
  const POSE_DEFS = [
    { key: 'idle',   label: 'Idle (450ms)',   icon: '🧍' },
    { key: 'walk',   label: 'Jalan',          icon: '🚶' },
    { key: 'eat',    label: 'Makan',          icon: '🍖' },
    { key: 'train',  label: 'Latihan',        icon: '🥊' },
    { key: 'attack', label: 'Serang',         icon: '🔥' },
    { key: 'happy',  label: 'Senang',         icon: '🎉' },
    { key: 'evolve', label: 'Evolusi',        icon: '✨' },
    { key: 'sleep',  label: 'Tidur',          icon: '😴' },
    { key: 'hurt',   label: 'Kena Hit',       icon: '💥' }
  ];

  const studioState = {
    tab: 'POSE',            // POSE | SPECIES | SYNC
    selectedPackId: 'agumon',
    selectedPose: 'idle',
    previewPlaying: true,
    previewFlipX: false,
    previewShadow: true,
    previewRecolor: 'NONE',
    speciesFilterMode: 'CANON', // CANON | UNMAPPED | MAPPED | ALL
    speciesSearch: '',
    speciesPage: 1,
    perPage: 18,
    canWriteDisk: false,
    dirty: false,
    feedback: '',
    bumpCacheOnSave: true
  };

  let studioRafId = null;
  let studioFrameIndex = null;
  let studioIndexLoading = false;

  async function loadStudioFrameIndex() {
    if (studioFrameIndex || studioIndexLoading) return studioFrameIndex;
    studioIndexLoading = true;
    try {
      const res = await fetch('./js/sprite_studio_index.json?t=' + Date.now(), { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.framesByPack) {
          studioFrameIndex = data.framesByPack;
        }
      }
    } catch (_) {}
    studioIndexLoading = false;
    return studioFrameIndex;
  }

  function stopStudioPreviewLoop() {
    if (studioRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(studioRafId);
    }
    studioRafId = null;
  }

  async function detectLocalDevServer() {
    studioState.canWriteDisk = false;
    try {
      if (location && location.protocol.startsWith('http')) {
        const res = await fetch('/api/dev/status', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.canWriteDisk) studioState.canWriteDisk = true;
        }
      }
    } catch (_) {}

    const badge = document.getElementById('studioServerBadge');
    if (badge) {
      if (studioState.canWriteDisk) {
        badge.textContent = '🟢 Terhubung Local Dev Server (Simpan Langsung ke Disk!)';
        badge.className = 'text-[9px] font-bold text-emerald-300';
      } else {
        badge.textContent = '🟡 Mode Browser (Gunakan dev_studio.bat untuk Simpan Langsung / Export File)';
        badge.className = 'text-[9px] font-bold text-amber-300';
      }
    }
  }

  function ensureValidSelectedPack() {
    const keys = Object.keys(ASSETS.SPRITE_PACKS);
    if (!ASSETS.SPRITE_PACKS[studioState.selectedPackId]) {
      studioState.selectedPackId = keys[0] || 'agumon';
    }
  }

  function getPackAllFrames(pack) {
    if (!pack) return [];
    if (Array.isArray(pack.allFrames) && pack.allFrames.length > 0) return pack.allFrames;
    if (studioFrameIndex && Array.isArray(studioFrameIndex[pack.id]) && studioFrameIndex[pack.id].length > 0) {
      return studioFrameIndex[pack.id];
    }
    // Jika index studio belum termuat, kumpulkan unik dari seluruh pose & defaultFrame
    const seen = new Set();
    const list = [];
    const pushPath = (src) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      const name = src.split('/').pop() || src;
      list.push({ name, src, w: 0, h: 0 });
    };
    pushPath(pack.defaultFrame);
    if (pack.poses) {
      Object.values(pack.poses).forEach((arr) => {
        if (Array.isArray(arr)) arr.forEach(pushPath);
      });
    }
    return list;
  }

  function openSpriteStudio() {
    if (!isAdminUnlocked()) return openAdminPinModal(true);
    ensureValidSelectedPack();
    const modal = document.getElementById('spriteStudioModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    Promise.all([detectLocalDevServer(), loadStudioFrameIndex()]).then(() => renderStudioContent());
    renderStudioContent();
  }

  function closeSpriteStudio() {
    stopStudioPreviewLoop();
    const modal = document.getElementById('spriteStudioModal');
    if (modal) modal.classList.add('hidden');
  }

  const closeStudioBtn = document.getElementById('closeSpriteStudioModal');
  if (closeStudioBtn) closeStudioBtn.addEventListener('click', closeSpriteStudio);

  document.querySelectorAll('.studio-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      if (SFX) SFX.beepSelect();
      studioState.tab = tab.dataset.stab || 'POSE';
      studioState.feedback = '';
      renderStudioContent();
    });
  });

  // ==========================================================================
  // 3. RENDER 3 TAB DEV SPRITE STUDIO
  // ==========================================================================
  function renderStudioContent() {
    stopStudioPreviewLoop();
    const container = document.getElementById('spriteStudioContent');
    if (!container) return;

    document.querySelectorAll('.studio-tab').forEach((t) => {
      const act = t.dataset.stab === studioState.tab;
      t.classList.toggle('bg-fuchsia-600', act);
      t.classList.toggle('text-white', act);
      t.classList.toggle('bg-slate-800', !act);
      t.classList.toggle('text-slate-300', !act);
    });

    ensureValidSelectedPack();

    if (studioState.tab === 'POSE') renderPoseMapperTab(container);
    else if (studioState.tab === 'SPECIES') renderSpeciesTab(container);
    else renderSyncTab(container);
  }

  // -------------------- TAB 1: VISUAL POSE MAPPER --------------------
  function renderPoseMapperTab(container) {
    const packIds = Object.keys(ASSETS.SPRITE_PACKS);
    const pack = ASSETS.SPRITE_PACKS[studioState.selectedPackId];
    const allFrames = getPackAllFrames(pack);
    const poseKey = studioState.selectedPose;
    const activeFrames = (pack && pack.poses && Array.isArray(pack.poses[poseKey])) ? pack.poses[poseKey] : [];
    const intervalMs = ASSETS.ANIM_INTERVALS[poseKey] || 450;

    // Cari contoh spesies yang memakai pack ini untuk tombol Uji 1-Klik
    const linkedSpeciesId = Object.keys(ASSETS.SPECIES_SPRITE_MAP).find((sid) => ASSETS.SPECIES_SPRITE_MAP[sid] === pack.id)
      || (CAT.DB[pack.id.toUpperCase()] ? pack.id.toUpperCase() : 'AGUMON');

    container.innerHTML = `
      <div class="p-2.5 rounded-2xl bg-slate-800/90 border border-fuchsia-500/40 space-y-2">
        <div class="flex items-center gap-2">
          <select id="studioPackSelect" class="flex-1 bg-slate-900 border border-slate-600 rounded-xl px-2.5 py-1.5 text-xs font-bold text-white">
            ${packIds.map((pid) => {
              const p = ASSETS.SPRITE_PACKS[pid];
              return `<option value="${pid}" ${pid === pack.id ? 'selected' : ''}>📁 sprites/${pid}/ — ${p.label} ${p.curated ? '✓' : '(Auto)'}${p.isRuntimeTemp ? ' [TEST]' : ''}</option>`;
            }).join('')}
          </select>
          <button id="studioTestOnMainBtn" class="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px] shrink-0" title="Pasang ke layar Digivice utama sekarang">
            ⚡ Uji Layar
          </button>
        </div>

        <!-- Live Pixel Preview + Controls -->
        <div class="flex gap-2.5 items-center">
          <div class="relative w-32 h-32 rounded-2xl bg-slate-950 border-2 border-fuchsia-400/50 flex items-center justify-center shrink-0 overflow-hidden">
            <canvas id="studioPreviewCanvas" width="192" height="192" class="w-full h-full sprite-pixel-canvas"></canvas>
            <span id="studioFrameHud" class="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-900/90 text-[8.5px] font-bold text-fuchsia-200">${activeFrames.length}f • ${intervalMs}ms</span>
          </div>

          <div class="flex-1 min-w-0 space-y-1.5">
            <div class="text-[10px] font-extrabold text-fuchsia-300">LIVE PREVIEW (${poseKey.toUpperCase()})</div>
            <div class="flex flex-wrap gap-1">
              <button id="studioTogglePlay" class="px-2 py-1 rounded-lg bg-slate-900 border border-slate-600 text-[10px] font-bold text-white">${studioState.previewPlaying ? '⏸ Pause' : '▶ Play'}</button>
              <button id="studioToggleFlip" class="px-2 py-1 rounded-lg ${studioState.previewFlipX ? 'bg-sky-600 text-white' : 'bg-slate-900 text-slate-300'} border border-slate-600 text-[10px] font-bold">⇄ Flip</button>
              <button id="studioToggleShadow" class="px-2 py-1 rounded-lg ${studioState.previewShadow ? 'bg-sky-600 text-white' : 'bg-slate-900 text-slate-300'} border border-slate-600 text-[10px] font-bold">● Bayangan</button>
            </div>
            <div>
              <label class="text-[9.5px] text-slate-400 font-bold">Test Recolor Varian:</label>
              <select id="studioPreviewRecolor" class="w-full mt-0.5 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-white">
                ${Object.values(ASSETS.RECOLOR_PRESETS).map((pr) => `<option value="${pr.id}" ${studioState.previewRecolor === pr.id ? 'selected' : ''}>${pr.label}</option>`).join('')}
              </select>
            </div>
            <div class="text-[9.5px] text-slate-400">Default icon: <span class="text-sky-300 font-mono">${(pack.defaultFrame || '').split('/').pop()}</span></div>
          </div>
        </div>

        <!-- Pose Selector Chips -->
        <div class="flex flex-wrap gap-1 pt-1">
          ${POSE_DEFS.map((po) => {
            const cnt = (pack.poses && pack.poses[po.key]) ? pack.poses[po.key].length : 0;
            const act = po.key === poseKey;
            return `<button data-pose="${po.key}" class="studio-pose-btn px-2 py-1 rounded-lg text-[10px] font-bold border ${act ? 'bg-fuchsia-600 border-fuchsia-300 text-white' : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'}">${po.icon} ${po.label} <span class="opacity-75">(${cnt})</span></button>`;
          }).join('')}
        </div>
      </div>

      <!-- Active Sequence Strip -->
      <div class="p-2.5 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-extrabold text-amber-300">URUTAN FRAME POSE "${poseKey.toUpperCase()}" (${activeFrames.length}):</span>
          <div class="flex gap-1">
            <button id="studioSetDefaultFromFirst" class="px-2 py-0.5 rounded bg-sky-700/70 hover:bg-sky-600 text-[9.5px] font-bold text-white" title="Jadikan frame pertama sebagai ikon kartu default">★ Set Default</button>
            <button id="studioClearPose" class="px-2 py-0.5 rounded bg-rose-700/70 hover:bg-rose-600 text-[9.5px] font-bold text-white">Bersihkan</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${activeFrames.length === 0
            ? `<div class="text-[10px] text-slate-400">Belum ada frame. Klik gambar di grid bawah untuk menambahkan!</div>`
            : activeFrames.map((src, idx) => `
              <div class="flex items-center gap-1 px-1.5 py-1 rounded-xl bg-slate-900 border border-amber-400/50">
                <span class="text-[9px] font-extrabold text-amber-300">#${idx + 1}</span>
                <img src="${src}" class="w-7 h-7 sprite-pixel-img" onerror="window.DIGI_SPRITES && window.DIGI_SPRITES.handleImgError(this)" />
                <span class="text-[9px] text-slate-300 font-mono">${src.split('/').pop().replace(pack.id + '_', '').replace('.png', '')}</span>
                <button data-rm-idx="${idx}" class="studio-rm-frame w-4 h-4 rounded bg-rose-600/80 text-white text-[9px] font-bold">✕</button>
              </div>
            `).join('')}
        </div>
      </div>

      <!-- Visual Grid Picker of ALL PNG files in folder -->
      <div class="space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-extrabold text-sky-300">🖼️ KLIK GAMBAR UNTUK TAMBAH / LEPAS KE POSE "${poseKey.toUpperCase()}" (${allFrames.length} file):</span>
          ${studioState.dirty ? `<span class="text-[9.5px] font-bold text-amber-300">● Belum disimpan</span>` : ''}
        </div>
        <div class="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
          ${allFrames.map((fr) => {
            const idxInPose = activeFrames.indexOf(fr.src);
            const selected = idxInPose >= 0;
            const shortLabel = fr.name.replace(pack.id + '_', '').replace(/\.(png|gif|webp)$/i, '');
            return `
              <button data-frame-src="${fr.src}" class="studio-grid-frame relative p-1.5 rounded-xl border text-center flex flex-col items-center transition ${selected ? 'bg-fuchsia-950/80 border-fuchsia-400 ring-1 ring-fuchsia-400' : 'bg-slate-800/80 border-slate-700 hover:border-sky-400'}">
                ${selected ? `<span class="absolute top-0.5 right-0.5 px-1 rounded bg-fuchsia-500 text-[8px] font-extrabold text-white">#${idxInPose + 1}</span>` : ''}
                <img src="${fr.src}" class="w-12 h-12 sprite-pixel-img" onerror="window.DIGI_SPRITES && window.DIGI_SPRITES.handleImgError(this)" />
                <span class="text-[9px] font-bold text-white truncate w-full mt-0.5">${shortLabel}</span>
                ${fr.w ? `<span class="text-[8px] text-slate-400">${fr.w}×${fr.h}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Bindings Tab 1
    document.getElementById('studioPackSelect').addEventListener('change', (e) => {
      studioState.selectedPackId = e.target.value;
      renderStudioContent();
    });

    document.getElementById('studioTestOnMainBtn').addEventListener('click', () => {
      if (ENG) {
        // Pastikan spesies test memakai pack yang sedang dibuka
        ASSETS.SPECIES_SPRITE_MAP[linkedSpeciesId] = pack.id;
        ASSETS.attachSpritesToCatalog(CAT);
        ENG.equipSpeciesForTest(linkedSpeciesId);
        closeSpriteStudio();
      }
    });

    document.getElementById('studioTogglePlay').addEventListener('click', () => {
      studioState.previewPlaying = !studioState.previewPlaying;
      renderStudioContent();
    });
    document.getElementById('studioToggleFlip').addEventListener('click', () => {
      studioState.previewFlipX = !studioState.previewFlipX;
      renderStudioContent();
    });
    document.getElementById('studioToggleShadow').addEventListener('click', () => {
      studioState.previewShadow = !studioState.previewShadow;
      renderStudioContent();
    });
    document.getElementById('studioPreviewRecolor').addEventListener('change', (e) => {
      studioState.previewRecolor = e.target.value;
    });

    container.querySelectorAll('.studio-pose-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (SFX) SFX.beepSelect();
        studioState.selectedPose = btn.dataset.pose;
        renderStudioContent();
      });
    });

    document.getElementById('studioSetDefaultFromFirst').addEventListener('click', () => {
      if (activeFrames.length > 0) {
        pack.defaultFrame = activeFrames[0];
        pack.curated = true;
        studioState.dirty = true;
        ASSETS.attachSpritesToCatalog(CAT);
        if (SFX) SFX.beepConfirm();
        renderStudioContent();
      }
    });

    document.getElementById('studioClearPose').addEventListener('click', () => {
      pack.poses[poseKey] = [];
      pack.curated = true;
      studioState.dirty = true;
      ASSETS.attachSpritesToCatalog(CAT);
      if (SFX) SFX.beepCancel();
      renderStudioContent();
    });

    container.querySelectorAll('.studio-rm-frame').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.rmIdx);
        pack.poses[poseKey].splice(idx, 1);
        pack.curated = true;
        studioState.dirty = true;
        ASSETS.attachSpritesToCatalog(CAT);
        if (SFX) SFX.beepSelect();
        renderStudioContent();
      });
    });

    container.querySelectorAll('.studio-grid-frame').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.frameSrc;
        if (!pack.poses[poseKey]) pack.poses[poseKey] = [];
        const existingIdx = pack.poses[poseKey].indexOf(src);
        if (existingIdx >= 0) {
          pack.poses[poseKey].splice(existingIdx, 1);
        } else {
          pack.poses[poseKey].push(src);
        }
        pack.curated = true;
        studioState.dirty = true;
        ASSETS.attachSpritesToCatalog(CAT);
        if (SFX) SFX.beepSelect();
        renderStudioContent();
      });
    });

    // Live 60FPS Pixel Preview Loop
    const pCanvas = document.getElementById('studioPreviewCanvas');
    if (pCanvas && pCanvas.getContext) {
      const pctx = pCanvas.getContext('2d');
      let frozenNow = performance.now();
      const loopPreview = (nowMs) => {
        const modal = document.getElementById('spriteStudioModal');
        if (!modal || modal.classList.contains('hidden') || studioState.tab !== 'POSE') {
          stopStudioPreviewLoop();
          return;
        }
        if (studioState.previewPlaying) frozenNow = nowMs;
        ASSETS.disableSmoothing(pctx);
        pctx.clearRect(0, 0, 192, 192);
        // Lantai panduan tipis
        pctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        pctx.fillRect(0, 168, 192, 24);
        pctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
        pctx.fillRect(0, 168, 192, 2);

        ASSETS.drawPixelSprite(pctx, { id: linkedSpeciesId, stage: 2 }, 96, 168, {
          animState: studioState.selectedPose,
          nowMs: frozenNow,
          flipX: studioState.previewFlipX,
          showShadow: studioState.previewShadow,
          showAura: false,
          forcedPackId: pack.id,
          recolorOverride: studioState.previewRecolor,
          maxWidth: 184,
          maxHeight: 162,
          allowScaleOne: true
        });
        studioRafId = requestAnimationFrame(loopPreview);
      };
      studioRafId = requestAnimationFrame(loopPreview);
    }
  }

  // -------------------- TAB 2: SPECIES & AUTO-RECOLOR MAPPER --------------------
  function renderSpeciesTab(container) {
    const packIds = Object.keys(ASSETS.SPRITE_PACKS);
    const canonList = CAT.LIST.filter((d) => d.category === 'CANON');
    const dedicatedCanon = canonList.filter((d) => ASSETS.isSpeciesUsingDedicatedPack(d)).length;
    const totalMappedExplicit = Object.keys(ASSETS.SPECIES_SPRITE_MAP).length;

    const q = studioState.speciesSearch.trim().toLowerCase();
    const filtered = CAT.LIST.filter((d) => {
      if (studioState.speciesFilterMode === 'CANON' && d.category !== 'CANON') return false;
      if (studioState.speciesFilterMode === 'UNMAPPED' && ASSETS.isSpeciesUsingDedicatedPack(d)) return false;
      if (studioState.speciesFilterMode === 'MAPPED' && !ASSETS.SPECIES_SPRITE_MAP[d.id]) return false;
      if (q) {
        return d.fullName.toLowerCase().includes(q) || d.id.toLowerCase().includes(q) || String(d.dexNo).includes(q);
      }
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / studioState.perPage));
    studioState.speciesPage = Math.min(totalPages, Math.max(1, studioState.speciesPage));
    const start = (studioState.speciesPage - 1) * studioState.perPage;
    const pageItems = filtered.slice(start, start + studioState.perPage);

    container.innerHTML = `
      <div class="p-2.5 rounded-2xl bg-slate-800/90 border border-sky-500/40 space-y-2">
        <div class="grid grid-cols-3 gap-1.5 text-center">
          <div class="p-1.5 rounded-xl bg-slate-900 border border-slate-700">
            <div class="text-sm font-extrabold text-fuchsia-300">${packIds.length}</div>
            <div class="text-[9px] text-slate-400">Folder Pack</div>
          </div>
          <div class="p-1.5 rounded-xl bg-slate-900 border border-slate-700">
            <div class="text-sm font-extrabold text-emerald-300">${dedicatedCanon}/${canonList.length}</div>
            <div class="text-[9px] text-slate-400">Canon Ready</div>
          </div>
          <div class="p-1.5 rounded-xl bg-slate-900 border border-slate-700">
            <div class="text-sm font-extrabold text-sky-300">${totalMappedExplicit}</div>
            <div class="text-[9px] text-slate-400">Map Eksplisit</div>
          </div>
        </div>

        <label class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-900 border border-slate-700 cursor-pointer">
          <div>
            <div class="font-bold text-[11px] text-amber-300">🎨 Auto-Recolor Varian Warna Otomatis</div>
            <div class="text-[9.5px] text-slate-400">Beri warna khas Shadow / X-Antibody / Snow / Keluarga secara otomatis!</div>
          </div>
          <input id="studioAutoRecolorToggle" type="checkbox" class="w-4 h-4 accent-fuchsia-500" ${ASSETS.getAutoRecolorFallback() ? 'checked' : ''} />
        </label>
      </div>

      <div class="flex gap-1.5">
        <input id="studioSpeciesSearch" type="text" value="${studioState.speciesSearch}" placeholder="Cari Digimon (misal: Greymon, WarGreymon)..." class="flex-1 bg-slate-800 border border-slate-600 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-fuchsia-400" />
        <select id="studioSpeciesFilter" class="bg-slate-800 border border-slate-600 rounded-xl px-2 py-1.5 text-[10px] font-bold text-white">
          <option value="CANON" ${studioState.speciesFilterMode === 'CANON' ? 'selected' : ''}>Canon (${canonList.length})</option>
          <option value="UNMAPPED" ${studioState.speciesFilterMode === 'UNMAPPED' ? 'selected' : ''}>Belum Ada Pack</option>
          <option value="MAPPED" ${studioState.speciesFilterMode === 'MAPPED' ? 'selected' : ''}>Sudah Dipetakan</option>
          <option value="ALL" ${studioState.speciesFilterMode === 'ALL' ? 'selected' : ''}>Semua (${allSpecies.length})</option>
        </select>
      </div>

      <div class="flex items-center justify-between text-[10px] text-slate-300 bg-slate-950/60 px-2.5 py-1 rounded-xl border border-slate-800">
        <span>Tampil: <strong>${filtered.length}</strong> | Hal <strong>${studioState.speciesPage}/${totalPages}</strong></span>
        <div class="flex gap-1">
          <button id="studioSpPrev" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-35 font-bold" ${studioState.speciesPage <= 1 ? 'disabled' : ''}>◀</button>
          <button id="studioSpNext" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-35 font-bold" ${studioState.speciesPage >= totalPages ? 'disabled' : ''}>▶</button>
        </div>
      </div>

      <div class="space-y-1.5">
        ${pageItems.map((sp) => {
          const explicitPack = ASSETS.SPECIES_SPRITE_MAP[sp.id] || '';
          const explicitRecolor = ASSETS.VARIANT_STYLES[sp.id] || '';
          const activeFilter = ASSETS.getVariantCssFilter(sp);
          const previewUrl = ASSETS.getSpritePreviewUrl(sp);
          return `
            <div class="p-2 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <img src="${previewUrl}" class="w-10 h-10 bg-slate-950 rounded-xl p-0.5 border border-slate-600 shrink-0 sprite-pixel-img" style="${activeFilter ? 'filter:' + activeFilter + ';' : ''}" onerror="window.DIGI_SPRITES && window.DIGI_SPRITES.handleImgError(this)" />
                  <div class="min-w-0">
                    <div class="font-extrabold text-[11px] text-white truncate">${sp.fullName} <span class="text-slate-400 font-normal">(${sp.stageName})</span></div>
                    <div class="text-[9px] text-slate-400 font-mono">${sp.id} • ${sp.family} • ${sp.category}</div>
                  </div>
                </div>
                <button data-test-sp="${sp.id}" class="studio-test-sp px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] shrink-0">👁️ Uji</button>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <select data-map-sp="${sp.id}" class="studio-map-pack bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-white">
                  <option value="" ${!explicitPack ? 'selected' : ''}>Auto Stage (${ASSETS.resolveSpritePackId(sp)})</option>
                  ${packIds.map((pid) => `<option value="${pid}" ${explicitPack === pid ? 'selected' : ''}>📁 ${pid}</option>`).join('')}
                </select>
                <select data-recolor-sp="${sp.id}" class="studio-map-recolor bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-white">
                  <option value="" ${!explicitRecolor ? 'selected' : ''}>Auto Warna (${ASSETS.resolveVariantStyleKey(sp)})</option>
                  ${Object.values(ASSETS.RECOLOR_PRESETS).map((pr) => `<option value="${pr.id}" ${explicitRecolor === pr.id ? 'selected' : ''}>🎨 ${pr.label}</option>`).join('')}
                </select>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // Bindings Tab 2
    document.getElementById('studioAutoRecolorToggle').addEventListener('change', (e) => {
      ASSETS.setAutoRecolorFallback(e.target.checked);
      studioState.dirty = true;
      if (ENG) ENG.refreshUI();
      renderStudioContent();
    });

    const searchEl = document.getElementById('studioSpeciesSearch');
    searchEl.addEventListener('input', (e) => {
      studioState.speciesSearch = e.target.value;
      studioState.speciesPage = 1;
      renderStudioContent();
      const el = document.getElementById('studioSpeciesSearch');
      if (el) { el.focus(); el.setSelectionRange(studioState.speciesSearch.length, studioState.speciesSearch.length); }
    });

    document.getElementById('studioSpeciesFilter').addEventListener('change', (e) => {
      studioState.speciesFilterMode = e.target.value;
      studioState.speciesPage = 1;
      renderStudioContent();
    });

    const prevB = document.getElementById('studioSpPrev');
    const nextB = document.getElementById('studioSpNext');
    if (prevB) prevB.addEventListener('click', () => { studioState.speciesPage--; renderStudioContent(); });
    if (nextB) nextB.addEventListener('click', () => { studioState.speciesPage++; renderStudioContent(); });

    container.querySelectorAll('.studio-map-pack').forEach((sel) => {
      sel.addEventListener('change', () => {
        const sid = sel.dataset.mapSp;
        if (sel.value) ASSETS.SPECIES_SPRITE_MAP[sid] = sel.value;
        else delete ASSETS.SPECIES_SPRITE_MAP[sid];
        ASSETS.attachSpritesToCatalog(CAT);
        studioState.dirty = true;
        if (SFX) SFX.beepSelect();
        if (ENG) ENG.refreshUI();
        renderStudioContent();
      });
    });

    container.querySelectorAll('.studio-map-recolor').forEach((sel) => {
      sel.addEventListener('change', () => {
        const sid = sel.dataset.recolorSp;
        if (sel.value) ASSETS.VARIANT_STYLES[sid] = sel.value;
        else delete ASSETS.VARIANT_STYLES[sid];
        ASSETS.attachSpritesToCatalog(CAT);
        studioState.dirty = true;
        if (SFX) SFX.beepSelect();
        if (ENG) ENG.refreshUI();
        renderStudioContent();
      });
    });

    container.querySelectorAll('.studio-test-sp').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (ENG) {
          ENG.equipSpeciesForTest(btn.dataset.testSp);
          closeSpriteStudio();
        }
      });
    });
  }

  // -------------------- TAB 3: SIMPAN, RESCAN & UJI UPLOAD --------------------
  function renderSyncTab(container) {
    container.innerHTML = `
      <div class="p-3 rounded-2xl bg-gradient-to-br from-fuchsia-950/80 to-slate-900 border border-fuchsia-500/50 space-y-2.5">
        <div class="font-extrabold text-fuchsia-300">⚡ SIMPAN &amp; SCAN OTOMATIS KE WORKSPACE</div>
        ${studioState.canWriteDisk ? `
          <p class="text-[10.5px] text-emerald-200">✅ Terhubung ke <strong>Local Dev Server</strong>! Semua tombol di bawah langsung memperbarui file di folder proyek kamu.</p>
          <label class="flex items-center gap-2 text-[10.5px] text-slate-200">
            <input id="studioBumpCacheChk" type="checkbox" class="w-4 h-4 accent-emerald-500" ${studioState.bumpCacheOnSave ? 'checked' : ''} />
            <span>Naikkan versi cache HP otomatis (<code>sw.js</code> &amp; HTML)</span>
          </label>
          <div class="grid grid-cols-1 gap-2">
            <button id="studioSaveDiskBtn" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg">
              💾 SIMPAN LANGSUNG KE js/sprite_manifest.js
            </button>
            <button id="studioRescanDiskBtn" class="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-xs">
              🔄 RESCAN FOLDER sprites/ SEKARANG (Deteksi Folder Baru!)
            </button>
          </div>
        ` : `
          <p class="text-[10.5px] text-slate-300">
            Untuk <strong>Simpan Langsung &amp; Rescan 1-Klik</strong>, jalankan file <code class="text-amber-300">dev_studio.bat</code> di folder proyek Windows kamu.
            Atau simpan hasil mapping dari sini lewat tombol Export di bawah:
          </p>
        `}
        <div class="grid grid-cols-2 gap-1.5 pt-1">
          <button id="studioDownloadManifestBtn" class="py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px]">⬇️ Unduh sprite_manifest.js</button>
          <button id="studioCopyManifestBtn" class="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-[11px]">📋 Salin Kode JS</button>
        </div>
      </div>

      <!-- Drag & Drop / Upload Test Local PNG Files -->
      <div class="p-3 rounded-2xl bg-slate-800/90 border border-sky-500/40 space-y-2">
        <div class="font-extrabold text-sky-300">🧪 UJI SPRITE PNG LOKAL SECARA INSTAN</div>
        <p class="text-[10px] text-slate-300">Pilih beberapa file PNG sprite baru dari PC/HP untuk langsung dites di Pose Mapper &amp; layar Digivice sebelum memasukkannya ke folder <code>sprites/</code>!</p>
        <div class="flex gap-1.5">
          <input id="studioTempPackName" type="text" placeholder="Nama pack (misal: greymon)" class="flex-1 bg-slate-900 border border-slate-600 rounded-xl px-2.5 py-1.5 text-xs text-white" />
          <label class="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] cursor-pointer shrink-0">
            📂 Pilih PNG
            <input id="studioUploadPngInput" type="file" multiple accept="image/png,image/webp,image/gif" class="hidden" />
          </label>
        </div>
      </div>

      <!-- Panduan Cepat Workflow Menambah Banyak Digimon -->
      <div class="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1 text-[10px] text-slate-300">
        <div class="font-extrabold text-amber-300">🚀 ALUR TERCEPAT TAMBAH BANYAK SPRITE:</div>
        <div>1. Salin folder baru ke <code>sprites/&lt;nama_digimon&gt;/</code> (mis. <code>sprites/greymon/</code>, <code>sprites/gabumon/</code>).</div>
        <div>2. Klik ganda <code>update_sprites.bat</code> (atau tombol <strong>🔄 Rescan</strong> di atas jika pakai <code>dev_studio.bat</code>).</div>
        <div>3. Rapikan pose cukup dengan klik gambar di tab <strong>🎬 POSE</strong> lalu klik <strong>💾 Simpan</strong>.</div>
        <div>4. Commit &amp; push ke GitHub → versi HP otomatis terupdate!</div>
      </div>

      ${studioState.feedback ? `<div class="p-2.5 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-200 text-[11px] font-bold text-center">${studioState.feedback}</div>` : ''}
    `;

    // Bindings Tab 3
    const bumpChk = document.getElementById('studioBumpCacheChk');
    if (bumpChk) bumpChk.addEventListener('change', (e) => { studioState.bumpCacheOnSave = e.target.checked; });

    const saveDiskBtn = document.getElementById('studioSaveDiskBtn');
    if (saveDiskBtn) {
      saveDiskBtn.addEventListener('click', async () => {
        saveDiskBtn.disabled = true;
        saveDiskBtn.textContent = '⏳ Menyimpan ke disk...';
        try {
          const res = await fetch('/api/dev/save-manifest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              manifest: ASSETS.exportManifestObject(),
              bumpCache: studioState.bumpCacheOnSave
            })
          });
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data.error || 'Gagal menyimpan');
          ASSETS.applyManifest(data.manifest);
          studioState.dirty = false;
          studioState.feedback = `✅ Tersimpan ke js/sprite_manifest.js!${data.bumped ? ` (Cache HP: v${data.bumped.oldVer} → v${data.bumped.newVer})` : ''}`;
          if (SFX) SFX.playVictory();
        } catch (err) {
          studioState.feedback = '❌ Gagal simpan: ' + err.message;
          if (SFX) SFX.beepCancel();
        }
        renderStudioContent();
      });
    }

    const rescanBtn = document.getElementById('studioRescanDiskBtn');
    if (rescanBtn) {
      rescanBtn.addEventListener('click', async () => {
        rescanBtn.disabled = true;
        rescanBtn.textContent = '⏳ Memindai folder sprites/...';
        try {
          const res = await fetch('/api/dev/rescan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bumpCache: studioState.bumpCacheOnSave })
          });
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data.error || 'Gagal rescan');
          ASSETS.applyManifest(data.manifest);
          studioFrameIndex = null;
          await loadStudioFrameIndex();
          studioState.dirty = false;
          const addedTxt = data.addedPacks && data.addedPacks.length ? ` Folder baru: ${data.addedPacks.join(', ')}!` : ' Semua folder sudah sinkron.';
          studioState.feedback = `✅ Rescan selesai (${Object.keys(data.manifest.packs).length} pack).${addedTxt}`;
          if (SFX) SFX.playHappy();
          if (ENG) ENG.refreshUI();
        } catch (err) {
          studioState.feedback = '❌ Gagal rescan: ' + err.message;
          if (SFX) SFX.beepCancel();
        }
        renderStudioContent();
      });
    }

    document.getElementById('studioDownloadManifestBtn').addEventListener('click', () => {
      const jsText = ASSETS.serializeManifestToJS();
      const blob = new Blob([jsText], { type: 'application/javascript;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'sprite_manifest.js';
      a.click();
      studioState.dirty = false;
      studioState.feedback = '⬇️ File sprite_manifest.js terunduh! Timpa file di folder js/ lalu push.';
      if (SFX) SFX.playHappy();
      renderStudioContent();
    });

    document.getElementById('studioCopyManifestBtn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(ASSETS.serializeManifestToJS());
        studioState.feedback = '📋 Kode sprite_manifest.js tersalin ke clipboard!';
        if (SFX) SFX.playHappy();
      } catch (_) {
        studioState.feedback = '⚠️ Gagal menyalin otomatis, gunakan tombol Unduh di sebelah kiri.';
      }
      renderStudioContent();
    });

    const uploadInput = document.getElementById('studioUploadPngInput');
    if (uploadInput) {
      uploadInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files || []).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
        if (files.length === 0) return;
        const rawName = (document.getElementById('studioTempPackName')?.value || 'custom_test').trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
        const packId = rawName || 'custom_test';

        const allFrames = [];
        const attackFx = [];
        let shadow = null;

        files.forEach((f) => {
          const blobUrl = URL.createObjectURL(f);
          if (/shadow/i.test(f.name)) shadow = blobUrl;
          else if (/attack|fx|fire/i.test(f.name)) attackFx.push(blobUrl);
          else allFrames.push({ name: f.name, src: blobUrl, w: 0, h: 0 });
        });

        const basePaths = allFrames.map((x) => x.src);
        if (basePaths.length === 0) return;

        ASSETS.registerSpritePack(packId, {
          label: packId + ' (Uji Lokal)',
          defaultFrame: basePaths[0],
          shadow,
          curated: true,
          isRuntimeTemp: true,
          allFrames,
          attackFx,
          poses: {
            idle: basePaths.slice(0, 4),
            walk: basePaths.slice(0, 4),
            eat: basePaths.slice(0, 2),
            train: basePaths.slice(0, 4),
            attack: basePaths.slice(0, 4),
            happy: basePaths.slice(0, 4),
            evolve: basePaths.slice(0, 4),
            sleep: [basePaths[0]],
            hurt: [basePaths[basePaths.length - 1]]
          }
        });

        studioState.selectedPackId = packId;
        studioState.tab = 'POSE';
        if (SFX) SFX.playHappy();
        renderStudioContent();
      });
    }
  }

  // ==========================================================================
  // 4. INISIALISASI SAAT BOOT (CEK ?dev=1 / ?admin=1 & SYNC TOMBOL ADMIN)
  // ==========================================================================
  syncAdminVisibility();

  try {
    if (location && location.search) {
      const params = new URLSearchParams(location.search);
      if (params.get('dev') === '1' || params.get('admin') === '1') {
        if (isAdminUnlocked()) {
          setTimeout(() => openSpriteStudio(), 250);
        } else {
          setTimeout(() => openAdminPinModal(true), 250);
        }
        if (history && history.replaceState) {
          params.delete('dev');
          params.delete('admin');
          const cleanSearch = params.toString();
          history.replaceState({}, document.title, location.pathname + (cleanSearch ? '?' + cleanSearch : ''));
        }
      }
    }
  } catch (_) {}

  window.DIGI_ADMIN = {
    isAdminUnlocked,
    openAdminPinModal,
    openSpriteStudio,
    lockAdminSession
  };
})();
