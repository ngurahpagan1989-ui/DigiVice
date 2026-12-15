/**
 * ============================================================================
 * DIGI-PULSE D3 PRO ULTIMATE — PIXEL SPRITE ASSET LOADER & ANIMATION ENGINE
 * ============================================================================
 * Memetakan seluruh aset gambar PNG di folder `sprites/` (`agu`, `agumon`,
 * `agumon_adventure`) ke struktur data Digimon (spesies & stage/evolusi) serta
 * state animasi (`idle`, `walk`, `eat`, `train`, `attack`, `happy`, `evolve`,
 * `sleep`, `hurt`) dengan:
 *  - Rendering piksel tajam (`ctx.imageSmoothingEnabled = false`)
 *  - Skala kelipatan genap dari resolusi asli sprite agar tidak blur/gepeng
 *  - Loop animasi `idle` berbasis waktu nyata setiap 450ms (rentang 400–500ms)
 *  - Transisi otomatis saat makan, latihan, bertarung, tidur, senang & evolusi
 *  - Fallback berlapis otomatis ke sprite default agar bebas broken image
 */
(function (root) {
  'use strict';

  // ==========================================================================
  // 1. KONFIGURASI INTERVAL ANIMASI (MILIDETIK NYATA)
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

  // ==========================================================================
  // 2. PEMETAAN ASET FOLDER `sprites/` BERDASARKAN FILE AKTUAL
  // ==========================================================================
  const DEFAULT_PACK_ID = 'agumon';
  const DEFAULT_SPRITE_PATH = './sprites/agumon/agumon_3.png';

  const SPRITE_PACKS = {
    // Folder: sprites/agu/ (Agumon Hakase / Baby-Scholar — 21 pose + 1 attack + 1 shadow)
    agu: {
      id: 'agu',
      label: 'Agumon Hakase',
      folder: './sprites/agu',
      defaultFrame: './sprites/agu/agu_3.png',
      shadow: './sprites/agu/agu_shadow_1.png',
      poses: {
        idle: [
          './sprites/agu/agu_3.png',
          './sprites/agu/agu_5.png',
          './sprites/agu/agu_10.png',
          './sprites/agu/agu_7.png'
        ],
        walk: [
          './sprites/agu/agu_3.png',
          './sprites/agu/agu_11.png',
          './sprites/agu/agu_16.png',
          './sprites/agu/agu_17.png'
        ],
        eat: [
          './sprites/agu/agu_3.png',
          './sprites/agu/agu_1.png',
          './sprites/agu/agu_9.png',
          './sprites/agu/agu_15.png'
        ],
        train: [
          './sprites/agu/agu_4.png',
          './sprites/agu/agu_8.png',
          './sprites/agu/agu_13.png',
          './sprites/agu/agu_18.png'
        ],
        attack: [
          './sprites/agu/agu_8.png',
          './sprites/agu/agu_13.png',
          './sprites/agu/agu_18.png',
          './sprites/agu/agu_19.png'
        ],
        happy: [
          './sprites/agu/agu_4.png',
          './sprites/agu/agu_14.png',
          './sprites/agu/agu_12.png',
          './sprites/agu/agu_4.png'
        ],
        evolve: [
          './sprites/agu/agu_4.png',
          './sprites/agu/agu_14.png',
          './sprites/agu/agu_18.png',
          './sprites/agu/agu_14.png'
        ],
        sleep: [
          './sprites/agu/agu_6.png',
          './sprites/agu/agu_12.png'
        ],
        hurt: [
          './sprites/agu/agu_20.png',
          './sprites/agu/agu_21.png'
        ]
      },
      attackFx: [
        './sprites/agu/agu_attack_1.png'
      ]
    },

    // Folder: sprites/agumon/ (Agumon Classic — 26 pose + 12 attack + 1 shadow)
    agumon: {
      id: 'agumon',
      label: 'Agumon',
      folder: './sprites/agumon',
      defaultFrame: './sprites/agumon/agumon_3.png',
      shadow: './sprites/agumon/agumon_shadow_1.png',
      poses: {
        idle: [
          './sprites/agumon/agumon_3.png',
          './sprites/agumon/agumon_5.png',
          './sprites/agumon/agumon_6.png',
          './sprites/agumon/agumon_13.png'
        ],
        walk: [
          './sprites/agumon/agumon_2.png',
          './sprites/agumon/agumon_7.png',
          './sprites/agumon/agumon_19.png',
          './sprites/agumon/agumon_6.png'
        ],
        eat: [
          './sprites/agumon/agumon_2.png',
          './sprites/agumon/agumon_14.png',
          './sprites/agumon/agumon_20.png',
          './sprites/agumon/agumon_21.png'
        ],
        train: [
          './sprites/agumon/agumon_9.png',
          './sprites/agumon/agumon_11.png',
          './sprites/agumon/agumon_12.png',
          './sprites/agumon/agumon_18.png'
        ],
        attack: [
          './sprites/agumon/agumon_12.png',
          './sprites/agumon/agumon_18.png',
          './sprites/agumon/agumon_20.png',
          './sprites/agumon/agumon_14.png'
        ],
        happy: [
          './sprites/agumon/agumon_15.png',
          './sprites/agumon/agumon_24.png',
          './sprites/agumon/agumon_8.png',
          './sprites/agumon/agumon_25.png'
        ],
        evolve: [
          './sprites/agumon/agumon_9.png',
          './sprites/agumon/agumon_8.png',
          './sprites/agumon/agumon_24.png',
          './sprites/agumon/agumon_25.png'
        ],
        sleep: [
          './sprites/agumon/agumon_10.png',
          './sprites/agumon/agumon_16.png'
        ],
        hurt: [
          './sprites/agumon/agumon_22.png',
          './sprites/agumon/agumon_26.png'
        ]
      },
      attackFx: [
        './sprites/agumon/agumon_attack_6.png',
        './sprites/agumon/agumon_attack_2.png',
        './sprites/agumon/agumon_attack_4.png',
        './sprites/agumon/agumon_attack_5.png',
        './sprites/agumon/agumon_attack_1.png'
      ]
    },

    // Folder: sprites/agumon_adventure/ (Agumon Adventure — 27 pose + 7 attack + 1 shadow)
    agumon_adventure: {
      id: 'agumon_adventure',
      label: 'Agumon Adventure',
      folder: './sprites/agumon_adventure',
      defaultFrame: './sprites/agumon_adventure/agumon_adventure_5.png',
      shadow: './sprites/agumon_adventure/agumon_adventure_shadow_1.png',
      poses: {
        idle: [
          './sprites/agumon_adventure/agumon_adventure_5.png',
          './sprites/agumon_adventure/agumon_adventure_9.png',
          './sprites/agumon_adventure/agumon_adventure_12.png',
          './sprites/agumon_adventure/agumon_adventure_20.png'
        ],
        walk: [
          './sprites/agumon_adventure/agumon_adventure_5.png',
          './sprites/agumon_adventure/agumon_adventure_10.png',
          './sprites/agumon_adventure/agumon_adventure_24.png',
          './sprites/agumon_adventure/agumon_adventure_27.png'
        ],
        eat: [
          './sprites/agumon_adventure/agumon_adventure_13.png',
          './sprites/agumon_adventure/agumon_adventure_14.png',
          './sprites/agumon_adventure/agumon_adventure_10.png',
          './sprites/agumon_adventure/agumon_adventure_14.png'
        ],
        train: [
          './sprites/agumon_adventure/agumon_adventure_1.png',
          './sprites/agumon_adventure/agumon_adventure_6.png',
          './sprites/agumon_adventure/agumon_adventure_10.png',
          './sprites/agumon_adventure/agumon_adventure_14.png'
        ],
        attack: [
          './sprites/agumon_adventure/agumon_adventure_6.png',
          './sprites/agumon_adventure/agumon_adventure_14.png',
          './sprites/agumon_adventure/agumon_adventure_10.png',
          './sprites/agumon_adventure/agumon_adventure_11.png'
        ],
        happy: [
          './sprites/agumon_adventure/agumon_adventure_4.png',
          './sprites/agumon_adventure/agumon_adventure_8.png',
          './sprites/agumon_adventure/agumon_adventure_23.png',
          './sprites/agumon_adventure/agumon_adventure_26.png'
        ],
        evolve: [
          './sprites/agumon_adventure/agumon_adventure_1.png',
          './sprites/agumon_adventure/agumon_adventure_6.png',
          './sprites/agumon_adventure/agumon_adventure_2.png',
          './sprites/agumon_adventure/agumon_adventure_23.png'
        ],
        sleep: [
          './sprites/agumon_adventure/agumon_adventure_3.png',
          './sprites/agumon_adventure/agumon_adventure_7.png'
        ],
        hurt: [
          './sprites/agumon_adventure/agumon_adventure_15.png',
          './sprites/agumon_adventure/agumon_adventure_25.png'
        ]
      },
      attackFx: [
        './sprites/agumon_adventure/agumon_adventure_attack_3.png',
        './sprites/agumon_adventure/agumon_adventure_attack_4.png',
        './sprites/agumon_adventure/agumon_adventure_attack_6.png',
        './sprites/agumon_adventure/agumon_adventure_attack_7.png'
      ]
    }
  };

  // Pemetaan eksplisit spesies Digimon -> paket sprite yang tersedia
  const SPECIES_SPRITE_MAP = {
    KOROMON: 'agu',
    TOYAGUMON: 'agu',
    AGUMON_HAKASE: 'agu',
    AGUMON: 'agumon',
    BLACKAGUMON: 'agumon',
    SNOWAGUMON: 'agumon',
    AGUMON_X: 'agumon_adventure',
    AGUMON_ADVENTURE: 'agumon_adventure',
    GREYMON: 'agumon_adventure',
    GEOGREYMON: 'agumon_adventure',
    BLACKGREYMON: 'agumon_adventure',
    METALGREYMON: 'agumon_adventure',
    METALGREYMON_V: 'agumon_adventure',
    RIZEGREYMON: 'agumon_adventure',
    SKULLGREYMON: 'agumon_adventure',
    WARGREYMON: 'agumon_adventure',
    WARGREYMON_X: 'agumon_adventure',
    BLACKWARGREYMON: 'agumon_adventure',
    SHINEGREYMON: 'agumon_adventure',
    BLITZGREYMON: 'agumon_adventure',
    OMNIMON: 'agumon_adventure',
    OMNIMON_ZWART: 'agumon_adventure',
    OMNIMON_MERCIFUL: 'agumon_adventure'
  };

  // Pemetaan fallback berdasarkan tahap evolusi (Stage 1..6)
  // Memastikan evolusi selalu punya animasi valid meskipun file spesies barunya belum dibuat
  const STAGE_SPRITE_MAP = {
    1: 'agu',              // Stage 1: Baby / In-Training
    2: 'agumon',           // Stage 2: Rookie
    3: 'agumon_adventure', // Stage 3: Champion
    4: 'agumon_adventure', // Stage 4: Ultimate
    5: 'agumon_adventure', // Stage 5: Mega
    6: 'agumon_adventure'  // Stage 6: Ultra
  };

  // ==========================================================================
  // 3. IMAGE CACHE, PRELOADER & FALLBACK ANTI BROKEN IMAGE
  // ==========================================================================
  const imageCache = new Map(); // src -> { img, status: 'loading'|'loaded'|'error', src }
  let emergencyDataUrl = null;
  let tintCanvas = null;
  let tintCtx = null;

  function ensureImageLoaded(src) {
    if (!src || typeof Image === 'undefined') return null;
    if (imageCache.has(src)) return imageCache.get(src);

    const record = { img: new Image(), status: 'loading', src };
    record.img.decoding = 'async';
    record.img.onload = () => {
      if (record.img.naturalWidth > 0 && record.img.naturalHeight > 0) {
        record.status = 'loaded';
      } else {
        record.status = 'error';
      }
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
    if (Array.isArray(pack.attackFx)) {
      pack.attackFx.forEach(ensureImageLoaded);
    }
  }

  function preloadAllSprites() {
    ensureImageLoaded(DEFAULT_SPRITE_PATH);
    Object.keys(SPRITE_PACKS).forEach((id) => preloadPack(SPRITE_PACKS[id]));
  }

  // Fallback terakhir berupa 16x16 DataURL piksel valid jika semua file eksternal gagal dimuat
  function getEmergencyDataUrl() {
    if (emergencyDataUrl) return emergencyDataUrl;
    if (typeof document === 'undefined') return '';
    try {
      const c = document.createElement('canvas');
      c.width = 16;
      c.height = 16;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      const rows = [
        '......11111.....',
        '.....1222221....',
        '....122241221...',
        '....1222112221..',
        '....12222222221.',
        '....1222211111..',
        '.....12223321...',
        '...111222331....',
        '..1222222331....',
        '.1221.1223321...',
        '.11...12222221..',
        '......122211221.',
        '.....1221...11..',
        '.....1221.......',
        '....11111.......',
        '................'
      ];
      const pal = { '1': '#111827', '2': '#f59e0b', '3': '#fef08a', '4': '#22c55e' };
      for (let r = 0; r < 16; r++) {
        for (let col = 0; col < 16; col++) {
          const ch = rows[r][col];
          if (pal[ch]) {
            g.fillStyle = pal[ch];
            g.fillRect(col, r, 1, 1);
          }
        }
      }
      emergencyDataUrl = c.toDataURL('image/png');
    } catch (_) {
      emergencyDataUrl = '';
    }
    return emergencyDataUrl;
  }

  // Handler onerror untuk elemen <img> agar tidak pernah tampil ikon gambar rusak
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
  // 4. RESOLVER STRUKTUR DATA DIGIMON -> PAKET SPRITE & POSE ANIMASI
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

    // 1. Properti eksplisit spritePack pada objek Digimon (bila sudah dipetakan)
    if (digimon.spritePack && SPRITE_PACKS[digimon.spritePack]) {
      return digimon.spritePack;
    }

    // 2. Cocokkan nama/ID spesies langsung di SPECIES_SPRITE_MAP atau nama folder di SPRITE_PACKS
    const rawId = typeof digimon === 'string' ? digimon : digimon.id;
    const idUpper = String(rawId || '').toUpperCase();
    const idLower = idUpper.toLowerCase();
    if (SPRITE_PACKS[idLower]) return idLower;
    if (SPECIES_SPRITE_MAP[idUpper] && SPRITE_PACKS[SPECIES_SPRITE_MAP[idUpper]]) {
      return SPECIES_SPRITE_MAP[idUpper];
    }

    // 3. Cek spriteKey klasik (misal 'agumon')
    if (digimon.spriteKey && SPRITE_PACKS[digimon.spriteKey]) {
      return digimon.spriteKey;
    }

    // 4. Fallback otomatis berdasarkan stage evolusi (1..6)
    const stage = Number(digimon.stage || 0);
    if (STAGE_SPRITE_MAP[stage] && SPRITE_PACKS[STAGE_SPRITE_MAP[stage]]) {
      return STAGE_SPRITE_MAP[stage];
    }

    // 5. Fallback terakhir ke paket default ('agumon')
    return DEFAULT_PACK_ID;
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
    if (primaryRec && primaryRec.status === 'loaded') {
      return primaryRec;
    }
    // Jika frame saat ini masih error atau belum selesai dimuat, coba frame lain pada pose yang sama
    for (let i = 0; i < paths.length; i++) {
      const rec = ensureImageLoaded(paths[i]);
      if (rec && rec.status === 'loaded') return rec;
    }
    return null;
  }

  function resolveDrawableFrame(digimon, rawState, nowMs) {
    const stateKey = normalizeAnimState(rawState);
    const interval = ANIM_INTERVALS[stateKey] || ANIM_INTERVALS.idle;
    const frameIdx = Math.floor(Math.max(0, nowMs || 0) / interval);

    const pack = getSpritePack(digimon);
    const defPack = SPRITE_PACKS[DEFAULT_PACK_ID];

    // Tingkat 1: Pose sesuai state pada paket sprite Digimon
    let rec = pickLoadedFromPaths(getPoseListWithFallback(pack, stateKey), frameIdx);
    if (rec) return { ...rec, pack, stateKey, isFallback: false };

    // Tingkat 2: Pose idle pada paket sprite Digimon
    rec = pickLoadedFromPaths(getPoseListWithFallback(pack, 'idle'), frameIdx);
    if (rec) return { ...rec, pack, stateKey, isFallback: true };

    // Tingkat 3: Default frame paket sprite Digimon
    if (pack && pack.defaultFrame) {
      const dRec = ensureImageLoaded(pack.defaultFrame);
      if (dRec && dRec.status === 'loaded') return { ...dRec, pack, stateKey, isFallback: true };
    }

    // Tingkat 4: Pose yang sama pada paket sprite default ('agumon')
    if (defPack && defPack !== pack) {
      rec = pickLoadedFromPaths(getPoseListWithFallback(defPack, stateKey), frameIdx);
      if (rec) return { ...rec, pack: defPack, stateKey, isFallback: true };
    }

    // Tingkat 5: Gambar sprite default mutlak ('./sprites/agumon/agumon_3.png')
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
    if (rec && rec.status === 'error') {
      return DEFAULT_SPRITE_PATH;
    }
    return src;
  }

  // Ikat struktur data sprite langsung ke setiap entri Digimon di DIGI_CATALOG
  function attachSpritesToCatalog(catalog) {
    if (!catalog || !Array.isArray(catalog.LIST)) return;
    catalog.SPRITE_PACKS = SPRITE_PACKS;
    catalog.SPECIES_SPRITE_MAP = SPECIES_SPRITE_MAP;
    catalog.STAGE_SPRITE_MAP = STAGE_SPRITE_MAP;
    catalog.DEFAULT_SPRITE_PATH = DEFAULT_SPRITE_PATH;

    catalog.LIST.forEach((d) => {
      const packId = resolveSpritePackId(d);
      const pack = SPRITE_PACKS[packId] || SPRITE_PACKS[DEFAULT_PACK_ID];
      d.spritePack = pack.id;
      d.spriteAssets = {
        packId: pack.id,
        defaultFrame: pack.defaultFrame,
        shadow: pack.shadow,
        poses: pack.poses,
        attackFx: pack.attackFx
      };
    });
  }

  // Izinkan pendaftaran paket sprite evolusi baru di masa depan tanpa merubah mesin
  function registerSpritePack(packId, config, speciesIds = []) {
    if (!packId || !config) return;
    const id = String(packId).toLowerCase();
    SPRITE_PACKS[id] = {
      id,
      label: config.label || id,
      folder: config.folder || ('./sprites/' + id),
      defaultFrame: config.defaultFrame || DEFAULT_SPRITE_PATH,
      shadow: config.shadow || SPRITE_PACKS[DEFAULT_PACK_ID].shadow,
      poses: config.poses || {},
      attackFx: config.attackFx || SPRITE_PACKS[DEFAULT_PACK_ID].attackFx
    };
    speciesIds.forEach((spId) => {
      SPECIES_SPRITE_MAP[String(spId).toUpperCase()] = id;
    });
    preloadPack(SPRITE_PACKS[id]);
    if (root.DIGI_CATALOG) attachSpritesToCatalog(root.DIGI_CATALOG);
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

  /**
   * Menghitung faktor skala kelipatan genap (2, 4, dst.) dari resolusi asli
   * sprite agar piksel selalu persegi sempurna, tajam, dan tidak gepeng/blur.
   */
  function computeEvenPixelScale(naturalW, naturalH, options = {}) {
    const w = Math.max(1, naturalW || 32);
    const h = Math.max(1, naturalH || 32);
    const maxDim = Math.max(w, h);
    const compact = Boolean(options.compact);
    const maxWidth = options.maxWidth || 0;
    const maxHeight = options.maxHeight || 0;

    // Untuk slot mini (mis. Quest Map ber-skala 1), pertahankan kelipatan integer tajam
    if (compact) {
      return maxDim <= 28 ? 2 : 1;
    }

    // Skala kelipatan genap standar:
    // - Sprite 16x16 -> 4x (64x64 px)
    // - Sprite 24..32px -> 2x (64x64 px)
    // - Sprite 40..88px (agumon/agumon_adventure/agu) -> 2x (~86x94 hingga 122x130 px)
    let scale = maxDim <= 24 ? 4 : 2;

    // Jika container sempit (mis. kartu atau box terbatas), turunkan tetap pada kelipatan genap / 1x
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

    // Partikel piksel kotak tajam mengorbit Digimon evolusi tinggi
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

  /**
   * Menggambar sprite Digimon dari folder `sprites/` ke <canvas> dengan
   * penjangkaran kaki di lantai (bottom-center anchoring) agar perubahan pose
   * seperti berdiri -> melompat -> tidur tengkurap selalu presisi di atas tanah.
   */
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
      silhouette = false
    } = options;

    const frame = resolveDrawableFrame(digimon, animState, nowMs);
    if (!frame || !frame.img) {
      return false;
    }

    const img = frame.img;
    const scale = computeEvenPixelScale(img.naturalWidth, img.naturalHeight, {
      compact,
      maxWidth,
      maxHeight,
      allowScaleOne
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
        ctx.drawImage(
          shRec.img,
          Math.round(anchorX - sw / 2),
          Math.round(groundY - Math.floor(sh / 2)),
          sw,
          sh
        );
        ctx.restore();
      }
    }

    // 2. Aura evolusi tahap tinggi (Ultimate/Mega/Ultra/X-Antibody/Shadow)
    if (showAura && !silhouette && !hitFlash) {
      drawStageAura(ctx, digimon, anchorX, spriteFootY - Math.round(drawH * 0.5), nowMs);
    }

    // 3. Tentukan sumber gambar (normal / hitFlash putih / siluet Digi-Dex)
    let sourceImg = img;
    if (silhouette) {
      sourceImg = buildTintedSpriteCanvas(img, '#1e293b') || img;
    } else if (hitFlash || tintColor) {
      sourceImg = buildTintedSpriteCanvas(img, tintColor || '#ffffff') || img;
    }

    // 4. Gambar sprite dengan flip horizontal presisi & imageSmoothingEnabled = false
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

  /**
   * Menggambar sprite efek serangan (*_attack_*.png) untuk latihan & pertarungan
   * menggunakan rendering piksel tajam dan kelipatan genap.
   */
  function drawAttackEffectSprite(ctx, digimon, cx, cy, options = {}) {
    if (!ctx) return false;
    const {
      nowMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()),
      flipX = false
    } = options;

    const pack = getSpritePack(digimon);
    const fxList = (pack && Array.isArray(pack.attackFx) && pack.attackFx.length > 0)
      ? pack.attackFx
      : SPRITE_PACKS[DEFAULT_PACK_ID].attackFx;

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

  // Otomatis ikat ke katalog & mulai preloading saat file dimuat di browser
  if (root.DIGI_CATALOG) {
    attachSpritesToCatalog(root.DIGI_CATALOG);
  }
  if (typeof window !== 'undefined') {
    preloadAllSprites();
  }

  const exported = {
    ANIM_INTERVALS,
    DEFAULT_PACK_ID,
    DEFAULT_SPRITE_PATH,
    SPRITE_PACKS,
    SPECIES_SPRITE_MAP,
    STAGE_SPRITE_MAP,
    normalizeAnimState,
    resolveSpritePackId,
    getSpritePack,
    resolveDrawableFrame,
    getSpritePreviewUrl,
    handleImgError,
    getEmergencyDataUrl,
    attachSpritesToCatalog,
    registerSpritePack,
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
