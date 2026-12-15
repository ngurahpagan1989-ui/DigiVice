/**
 * ============================================================================
 * DIGI-PULSE D3 PRO ULTIMATE — PIXEL SPRITE ASSET LOADER, AUTO-RECOLOR & ENGINE
 * ============================================================================
 * Memuat pemetaan sprite dinamis dari `js/sprite_manifest.js` (yang dikelola
 * otomatis oleh `tools/scan_sprites.js` dan Dev Sprite Studio), mengikatnya ke
 * 2.048 Digimon di `DIGI_CATALOG`, dan merender dengan:
 *  - Rendering piksel tajam (`ctx.imageSmoothingEnabled = false`)
 *  - Skala kelipatan genap (`2x` / `4x`) tanpa distorsi aspek rasio
 *  - Loop animasi `idle` berbasis waktu nyata setiap 450ms (rentang 400–500ms)
 *  - Transisi otomatis (`idle`, `walk`, `eat`, `train`, `attack`, `happy`,
 *    `evolve`, `sleep`, `hurt`) + proyektil serangan sprite & bayangan asli
 *  - Auto-Recolor / Varian Warna Otomatis (Black, Snow, Shadow, X-Cyan, Gold,
 *    Crimson, Toxic, Holy, Cosmic) agar 1 folder dasar menghidupkan banyak varian
 *  - Fallback berlapis otomatis ke sprite default agar bebas broken image
 */
(function (root) {
  'use strict';

  // ==========================================================================
  // 1. INTERVAL ANIMASI (MILIDETIK NYATA) & PRESET AUTO-RECOLOR
  // ==========================================================================
  const ANIM_INTERVALS = {
    idle: 450,   // Wajib: 400–500ms
    walk: 240,
    eat: 220,
    train: 200,
    attack: 180,
    happy: 250,
    evolve: 180,
    sleep: 480,
    hurt: 220,
    attackFx: 110
  };

  const RECOLOR_PRESETS = {
    NONE:    { id: 'NONE',    label: 'Asli (Normal)',    filter: '',                                                                swatch: '#f59e0b' },
    BLACK:   { id: 'BLACK',   label: 'Black / Virus',    filter: 'grayscale(0.75) brightness(0.52) contrast(1.38) saturate(1.2)',   swatch: '#1e293b' },
    SNOW:    { id: 'SNOW',    label: 'Snow / Frost',     filter: 'hue-rotate(175deg) saturate(0.45) brightness(1.34) contrast(1.08)', swatch: '#bae6fd' },
    SHADOW:  { id: 'SHADOW',  label: 'Eclipse Shadow',   filter: 'hue-rotate(235deg) saturate(1.35) brightness(0.68) contrast(1.26)', swatch: '#7e22ce' },
    X_CYAN:  { id: 'X_CYAN',  label: 'X-Antibody Cyan',  filter: 'hue-rotate(155deg) saturate(1.35) brightness(1.08) contrast(1.12)', swatch: '#22d3ee' },
    CRIMSON: { id: 'CRIMSON', label: 'Crimson Flame',    filter: 'hue-rotate(-28deg) saturate(1.58) brightness(0.96) contrast(1.12)', swatch: '#dc2626' },
    GOLD:    { id: 'GOLD',    label: 'Golden Miracle',   filter: 'hue-rotate(15deg) saturate(1.45) brightness(1.18) contrast(1.12)',  swatch: '#facc15' },
    TOXIC:   { id: 'TOXIC',   label: 'Flora / Toxic',    filter: 'hue-rotate(68deg) saturate(1.32) brightness(0.96)',                 swatch: '#22c55e' },
    HOLY:    { id: 'HOLY',    label: 'Holy Radiant',     filter: 'saturate(0.32) brightness(1.32) contrast(1.08)',                    swatch: '#f8fafc' },
    COSMIC:  { id: 'COSMIC',  label: 'Astral Cosmic',    filter: 'hue-rotate(195deg) saturate(1.4) brightness(0.95) contrast(1.16)',  swatch: '#6366f1' }
  };

  // Fallback bawaan jika sprite_manifest.js tidak termuat
  const BUILTIN_FALLBACK_MANIFEST = {
    version: 1,
    defaultPackId: 'agumon',
    autoRecolorFallback: true,
    packs: {
      agu: {
        id: 'agu', label: 'Agumon Hakase', folder: './sprites/agu',
        defaultFrame: './sprites/agu/agu_3.png', shadow: './sprites/agu/agu_shadow_1.png', curated: true,
        poses: {
          idle: ['./sprites/agu/agu_3.png', './sprites/agu/agu_5.png', './sprites/agu/agu_10.png', './sprites/agu/agu_7.png'],
          walk: ['./sprites/agu/agu_3.png', './sprites/agu/agu_11.png', './sprites/agu/agu_16.png', './sprites/agu/agu_17.png'],
          eat: ['./sprites/agu/agu_3.png', './sprites/agu/agu_1.png', './sprites/agu/agu_9.png', './sprites/agu/agu_15.png'],
          train: ['./sprites/agu/agu_4.png', './sprites/agu/agu_8.png', './sprites/agu/agu_13.png', './sprites/agu/agu_18.png'],
          attack: ['./sprites/agu/agu_8.png', './sprites/agu/agu_13.png', './sprites/agu/agu_18.png', './sprites/agu/agu_19.png'],
          happy: ['./sprites/agu/agu_4.png', './sprites/agu/agu_14.png', './sprites/agu/agu_12.png', './sprites/agu/agu_4.png'],
          evolve: ['./sprites/agu/agu_4.png', './sprites/agu/agu_14.png', './sprites/agu/agu_18.png', './sprites/agu/agu_14.png'],
          sleep: ['./sprites/agu/agu_6.png', './sprites/agu/agu_12.png'],
          hurt: ['./sprites/agu/agu_20.png', './sprites/agu/agu_21.png']
        },
        attackFx: ['./sprites/agu/agu_attack_1.png'],
        allFrames: []
      },
      agumon: {
        id: 'agumon', label: 'Agumon', folder: './sprites/agumon',
        defaultFrame: './sprites/agumon/agumon_3.png', shadow: './sprites/agumon/agumon_shadow_1.png', curated: true,
        poses: {
          idle: ['./sprites/agumon/agumon_3.png', './sprites/agumon/agumon_5.png', './sprites/agumon/agumon_6.png', './sprites/agumon/agumon_13.png'],
          walk: ['./sprites/agumon/agumon_2.png', './sprites/agumon/agumon_7.png', './sprites/agumon/agumon_19.png', './sprites/agumon/agumon_6.png'],
          eat: ['./sprites/agumon/agumon_2.png', './sprites/agumon/agumon_14.png', './sprites/agumon/agumon_20.png', './sprites/agumon/agumon_21.png'],
          train: ['./sprites/agumon/agumon_9.png', './sprites/agumon/agumon_11.png', './sprites/agumon/agumon_12.png', './sprites/agumon/agumon_18.png'],
          attack: ['./sprites/agumon/agumon_12.png', './sprites/agumon/agumon_18.png', './sprites/agumon/agumon_20.png', './sprites/agumon/agumon_14.png'],
          happy: ['./sprites/agumon/agumon_15.png', './sprites/agumon/agumon_24.png', './sprites/agumon/agumon_8.png', './sprites/agumon/agumon_25.png'],
          evolve: ['./sprites/agumon/agumon_9.png', './sprites/agumon/agumon_8.png', './sprites/agumon/agumon_24.png', './sprites/agumon/agumon_25.png'],
          sleep: ['./sprites/agumon/agumon_10.png', './sprites/agumon/agumon_16.png'],
          hurt: ['./sprites/agumon/agumon_22.png', './sprites/agumon/agumon_26.png']
        },
        attackFx: ['./sprites/agumon/agumon_attack_6.png', './sprites/agumon/agumon_attack_2.png', './sprites/agumon/agumon_attack_4.png', './sprites/agumon/agumon_attack_5.png', './sprites/agumon/agumon_attack_1.png'],
        allFrames: []
      },
      agumon_adventure: {
        id: 'agumon_adventure', label: 'Agumon Adventure', folder: './sprites/agumon_adventure',
        defaultFrame: './sprites/agumon_adventure/agumon_adventure_5.png', shadow: './sprites/agumon_adventure/agumon_adventure_shadow_1.png', curated: true,
        poses: {
          idle: ['./sprites/agumon_adventure/agumon_adventure_5.png', './sprites/agumon_adventure/agumon_adventure_9.png', './sprites/agumon_adventure/agumon_adventure_12.png', './sprites/agumon_adventure/agumon_adventure_20.png'],
          walk: ['./sprites/agumon_adventure/agumon_adventure_5.png', './sprites/agumon_adventure/agumon_adventure_10.png', './sprites/agumon_adventure/agumon_adventure_24.png', './sprites/agumon_adventure/agumon_adventure_27.png'],
          eat: ['./sprites/agumon_adventure/agumon_adventure_13.png', './sprites/agumon_adventure/agumon_adventure_14.png', './sprites/agumon_adventure/agumon_adventure_10.png', './sprites/agumon_adventure/agumon_adventure_14.png'],
          train: ['./sprites/agumon_adventure/agumon_adventure_1.png', './sprites/agumon_adventure/agumon_adventure_6.png', './sprites/agumon_adventure/agumon_adventure_10.png', './sprites/agumon_adventure/agumon_adventure_14.png'],
          attack: ['./sprites/agumon_adventure/agumon_adventure_6.png', './sprites/agumon_adventure/agumon_adventure_14.png', './sprites/agumon_adventure/agumon_adventure_10.png', './sprites/agumon_adventure/agumon_adventure_11.png'],
          happy: ['./sprites/agumon_adventure/agumon_adventure_4.png', './sprites/agumon_adventure/agumon_adventure_8.png', './sprites/agumon_adventure/agumon_adventure_23.png', './sprites/agumon_adventure/agumon_adventure_26.png'],
          evolve: ['./sprites/agumon_adventure/agumon_adventure_1.png', './sprites/agumon_adventure/agumon_adventure_6.png', './sprites/agumon_adventure/agumon_adventure_2.png', './sprites/agumon_adventure/agumon_adventure_23.png'],
          sleep: ['./sprites/agumon_adventure/agumon_adventure_3.png', './sprites/agumon_adventure/agumon_adventure_7.png'],
          hurt: ['./sprites/agumon_adventure/agumon_adventure_15.png', './sprites/agumon_adventure/agumon_adventure_25.png']
        },
        attackFx: ['./sprites/agumon_adventure/agumon_adventure_attack_3.png', './sprites/agumon_adventure/agumon_adventure_attack_4.png', './sprites/agumon_adventure/agumon_adventure_attack_6.png', './sprites/agumon_adventure/agumon_adventure_attack_7.png'],
        allFrames: []
      }
    },
    speciesMap: {
      AGUMON_HAKASE: 'agu',
      AGUMON: 'agumon'
    },
    stageMap: { 1: 'agu', 2: 'agumon', 3: 'agumon_adventure', 4: 'agumon_adventure', 5: 'agumon_adventure', 6: 'agumon_adventure' },
    variantStyles: {}
  };

  // State manifest aktif (mutable agar Dev Sprite Studio bisa live hot-reload!)
  let manifestVersion = 1;
  let DEFAULT_PACK_ID = 'agumon';
  let DEFAULT_SPRITE_PATH = './sprites/agumon/agumon_3.png';
  let autoRecolorFallback = false;

  const SPRITE_PACKS = {};
  const SPECIES_SPRITE_MAP = {};
  const STAGE_SPRITE_MAP = {};
  const VARIANT_STYLES = {};

  function replaceObjectContents(target, source) {
    Object.keys(target).forEach((k) => delete target[k]);
    Object.keys(source || {}).forEach((k) => { target[k] = source[k]; });
  }

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // ==========================================================================
  // 2. LAZY ON-DEMAND IMAGE CACHE (MOBILE-SAFE LRU) & FILTER CACHE (60FPS!)
  // ==========================================================================
  const MAX_IMAGE_CACHE = 360;
  const MAX_FILTER_CACHE = 160;
  const imageCache = new Map();
  const filteredCanvasCache = new Map(); // key: src + '|' + cssFilter -> offscreen canvas
  const preloadedPacks = new Set();
  let emergencyDataUrl = null;
  let tintCanvas = null;
  let tintCtx = null;

  function getFilteredSpriteCanvas(img, src, cssFilter) {
    if (!cssFilter || typeof document === 'undefined' || !img || !img.naturalWidth) return img;
    const key = src + '|' + cssFilter;
    if (filteredCanvasCache.has(key)) {
      const hit = filteredCanvasCache.get(key);
      filteredCanvasCache.delete(key);
      filteredCanvasCache.set(key, hit);
      return hit;
    }
    try {
      if (filteredCanvasCache.size >= MAX_FILTER_CACHE) {
        const oldest = filteredCanvasCache.keys().next().value;
        filteredCanvasCache.delete(oldest);
      }
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext('2d');
      disableSmoothing(g);
      if ('filter' in g) g.filter = cssFilter;
      g.drawImage(img, 0, 0);
      filteredCanvasCache.set(key, c);
      return c;
    } catch (_) {
      return img;
    }
  }

  function ensureImageLoaded(src) {
    if (!src || typeof Image === 'undefined') return null;
    if (imageCache.has(src)) {
      const existing = imageCache.get(src);
      // Refresh posisi LRU agar gambar aktif tetap di cache
      imageCache.delete(src);
      imageCache.set(src, existing);
      return existing;
    }

    // Batasi penggunaan RAM di browser HP (buang gambar terlama bila > 360)
    if (imageCache.size >= MAX_IMAGE_CACHE) {
      for (const k of imageCache.keys()) {
        if (k !== DEFAULT_SPRITE_PATH) {
          imageCache.delete(k);
          if (imageCache.size < MAX_IMAGE_CACHE) break;
        }
      }
    }

    const record = { img: new Image(), status: 'loading', src, retries: 0 };
    record.img.decoding = 'async';
    record.img.onload = () => {
      record.status = (record.img.naturalWidth > 0 && record.img.naturalHeight > 0) ? 'loaded' : 'error';
    };
    record.img.onerror = () => {
      // Auto-retry hingga 2x bila sinyal HP tersendat sesaat, agar tidak langsung jatuh ke gambar Agumon!
      if (record.retries < 2 && typeof setTimeout === 'function' && !src.startsWith('blob:') && !src.startsWith('data:')) {
        record.retries++;
        record.status = 'loading';
        const retryUrl = src + (src.includes('?') ? '&' : '?') + 'r=' + record.retries;
        setTimeout(() => {
          if (record.status === 'loading') record.img.src = retryUrl;
        }, 700 * record.retries);
        return;
      }
      record.status = 'error';
    };
    record.img.src = src;
    imageCache.set(src, record);
    return record;
  }

  function preloadPack(pack) {
    if (!pack || !pack.id || preloadedPacks.has(pack.id)) return;
    preloadedPacks.add(pack.id);
    if (pack.defaultFrame) ensureImageLoaded(pack.defaultFrame);
    if (pack.shadow) ensureImageLoaded(pack.shadow);
    if (pack.poses) {
      Object.keys(pack.poses).forEach((poseKey) => {
        const list = pack.poses[poseKey];
        if (Array.isArray(list)) list.forEach(ensureImageLoaded);
      });
    }
    if (Array.isArray(pack.attackFx)) pack.attackFx.forEach(ensureImageLoaded);
  }

  // Mobile-safe: HANYA muat 1 sprite default saat boot; pack lain dimuat otomatis
  // on-demand saat Digimon terkait benar-benar tampil di layar!
  function preloadAllSprites() {
    ensureImageLoaded(DEFAULT_SPRITE_PATH);
  }

  function getEmergencyDataUrl() {
    if (emergencyDataUrl) return emergencyDataUrl;
    if (typeof document === 'undefined') return '';
    try {
      const c = document.createElement('canvas');
      c.width = 16; c.height = 16;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      const rows = [
        '......11111.....','.....1222221....','....122241221...','....1222112221..',
        '....12222222221.','....1222211111..','.....12223321...','...111222331....',
        '..1222222331....','.1221.1223321...','.11...12222221..','......122211221.',
        '.....1221...11..','.....1221.......','....11111.......','................'
      ];
      const pal = { '1': '#111827', '2': '#f59e0b', '3': '#fef08a', '4': '#22c55e' };
      for (let r = 0; r < 16; r++) {
        for (let col = 0; col < 16; col++) {
          const ch = rows[r][col];
          if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(col, r, 1, 1); }
        }
      }
      emergencyDataUrl = c.toDataURL('image/png');
    } catch (_) { emergencyDataUrl = ''; }
    return emergencyDataUrl;
  }

  function handleImgError(imgEl) {
    if (!imgEl) return;
    const step = imgEl.dataset ? imgEl.dataset.spriteFallbackStep : '';
    const origSrc = (imgEl.dataset && imgEl.dataset.origSrc) || imgEl.getAttribute('src') || '';
    // Langkah 0: retry URL asli 1x (mengatasi antrean download 36 kartu Digidex paralel di HP)
    if (!step && origSrc && origSrc !== DEFAULT_SPRITE_PATH && !origSrc.startsWith('data:') && !origSrc.startsWith('blob:')) {
      if (imgEl.dataset) {
        imgEl.dataset.origSrc = origSrc;
        imgEl.dataset.spriteFallbackStep = 'retry';
      }
      setTimeout(() => {
        if (imgEl && imgEl.dataset && imgEl.dataset.spriteFallbackStep === 'retry') {
          imgEl.src = origSrc + (origSrc.includes('?') ? '&' : '?') + 'r=1';
        }
      }, 450);
      return;
    }
    if (step !== '1' && step !== '2') {
      if (imgEl.dataset) imgEl.dataset.spriteFallbackStep = '1';
      if (imgEl.getAttribute('src') !== DEFAULT_SPRITE_PATH) {
        imgEl.src = DEFAULT_SPRITE_PATH;
        return;
      }
    }
    if (step !== '2') {
      if (imgEl.dataset) imgEl.dataset.spriteFallbackStep = '2';
      imgEl.onerror = null;
      const fallbackUrl = getEmergencyDataUrl();
      if (fallbackUrl) imgEl.src = fallbackUrl;
    }
  }

  // ==========================================================================
  // 3. RESOLVER PAKET SPRITE, POSE & AUTO-RECOLOR VARIAN WARNA
  // ==========================================================================
  function normalizeAnimState(rawState) {
    const s = String(rawState || 'idle').toLowerCase();
    if (s === 'eat' || s === 'eating' || s === 'feed') return 'eat';
    if (s === 'train' || s === 'training') return 'train';
    if (s === 'attack' || s === 'fight' || s === 'battle') return 'attack';
    if (s === 'happy' || s === 'wave' || s === 'hop' || s === 'react_pet' || s === 'victory') return 'happy';
    if (s === 'evolve' || s === 'evolving') return 'evolve';
    if (s === 'sleep' || s === 'blink' || s === 'yawn') return 'sleep';
    if (s === 'hurt' || s === 'sick' || s === 'hit' || s === 'ko') return 'hurt';
    if (s === 'walk' || s === 'run' || s === 'chase_bug' || s === 'play_ball') return 'walk';
    return 'idle';
  }

  function resolveSpritePackId(digimon) {
    if (!digimon) return DEFAULT_PACK_ID;
    const rawId = typeof digimon === 'string' ? digimon : digimon.id;
    const idUpper = String(rawId || '').toUpperCase();
    const idLower = idUpper.toLowerCase();

    // 1. Cek pemetaan spesies terbaru di manifest (prioritas tertinggi agar live edit Studio langsung terasa!)
    if (SPECIES_SPRITE_MAP[idUpper] && SPRITE_PACKS[SPECIES_SPRITE_MAP[idUpper]]) {
      return SPECIES_SPRITE_MAP[idUpper];
    }

    // 2. Cek folder yang persis sama dengan ID spesies (misal folder `sprites/greymon/`)
    if (SPRITE_PACKS[idLower]) return idLower;

    // 3. Cek spritePack eksplisit pada objek Digimon (bila bukan katalog standar)
    if (digimon.spritePack && SPRITE_PACKS[digimon.spritePack]) {
      return digimon.spritePack;
    }

    // 4. Cek spriteKey klasik (misal 'agumon')
    if (digimon.spriteKey && SPRITE_PACKS[digimon.spriteKey]) {
      return digimon.spriteKey;
    }

    // 5. Fallback otomatis berdasarkan stage evolusi (1..6)
    const stage = Number(digimon.stage || 0);
    if (STAGE_SPRITE_MAP[stage] && SPRITE_PACKS[STAGE_SPRITE_MAP[stage]]) {
      return STAGE_SPRITE_MAP[stage];
    }

    return DEFAULT_PACK_ID;
  }

  function isSpeciesUsingDedicatedPack(digimon) {
    if (!digimon) return false;
    const idUpper = String(typeof digimon === 'string' ? digimon : (digimon.id || '')).toUpperCase();
    const idLower = idUpper.toLowerCase();
    if (SPRITE_PACKS[idLower]) return true;
    const mapped = SPECIES_SPRITE_MAP[idUpper];
    if (!mapped || !SPRITE_PACKS[mapped]) return false;
    const isAgumonOwn = (idUpper === 'AGUMON' || idUpper === 'AGUMON_HAKASE');
    return isAgumonOwn || !['agu', 'agumon', 'agumon_adventure'].includes(mapped);
  }

  function resolveVariantStyleKey(digimon) {
    if (!digimon || typeof digimon === 'string') {
      const k = typeof digimon === 'string' ? VARIANT_STYLES[digimon.toUpperCase()] : null;
      return (k && RECOLOR_PRESETS[k]) ? k : 'NONE';
    }
    const idUpper = String(digimon.id || '').toUpperCase();
    // 1. Preset eksplisit dari manifest / Dev Sprite Studio
    if (VARIANT_STYLES[idUpper] && RECOLOR_PRESETS[VARIANT_STYLES[idUpper]]) {
      return VARIANT_STYLES[idUpper];
    }
    // 2. Jika spesies sudah punya folder sprite asli, selalu tampilkan warna aslinya tanpa filter otomatis
    if (isSpeciesUsingDedicatedPack(digimon)) return 'NONE';

    // 3. Auto-recolor cerdas opsional (hanya jika diaktifkan di Dev Studio untuk spesies tanpa sprite)
    if (!autoRecolorFallback) return 'NONE';

    if (digimon.category === 'SHADOW') return 'SHADOW';
    if (digimon.category === 'X_ANTIBODY') return 'X_CYAN';
    if (digimon.isArmor || digimon.category === 'ARMOR') return 'GOLD';

    const famPreset = {
      DRAGON: 'NONE',
      BEAST: 'SNOW',
      BIRD: 'CRIMSON',
      INSECT: 'GOLD',
      PLANT: 'TOXIC',
      AQUA: 'COSMIC',
      HOLY: 'HOLY',
      DARK: 'SHADOW',
      MECHA: 'X_CYAN',
      MUTANT: 'TOXIC',
      ANCIENT: 'GOLD',
      COSMIC: 'COSMIC'
    };
    return famPreset[digimon.family] || 'NONE';
  }

  function getVariantCssFilter(digimon, overrideKey = null) {
    const key = (overrideKey && RECOLOR_PRESETS[overrideKey]) ? overrideKey : resolveVariantStyleKey(digimon);
    const preset = RECOLOR_PRESETS[key];
    return (preset && preset.filter) || '';
  }

  function getSpritePack(digimon) {
    const packId = resolveSpritePackId(digimon);
    return SPRITE_PACKS[packId] || SPRITE_PACKS[DEFAULT_PACK_ID];
  }

  function getPoseListWithFallback(pack, stateKey) {
    const poses = (pack && pack.poses) || {};
    if (Array.isArray(poses[stateKey]) && poses[stateKey].length > 0) return poses[stateKey];
    if (stateKey === 'train' && Array.isArray(poses.attack) && poses.attack.length > 0) return poses.attack;
    if (stateKey === 'attack' && Array.isArray(poses.train) && poses.train.length > 0) return poses.train;
    if (stateKey === 'evolve' && Array.isArray(poses.happy) && poses.happy.length > 0) return poses.happy;
    if (stateKey === 'walk' && Array.isArray(poses.idle) && poses.idle.length > 0) return poses.idle;
    if (Array.isArray(poses.idle) && poses.idle.length > 0) return poses.idle;

    const defPack = SPRITE_PACKS[DEFAULT_PACK_ID];
    if (defPack && defPack.poses && Array.isArray(defPack.poses[stateKey]) && defPack.poses[stateKey].length > 0) {
      return defPack.poses[stateKey];
    }
    return [DEFAULT_SPRITE_PATH];
  }

  function pickLoadedFromPaths(paths, frameIdx) {
    if (!Array.isArray(paths) || paths.length === 0) return null;
    const primarySrc = paths[frameIdx % paths.length];
    const primaryRec = ensureImageLoaded(primarySrc);
    if (primaryRec && primaryRec.status === 'loaded') return primaryRec;
    for (let i = 0; i < paths.length; i++) {
      const rec = ensureImageLoaded(paths[i]);
      if (rec && rec.status === 'loaded') return rec;
    }
    return null;
  }

  function resolveDrawableFrame(digimon, rawState, nowMs, forcedPackId = null) {
    const stateKey = normalizeAnimState(rawState);
    const interval = ANIM_INTERVALS[stateKey] || ANIM_INTERVALS.idle;
    const frameIdx = Math.floor(Math.max(0, nowMs || 0) / interval);

    const pack = (forcedPackId && SPRITE_PACKS[forcedPackId]) ? SPRITE_PACKS[forcedPackId] : getSpritePack(digimon);
    const defPack = SPRITE_PACKS[DEFAULT_PACK_ID];
    // Lazy preload hanya pack Digimon yang benar-benar tampil di layar (ringan di HP!)
    if (pack) preloadPack(pack);

    const posePaths = getPoseListWithFallback(pack, stateKey);
    let rec = pickLoadedFromPaths(posePaths, frameIdx);
    if (rec) return { ...rec, pack, stateKey, isFallback: false };

    const idlePaths = getPoseListWithFallback(pack, 'idle');
    rec = pickLoadedFromPaths(idlePaths, frameIdx);
    if (rec) return { ...rec, pack, stateKey, isFallback: true };

    let packStillLoading = false;
    if (pack && pack.defaultFrame) {
      const dRec = ensureImageLoaded(pack.defaultFrame);
      if (dRec && dRec.status === 'loaded') return { ...dRec, pack, stateKey, isFallback: true };
      if (dRec && dRec.status === 'loading') packStillLoading = true;
    }
    if (!packStillLoading) {
      for (let i = 0; i < posePaths.length; i++) {
        const pr = imageCache.get(posePaths[i]);
        if (pr && pr.status === 'loading') { packStillLoading = true; break; }
      }
    }
    // Saat sprite asli Digimon sedang diunduh di jaringan HP, JANGAN tampilkan gambar Agumon!
    // Tampilkan efek hologram loading sebentar sampai gambar aslinya selesai termuat.
    if (packStillLoading && defPack && pack && pack !== defPack) {
      return { img: null, loading: true, pack, stateKey, isFallback: false };
    }

    if (defPack && defPack !== pack) {
      rec = pickLoadedFromPaths(getPoseListWithFallback(defPack, stateKey), frameIdx);
      if (rec) return { ...rec, pack: defPack, stateKey, isFallback: true };
    }

    const absDef = ensureImageLoaded(DEFAULT_SPRITE_PATH);
    if (absDef && absDef.status === 'loaded') {
      return { ...absDef, pack: defPack, stateKey, isFallback: true };
    }
    return null;
  }

  function getSpritePreviewUrl(digimon) {
    const pack = getSpritePack(digimon);
    const src = (pack && pack.defaultFrame) || DEFAULT_SPRITE_PATH;
    // Cek status cache bila sudah pernah dimuat, tanpa memicu preload 337 pack di memori
    const rec = imageCache.get(src);
    return (rec && rec.status === 'error') ? DEFAULT_SPRITE_PATH : src;
  }

  function attachSpritesToCatalog(catalog) {
    if (!catalog || !Array.isArray(catalog.LIST)) return;
    catalog.SPRITE_PACKS = SPRITE_PACKS;
    catalog.SPECIES_SPRITE_MAP = SPECIES_SPRITE_MAP;
    catalog.STAGE_SPRITE_MAP = STAGE_SPRITE_MAP;
    catalog.VARIANT_STYLES = VARIANT_STYLES;
    catalog.DEFAULT_SPRITE_PATH = DEFAULT_SPRITE_PATH;

    catalog.LIST.forEach((d) => {
      const packId = resolveSpritePackId(d);
      const pack = SPRITE_PACKS[packId] || SPRITE_PACKS[DEFAULT_PACK_ID];
      d.spritePack = pack.id;
      d.variantStyle = resolveVariantStyleKey(d);
      d.spriteAssets = {
        packId: pack.id,
        defaultFrame: pack.defaultFrame,
        shadow: pack.shadow,
        poses: pack.poses,
        attackFx: pack.attackFx
      };
    });
  }

  // ==========================================================================
  // 4. MANIFEST HOT-RELOAD, EXPORT & RUNTIME PACK (UNTUK DEV SPRITE STUDIO)
  // ==========================================================================
  function expandPackPaths(rawPack) {
    if (!rawPack) return rawPack;
    const folder = rawPack.folder || ('./sprites/' + rawPack.id);
    const prefix = folder.endsWith('/') ? folder : (folder + '/');
    const exp = (p) => {
      if (!p || typeof p !== 'string') return p;
      if (p.startsWith('./') || p.startsWith('http') || p.startsWith('blob:') || p.startsWith('data:')) return p;
      return prefix + p;
    };
    const expArr = (arr) => Array.isArray(arr) ? arr.map(exp) : [];
    const poses = {};
    Object.keys(rawPack.poses || {}).forEach((k) => { poses[k] = expArr(rawPack.poses[k]); });
    return {
      id: rawPack.id,
      label: rawPack.label || rawPack.id,
      folder,
      defaultFrame: exp(rawPack.defaultFrame),
      shadow: rawPack.shadow ? exp(rawPack.shadow) : null,
      curated: Boolean(rawPack.curated),
      poses,
      attackFx: expArr(rawPack.attackFx),
      allFrames: Array.isArray(rawPack.allFrames)
        ? rawPack.allFrames.map((f) => ({ ...f, src: exp(f.src) }))
        : []
    };
  }

  function applyManifest(manifestData) {
    const src = (manifestData && manifestData.packs) ? manifestData : BUILTIN_FALLBACK_MANIFEST;
    manifestVersion = Number(src.version || 1);
    autoRecolorFallback = src.autoRecolorFallback !== undefined ? Boolean(src.autoRecolorFallback) : true;

    const expandedPacks = {};
    const srcPacks = src.packs || BUILTIN_FALLBACK_MANIFEST.packs;
    Object.keys(srcPacks).forEach((k) => {
      expandedPacks[k] = expandPackPaths(srcPacks[k]);
    });

    replaceObjectContents(SPRITE_PACKS, expandedPacks);
    replaceObjectContents(SPECIES_SPRITE_MAP, cloneDeep(src.speciesMap || BUILTIN_FALLBACK_MANIFEST.speciesMap));
    replaceObjectContents(STAGE_SPRITE_MAP, cloneDeep(src.stageMap || BUILTIN_FALLBACK_MANIFEST.stageMap));
    replaceObjectContents(VARIANT_STYLES, cloneDeep(src.variantStyles || BUILTIN_FALLBACK_MANIFEST.variantStyles));

    DEFAULT_PACK_ID = (src.defaultPackId && SPRITE_PACKS[src.defaultPackId])
      ? src.defaultPackId
      : (SPRITE_PACKS.agumon ? 'agumon' : Object.keys(SPRITE_PACKS)[0] || 'agumon');
    DEFAULT_SPRITE_PATH = (SPRITE_PACKS[DEFAULT_PACK_ID] && SPRITE_PACKS[DEFAULT_PACK_ID].defaultFrame)
      || './sprites/agumon/agumon_3.png';

    preloadedPacks.clear();
    filteredCanvasCache.clear();
    if (root.DIGI_CATALOG) attachSpritesToCatalog(root.DIGI_CATALOG);
    if (typeof window !== 'undefined') ensureImageLoaded(DEFAULT_SPRITE_PATH);
  }

  function compactPackForExport(p) {
    const folder = p.folder || ('./sprites/' + p.id);
    const prefix = folder.endsWith('/') ? folder : (folder + '/');
    const strip = (s) => (typeof s === 'string' && s.startsWith(prefix)) ? s.slice(prefix.length) : s;
    const stripArr = (arr) => Array.isArray(arr) ? arr.map(strip) : [];
    const poses = {};
    Object.keys(p.poses || {}).forEach((k) => { poses[k] = stripArr(p.poses[k]); });
    return {
      id: p.id,
      label: p.label,
      folder,
      defaultFrame: strip(p.defaultFrame),
      shadow: p.shadow ? strip(p.shadow) : null,
      curated: Boolean(p.curated),
      poses,
      attackFx: stripArr(p.attackFx)
    };
  }

  function exportManifestObject() {
    // Hanya ekspor data runtime ringkas & kompak (tanpa prefix berulang & tanpa allFrames)
    const cleanPacks = {};
    Object.keys(SPRITE_PACKS).forEach((id) => {
      const p = SPRITE_PACKS[id];
      if (!p || p.isRuntimeTemp) return;
      cleanPacks[id] = compactPackForExport(p);
    });
    return {
      version: manifestVersion,
      compact: 1,
      updatedAt: new Date().toISOString(),
      defaultPackId: DEFAULT_PACK_ID,
      autoRecolorFallback,
      packs: cleanPacks,
      speciesMap: cloneDeep(SPECIES_SPRITE_MAP),
      stageMap: cloneDeep(STAGE_SPRITE_MAP),
      variantStyles: cloneDeep(VARIANT_STYLES)
    };
  }

  function serializeManifestToJS() {
    const obj = exportManifestObject();
    return `/**
 * DIGI-PULSE D3 PRO — LIGHTWEIGHT SPRITE MANIFEST (MOBILE-OPTIMIZED)
 * Dihasilkan oleh Dev Sprite Studio / Auto-Scanner (tools/scan_sprites.js).
 */
(function(root){'use strict';var M=${JSON.stringify(obj)};if(typeof module!=='undefined'&&module.exports){module.exports=M;}else{root.DIGI_SPRITE_MANIFEST=M;}})(typeof window!=='undefined'?window:globalThis);
`;
  }

  function registerSpritePack(packId, config, speciesIds = []) {
    if (!packId || !config) return;
    const id = String(packId).toLowerCase();
    SPRITE_PACKS[id] = {
      id,
      label: config.label || id,
      folder: config.folder || ('./sprites/' + id),
      defaultFrame: config.defaultFrame || DEFAULT_SPRITE_PATH,
      shadow: config.shadow || (SPRITE_PACKS[DEFAULT_PACK_ID] && SPRITE_PACKS[DEFAULT_PACK_ID].shadow) || null,
      curated: Boolean(config.curated !== false),
      poses: config.poses || {},
      attackFx: config.attackFx || [],
      allFrames: config.allFrames || [],
      isRuntimeTemp: Boolean(config.isRuntimeTemp)
    };
    speciesIds.forEach((spId) => {
      SPECIES_SPRITE_MAP[String(spId).toUpperCase()] = id;
    });
    preloadPack(SPRITE_PACKS[id]);
    if (root.DIGI_CATALOG) attachSpritesToCatalog(root.DIGI_CATALOG);
  }

  function setAutoRecolorFallback(enabled) {
    autoRecolorFallback = Boolean(enabled);
    if (root.DIGI_CATALOG) attachSpritesToCatalog(root.DIGI_CATALOG);
  }

  function getAutoRecolorFallback() {
    return autoRecolorFallback;
  }

  // ==========================================================================
  // 5. RENDERING PIXEL TAJAM & SKALA KELIPATAN GENAP PADA <canvas>
  // ==========================================================================
  function disableSmoothing(ctx) {
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    if ('webkitImageSmoothingEnabled' in ctx) ctx.webkitImageSmoothingEnabled = false;
    if ('mozImageSmoothingEnabled' in ctx) ctx.mozImageSmoothingEnabled = false;
    if ('msImageSmoothingEnabled' in ctx) ctx.msImageSmoothingEnabled = false;
  }

  function computeEvenPixelScale(naturalW, naturalH, options = {}) {
    const w = Math.max(1, naturalW || 32);
    const h = Math.max(1, naturalH || 32);
    const maxDim = Math.max(w, h);
    const compact = Boolean(options.compact);
    const maxWidth = options.maxWidth || (compact ? 68 : 220);
    const maxHeight = options.maxHeight || (compact ? 68 : 185);

    if (compact) {
      if (maxDim <= 28) return 2;
      if (maxDim <= 68) return 1;
      return Math.min(maxWidth / w, maxHeight / h);
    }

    // Skala kelipatan genap untuk sprite piksel klasik & sedang (<= 90px):
    // - <= 24px -> 4x (mis. 16x16 -> 64x64 px)
    // - <= 90px -> 2x (mis. 43x47 -> 86x94 px, 61x65 -> 122x130 px)
    // - 91..185px (sprite boss/mega besar) -> 1x piksel tajam 1:1
    // - > 185px (sprite sangat besar mis. 258px/996px) -> fit proporsional tajam
    let scale = maxDim <= 24 ? 4 : (maxDim <= 90 ? 2 : 1);

    if (w * scale > maxWidth || h * scale > maxHeight) {
      while (scale > 2 && (w * scale > maxWidth || h * scale > maxHeight)) scale -= 2;
      if (scale === 2 && (w * scale > maxWidth || h * scale > maxHeight) && (options.allowScaleOne || maxDim > 90)) {
        scale = 1;
      }
      if (w * scale > maxWidth || h * scale > maxHeight) {
        scale = Math.min(maxWidth / w, maxHeight / h);
      }
    }
    return scale;
  }

  function buildTintedSpriteCanvas(img, tintColor) {
    if (typeof document === 'undefined' || !img || !img.naturalWidth) return null;
    try {
      if (!tintCanvas) {
        tintCanvas = document.createElement('canvas');
        tintCtx = tintCanvas.getContext('2d');
      }
      if (tintCanvas.width !== img.naturalWidth || tintCanvas.height !== img.naturalHeight) {
        tintCanvas.width = img.naturalWidth;
        tintCanvas.height = img.naturalHeight;
      }
      disableSmoothing(tintCtx);
      tintCtx.globalCompositeOperation = 'source-over';
      tintCtx.clearRect(0, 0, tintCanvas.width, tintCanvas.height);
      tintCtx.drawImage(img, 0, 0);
      tintCtx.globalCompositeOperation = 'source-in';
      tintCtx.fillStyle = tintColor;
      tintCtx.fillRect(0, 0, tintCanvas.width, tintCanvas.height);
      tintCtx.globalCompositeOperation = 'source-over';
      return tintCanvas;
    } catch (_) {
      return null;
    }
  }

  function drawStageAura(ctx, digimon, cx, cy, nowMs) {
    if (!digimon) return;
    const stage = digimon.stage || 1;
    const isRare = digimon.rarity === 'LEGENDARY' || digimon.rarity === 'MYTHIC';
    const isSpecialCat = digimon.category === 'X_ANTIBODY' || digimon.category === 'SHADOW' || digimon.category === 'JOGRESS';
    if (stage < 4 && !isRare && !isSpecialCat) return;

    const pal = digimon.palette || ['#38bdf8', '#fde047', '#ffffff'];
    const auraColor = digimon.category === 'X_ANTIBODY'
      ? '#22d3ee'
      : (digimon.category === 'SHADOW'
        ? '#a855f7'
        : (digimon.rarity === 'MYTHIC' ? '#fb7185' : (stage >= 5 ? '#facc15' : pal[0])));

    const t = (nowMs || 0) / 1000;
    const pulse = Math.round(Math.sin(t * 4) * 4);
    const radius = (stage >= 5 ? 64 : 52) + pulse;

    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = auraColor;
    ctx.beginPath();
    ctx.arc(Math.round(cx), Math.round(cy), radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 4; i++) {
      const a = t * 2.2 + (i * Math.PI) / 2;
      const px = Math.round(cx + Math.cos(a) * (radius - 6));
      const py = Math.round(cy + Math.sin(a) * (radius * 0.45));
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : auraColor;
      ctx.fillRect(px - 2, py - 2, 4, 4);
    }
    ctx.restore();
  }

  function drawPixelSprite(ctx, digimon, footX, footY, options = {}) {
    if (!ctx) return false;
    const {
      animState = 'idle',
      nowMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()),
      flipX = false,
      compact = false,
      hopOffsetPx = 0,
      maxWidth = 0,
      maxHeight = 0,
      allowScaleOne = false,
      showShadow = true,
      showAura = true,
      hitFlash = false,
      tintColor = null,
      silhouette = false,
      forcedPackId = null,
      recolorOverride = null
    } = options;

    const frame = resolveDrawableFrame(digimon, animState, nowMs, forcedPackId);
    if (!frame) return false;
    // Efek hologram digital tipis saat sprite PNG asli sedang diunduh (tanpa menipu user dengan gambar Agumon!)
    if (frame.loading || !frame.img) {
      const pulse = 0.45 + 0.35 * Math.sin((nowMs || 0) * 0.01);
      const r = compact ? 14 : 26;
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
      ctx.fillStyle = `rgba(14, 165, 233, ${(pulse * 0.28).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(Math.round(footX), Math.round(footY - r), r, Math.round(r * 1.15), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    const img = frame.img;
    const scale = computeEvenPixelScale(img.naturalWidth, img.naturalHeight, {
      compact, maxWidth, maxHeight, allowScaleOne
    });

    const drawW = Math.max(1, Math.round(img.naturalWidth * scale));
    const drawH = Math.max(1, Math.round(img.naturalHeight * scale));
    const anchorX = Math.round(footX);
    const groundY = Math.round(footY);
    const spriteFootY = Math.round(groundY + hopOffsetPx);

    ctx.save();
    disableSmoothing(ctx);

    // 1. Bayangan piksel asli dari folder sprites (*_shadow_1.png)
    if (showShadow && !silhouette && frame.pack && frame.pack.shadow) {
      const shRec = ensureImageLoaded(frame.pack.shadow);
      if (shRec && shRec.status === 'loaded' && shRec.img.naturalWidth > 0) {
        const shScale = compact ? 1 : (hopOffsetPx < -18 ? 1 : 2);
        const sw = shRec.img.naturalWidth * shScale;
        const sh = shRec.img.naturalHeight * shScale;
        ctx.save();
        ctx.globalAlpha = hopOffsetPx < -12 ? 0.42 : 0.68;
        ctx.drawImage(shRec.img, Math.round(anchorX - sw / 2), Math.round(groundY - Math.floor(sh / 2)), sw, sh);
        ctx.restore();
      }
    }

    // 2. Aura evolusi tahap tinggi
    if (showAura && !silhouette && !hitFlash) {
      drawStageAura(ctx, digimon, anchorX, spriteFootY - Math.round(drawH * 0.5), nowMs);
    }

    // 3. Tentukan sumber gambar & Auto-Recolor dari offscreen cache (BEBAS lag ctx.filter di 60fps!)
    let sourceImg = img;
    if (silhouette) {
      sourceImg = buildTintedSpriteCanvas(img, '#1e293b') || img;
    } else if (hitFlash || tintColor) {
      sourceImg = buildTintedSpriteCanvas(img, tintColor || '#ffffff') || img;
    } else {
      const cssFilter = getVariantCssFilter(digimon, recolorOverride);
      if (cssFilter) {
        sourceImg = getFilteredSpriteCanvas(img, frame.src, cssFilter);
      }
    }

    // 4. Gambar sprite tajam dengan kelipatan genap (tanpa ctx.filter per-frame!)
    ctx.save();
    disableSmoothing(ctx);
    const drawX = Math.round(anchorX - drawW / 2);
    const drawY = Math.round(spriteFootY - drawH);

    if (flipX) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(sourceImg, Math.round(-drawW / 2), drawY, drawW, drawH);
    } else {
      ctx.drawImage(sourceImg, drawX, drawY, drawW, drawH);
    }
    ctx.restore();

    ctx.restore();
    return true;
  }

  function drawAttackEffectSprite(ctx, digimon, cx, cy, options = {}) {
    if (!ctx) return false;
    const {
      nowMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()),
      flipX = false
    } = options;

    const pack = getSpritePack(digimon);
    const fxList = (pack && Array.isArray(pack.attackFx) && pack.attackFx.length > 0)
      ? pack.attackFx
      : (SPRITE_PACKS[DEFAULT_PACK_ID] && SPRITE_PACKS[DEFAULT_PACK_ID].attackFx) || [];

    const frameIdx = Math.floor(Math.max(0, nowMs) / ANIM_INTERVALS.attackFx);
    const rec = pickLoadedFromPaths(fxList, frameIdx);
    if (!rec || !rec.img) return false;

    const img = rec.img;
    const scale = computeEvenPixelScale(img.naturalWidth, img.naturalHeight, { compact: false });
    const drawW = Math.max(1, Math.round(img.naturalWidth * scale));
    const drawH = Math.max(1, Math.round(img.naturalHeight * scale));
    const px = Math.round(cx);
    const py = Math.round(cy);

    ctx.save();
    disableSmoothing(ctx);
    const cssFilter = getVariantCssFilter(digimon);
    const fxImg = cssFilter ? getFilteredSpriteCanvas(img, rec.src, cssFilter) : img;
    if (flipX) {
      ctx.translate(px, py);
      ctx.scale(-1, 1);
      ctx.drawImage(fxImg, Math.round(-drawW / 2), Math.round(-drawH / 2), drawW, drawH);
    } else {
      ctx.drawImage(fxImg, Math.round(px - drawW / 2), Math.round(py - drawH / 2), drawW, drawH);
    }
    ctx.restore();
    return true;
  }

  // Muat manifest awal (dari js/sprite_manifest.js bila ada, atau fallback bawaan)
  const initialManifest = (typeof module !== 'undefined' && module.exports && !root.DIGI_SPRITE_MANIFEST)
    ? (() => { try { return require('./sprite_manifest.js'); } catch (_) { return BUILTIN_FALLBACK_MANIFEST; } })()
    : (root.DIGI_SPRITE_MANIFEST || BUILTIN_FALLBACK_MANIFEST);
  applyManifest(initialManifest);

  const exported = {
    ANIM_INTERVALS,
    RECOLOR_PRESETS,
    get DEFAULT_PACK_ID() { return DEFAULT_PACK_ID; },
    get DEFAULT_SPRITE_PATH() { return DEFAULT_SPRITE_PATH; },
    SPRITE_PACKS,
    SPECIES_SPRITE_MAP,
    STAGE_SPRITE_MAP,
    VARIANT_STYLES,
    normalizeAnimState,
    resolveSpritePackId,
    isSpeciesUsingDedicatedPack,
    resolveVariantStyleKey,
    getVariantCssFilter,
    getSpritePack,
    resolveDrawableFrame,
    getSpritePreviewUrl,
    handleImgError,
    getEmergencyDataUrl,
    attachSpritesToCatalog,
    applyManifest,
    exportManifestObject,
    serializeManifestToJS,
    registerSpritePack,
    setAutoRecolorFallback,
    getAutoRecolorFallback,
    preloadAllSprites,
    disableSmoothing,
    computeEvenPixelScale,
    drawPixelSprite,
    drawAttackEffectSprite
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.DIGI_SPRITE_ASSETS = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
