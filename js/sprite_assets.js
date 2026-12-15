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
      KOROMON: 'agu', TOYAGUMON: 'agu', AGUMON_HAKASE: 'agu',
      AGUMON: 'agumon', BLACKAGUMON: 'agumon', SNOWAGUMON: 'agumon',
      AGUMON_X: 'agumon_adventure', GREYMON: 'agumon_adventure',
      METALGREYMON: 'agumon_adventure', WARGREYMON: 'agumon_adventure', OMNIMON: 'agumon_adventure'
    },
    stageMap: { 1: 'agu', 2: 'agumon', 3: 'agumon_adventure', 4: 'agumon_adventure', 5: 'agumon_adventure', 6: 'agumon_adventure' },
    variantStyles: { BLACKAGUMON: 'BLACK', SNOWAGUMON: 'SNOW', AGUMON_X: 'X_CYAN', BLACKGREYMON: 'BLACK', BLACKWARGREYMON: 'BLACK', OMNIMON_ZWART: 'SHADOW' }
  };

  // State manifest aktif (mutable agar Dev Sprite Studio bisa live hot-reload!)
  let manifestVersion = 1;
  let DEFAULT_PACK_ID = 'agumon';
  let DEFAULT_SPRITE_PATH = './sprites/agumon/agumon_3.png';
  let autoRecolorFallback = true;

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
  // 2. IMAGE CACHE, PRELOADER & FALLBACK ANTI BROKEN IMAGE
  // ==========================================================================
  const imageCache = new Map();
  let emergencyDataUrl = null;
  let tintCanvas = null;
  let tintCtx = null;

  function ensureImageLoaded(src) {
    if (!src || typeof Image === 'undefined') return null;
    if (imageCache.has(src)) return imageCache.get(src);

    const record = { img: new Image(), status: 'loading', src };
    record.img.decoding = 'async';
    record.img.onload = () => {
      record.status = (record.img.naturalWidth > 0 && record.img.naturalHeight > 0) ? 'loaded' : 'error';
    };
    record.img.onerror = () => {
      record.status = 'error';
    };
    record.img.src = src;
    imageCache.set(src, record);
    return record;
  }

  function preloadPack(pack) {
    if (!pack) return;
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

  function preloadAllSprites() {
    ensureImageLoaded(DEFAULT_SPRITE_PATH);
    Object.keys(SPRITE_PACKS).forEach((id) => preloadPack(SPRITE_PACKS[id]));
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
    if (step !== '1') {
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
    // Dianggap dedicated apabila tidak sekadar fallback ke 3 pack generik Agumon,
    // atau memang spesies garis Agumon/Koromon itu sendiri
    const isAgumonLine = /AGUMON|KOROMON|GREYMON|OMNIMON/.test(idUpper);
    return isAgumonLine || !['agu', 'agumon', 'agumon_adventure'].includes(mapped);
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
    // 2. Auto-recolor cerdas untuk varian / fallback spesies (jika diaktifkan)
    if (!autoRecolorFallback) return 'NONE';

    if (digimon.category === 'SHADOW') return 'SHADOW';
    if (digimon.category === 'X_ANTIBODY') return 'X_CYAN';
    if (digimon.isArmor || digimon.category === 'ARMOR') return 'GOLD';

    // Jika spesies sudah punya folder sprite khusus, tampilkan warna aslinya tanpa filter otomatis
    if (isSpeciesUsingDedicatedPack(digimon)) return 'NONE';

    // Untuk 2.048 spesies lain yang memakai sprite fallback, beri warna khas keluarganya agar variatif!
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

    let rec = pickLoadedFromPaths(getPoseListWithFallback(pack, stateKey), frameIdx);
    if (rec) return { ...rec, pack, stateKey, isFallback: false };

    rec = pickLoadedFromPaths(getPoseListWithFallback(pack, 'idle'), frameIdx);
    if (rec) return { ...rec, pack, stateKey, isFallback: true };

    if (pack && pack.defaultFrame) {
      const dRec = ensureImageLoaded(pack.defaultFrame);
      if (dRec && dRec.status === 'loaded') return { ...dRec, pack, stateKey, isFallback: true };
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
    const rec = ensureImageLoaded(src);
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
  function applyManifest(manifestData) {
    const src = (manifestData && manifestData.packs) ? manifestData : BUILTIN_FALLBACK_MANIFEST;
    manifestVersion = Number(src.version || 1);
    autoRecolorFallback = src.autoRecolorFallback !== undefined ? Boolean(src.autoRecolorFallback) : true;

    replaceObjectContents(SPRITE_PACKS, cloneDeep(src.packs || BUILTIN_FALLBACK_MANIFEST.packs));
    replaceObjectContents(SPECIES_SPRITE_MAP, cloneDeep(src.speciesMap || BUILTIN_FALLBACK_MANIFEST.speciesMap));
    replaceObjectContents(STAGE_SPRITE_MAP, cloneDeep(src.stageMap || BUILTIN_FALLBACK_MANIFEST.stageMap));
    replaceObjectContents(VARIANT_STYLES, cloneDeep(src.variantStyles || BUILTIN_FALLBACK_MANIFEST.variantStyles));

    DEFAULT_PACK_ID = (src.defaultPackId && SPRITE_PACKS[src.defaultPackId])
      ? src.defaultPackId
      : (SPRITE_PACKS.agumon ? 'agumon' : Object.keys(SPRITE_PACKS)[0] || 'agumon');
    DEFAULT_SPRITE_PATH = (SPRITE_PACKS[DEFAULT_PACK_ID] && SPRITE_PACKS[DEFAULT_PACK_ID].defaultFrame)
      || './sprites/agumon/agumon_3.png';

    if (root.DIGI_CATALOG) attachSpritesToCatalog(root.DIGI_CATALOG);
    if (typeof window !== 'undefined') preloadAllSprites();
  }

  function exportManifestObject() {
    // Hanya ekspor pack permanen (bukan blob runtime test sementara)
    const cleanPacks = {};
    Object.keys(SPRITE_PACKS).forEach((id) => {
      const p = SPRITE_PACKS[id];
      if (!p || p.isRuntimeTemp) return;
      cleanPacks[id] = cloneDeep(p);
    });
    return {
      version: manifestVersion,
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
 * ============================================================================
 * DIGI-PULSE D3 PRO ULTIMATE — SPRITE MANIFEST (AUTO-GENERATED & DEV STUDIO)
 * ============================================================================
 * Dihasilkan oleh Dev Sprite Studio / Auto-Scanner (\`tools/scan_sprites.js\`).
 */
(function (root) {
  'use strict';

  const MANIFEST = ${JSON.stringify(obj, null, 2)};

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MANIFEST;
  } else {
    root.DIGI_SPRITE_MANIFEST = MANIFEST;
  }
})(typeof window !== 'undefined' ? window : globalThis);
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
    const maxWidth = options.maxWidth || 0;
    const maxHeight = options.maxHeight || 0;

    if (compact) return maxDim <= 28 ? 2 : 1;

    let scale = maxDim <= 24 ? 4 : 2;
    if (maxWidth > 0 && w * scale > maxWidth) {
      while (scale > 2 && w * scale > maxWidth) scale -= 2;
      if (w * scale > maxWidth && options.allowScaleOne) scale = 1;
    }
    if (maxHeight > 0 && h * scale > maxHeight) {
      while (scale > 2 && h * scale > maxHeight) scale -= 2;
      if (h * scale > maxHeight && options.allowScaleOne) scale = 1;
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
    if (!frame || !frame.img) return false;

    const img = frame.img;
    const scale = computeEvenPixelScale(img.naturalWidth, img.naturalHeight, {
      compact, maxWidth, maxHeight, allowScaleOne
    });

    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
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

    // 3. Tentukan sumber gambar & Auto-Recolor filter
    let sourceImg = img;
    let cssFilter = '';
    if (silhouette) {
      sourceImg = buildTintedSpriteCanvas(img, '#1e293b') || img;
    } else if (hitFlash || tintColor) {
      sourceImg = buildTintedSpriteCanvas(img, tintColor || '#ffffff') || img;
    } else {
      cssFilter = getVariantCssFilter(digimon, recolorOverride);
    }

    // 4. Gambar sprite tajam dengan kelipatan genap & recolor opsional
    ctx.save();
    disableSmoothing(ctx);
    if (cssFilter && 'filter' in ctx) {
      ctx.filter = cssFilter;
    }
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
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const px = Math.round(cx);
    const py = Math.round(cy);

    ctx.save();
    disableSmoothing(ctx);
    const cssFilter = getVariantCssFilter(digimon);
    if (cssFilter && 'filter' in ctx) ctx.filter = cssFilter;
    if (flipX) {
      ctx.translate(px, py);
      ctx.scale(-1, 1);
      ctx.drawImage(img, Math.round(-drawW / 2), Math.round(-drawH / 2), drawW, drawH);
    } else {
      ctx.drawImage(img, Math.round(px - drawW / 2), Math.round(py - drawH / 2), drawW, drawH);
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
