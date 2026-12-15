/**
 * ============================================================================
 * DIGI-PULSE D3 PRO — AUTO SPRITE SCANNER & MANIFEST BUILDER
 * ============================================================================
 * Memindai seluruh subfolder di `sprites/`, membaca dimensi asli tiap PNG,
 * mendeteksi pose otomatis (berdasarkan nama file maupun rasio ukuran),
 * mencocokkan nama folder ke ID Digimon di `js/digimon_catalog.js`,
 * mempertahankan seluruh mapping custom (`curated: true`), dan menulis
 * `js/sprite_manifest.js` secara otomatis.
 *
 * Penggunaan:
 *   node tools/scan_sprites.js            -> Scan folder sprites & update js/sprite_manifest.js
 *   node tools/scan_sprites.js --bump     -> Sekaligus naikkan versi cache PWA (sw.js & HTML)
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SPRITES_DIR = path.join(ROOT_DIR, 'sprites');
const MANIFEST_FILE = path.join(ROOT_DIR, 'js', 'sprite_manifest.js');
const STUDIO_INDEX_FILE = path.join(ROOT_DIR, 'js', 'sprite_studio_index.json');
const CATALOG_FILE = path.join(ROOT_DIR, 'js', 'digimon_catalog.js');

// Alias nama folder yang ejaannya sedikit berbeda dengan ID di digimon_catalog.js
const FOLDER_ALIAS_SPECIES = {
  agu: 'AGUMON_HAKASE',
  ankiromon: 'ANKYLOMON',
  demidevilmon: 'DEMIDEVIMON',
  diablomon: 'DIABOROMON',
  ebidramon: 'EBIDRAMON',
  bluemeramon: 'BLUE_MERAMON',
  octmon: 'OCTOMON',
  redvegiemon: 'VEGGIEMON',
  magnadramon: 'HOLYDRAMON',
  slashangemon: 'SLASHA_ANGEMON',
  imperialdramon_dragonmode: 'IMPERIALDRAMON',
  imperialdramon_fightermode: 'IMPERIALDRAMON_FM',
  'hi-commandramon': 'HI_COMMANDRAMON',
  guardromon_gold: 'GUARDROMON_GOLD',
  sistermon_ciel: 'SISTERMON_CIEL',
  sistermon_noir: 'SISTERMON_NOIR'
};

// Preset curated awal untuk 3 folder bawaan (agu, agumon, agumon_adventure)
const INITIAL_CURATED_PACKS = {
  agu: {
    label: 'Agumon Hakase',
    defaultFrame: './sprites/agu/agu_3.png',
    shadow: './sprites/agu/agu_shadow_1.png',
    curated: true,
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
    attackFx: ['./sprites/agu/agu_attack_1.png']
  },
  agumon: {
    label: 'Agumon',
    defaultFrame: './sprites/agumon/agumon_3.png',
    shadow: './sprites/agumon/agumon_shadow_1.png',
    curated: true,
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
    attackFx: [
      './sprites/agumon/agumon_attack_6.png',
      './sprites/agumon/agumon_attack_2.png',
      './sprites/agumon/agumon_attack_4.png',
      './sprites/agumon/agumon_attack_5.png',
      './sprites/agumon/agumon_attack_1.png'
    ]
  },
  agumon_adventure: {
    label: 'Agumon Adventure',
    defaultFrame: './sprites/agumon_adventure/agumon_adventure_5.png',
    shadow: './sprites/agumon_adventure/agumon_adventure_shadow_1.png',
    curated: true,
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
    attackFx: [
      './sprites/agumon_adventure/agumon_adventure_attack_3.png',
      './sprites/agumon_adventure/agumon_adventure_attack_4.png',
      './sprites/agumon_adventure/agumon_adventure_attack_6.png',
      './sprites/agumon_adventure/agumon_adventure_attack_7.png'
    ]
  }
};

const INITIAL_SPECIES_MAP = {
  AGUMON_HAKASE: 'agu',
  AGUMON: 'agumon'
};

const INITIAL_STAGE_MAP = {
  1: 'koromon',
  2: 'agumon',
  3: 'greymon',
  4: 'metalgreymon',
  5: 'wargreymon',
  6: 'armageddemon'
};

const INITIAL_VARIANT_STYLES = {};

function readPngDimensions(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(24);
    fs.readSync(fd, buf, 0, 24, 0);
    fs.closeSync(fd);
    if (buf.toString('ascii', 1, 4) === 'PNG') {
      return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    }
  } catch (_) {}
  return { w: 48, h: 48 };
}

function naturalSort(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

function formatPackLabel(folderName) {
  return folderName
    .split(/[_\-]+/)
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ');
}

function expandSavedPackPaths(p) {
  if (!p) return p;
  const folder = p.folder || ('./sprites/' + p.id);
  const prefix = folder.endsWith('/') ? folder : (folder + '/');
  const exp = (s) => (typeof s === 'string' && !s.startsWith('./') && !s.startsWith('http')) ? (prefix + s) : s;
  const expArr = (arr) => Array.isArray(arr) ? arr.map(exp) : [];
  const poses = {};
  Object.keys(p.poses || {}).forEach((k) => { poses[k] = expArr(p.poses[k]); });
  return { ...p, folder, defaultFrame: exp(p.defaultFrame), shadow: p.shadow ? exp(p.shadow) : null, poses, attackFx: expArr(p.attackFx) };
}

function loadExistingManifest() {
  if (!fs.existsSync(MANIFEST_FILE)) return null;
  try {
    delete require.cache[require.resolve(MANIFEST_FILE)];
    const mod = require(MANIFEST_FILE);
    if (!mod || typeof mod !== 'object') return null;
    if (mod.packs) {
      const expanded = {};
      Object.keys(mod.packs).forEach((k) => { expanded[k] = expandSavedPackPaths(mod.packs[k]); });
      return { ...mod, packs: expanded };
    }
    return mod;
  } catch (e) {
    console.warn('Gagal membaca manifest lama, membuat ulang:', e.message);
    return null;
  }
}

function loadCatalogIds() {
  const byNorm = new Map();
  const bySpriteKey = new Map();
  const validIds = new Set();
  if (!fs.existsSync(CATALOG_FILE)) return { byNorm, bySpriteKey, validIds };
  try {
    delete require.cache[require.resolve(CATALOG_FILE)];
    const cat = require(CATALOG_FILE);
    if (cat && Array.isArray(cat.LIST)) {
      cat.LIST.forEach((d) => {
        validIds.add(d.id);
        if (d.spriteKey) {
          bySpriteKey.set(String(d.spriteKey).toLowerCase(), d.id);
        }
        const idNorm = d.id.toLowerCase().replace(/[^a-z0-9]/g, '');
        const nameNorm = (d.fullName || d.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!byNorm.has(idNorm)) byNorm.set(idNorm, d.id);
        if (nameNorm && !byNorm.has(nameNorm)) byNorm.set(nameNorm, d.id);
      });
    }
  } catch (e) {
    console.warn('Katalog tidak terbaca untuk auto-match:', e.message);
  }
  return { byNorm, bySpriteKey, validIds };
}

function filterValidPaths(list, validSet) {
  if (!Array.isArray(list)) return [];
  return list.filter((p) => validSet.has(p));
}

function autoDetectPoses(bodyFrames) {
  const paths = bodyFrames.map((f) => f.src);
  if (paths.length === 0) {
    return { idle: [], walk: [], eat: [], train: [], attack: [], happy: [], evolve: [], sleep: [], hurt: [] };
  }

  const byKeyword = (regex) => bodyFrames.filter((f) => regex.test(f.name)).map((f) => f.src);

  const widths = bodyFrames.map((f) => f.w).sort((a, b) => a - b);
  const heights = bodyFrames.map((f) => f.h).sort((a, b) => a - b);
  const medW = widths[Math.floor(widths.length / 2)] || 48;
  const medH = heights[Math.floor(heights.length / 2)] || 48;

  // Heuristik bentuk pixel-art standar Digimon DS/Battle Spirit:
  // - Tidur / tengkurap: sangat lebar dan rendah (w/h >= 1.8)
  const flatSleep = bodyFrames.filter((f) => f.w / Math.max(1, f.h) >= 1.8).map((f) => f.src);
  // - Berdiri normal (idle/walk): rasio mendekati normal & lebar sekitar median
  const standing = bodyFrames.filter((f) => f.w / Math.max(1, f.h) < 1.65 && f.w <= medW * 1.18 && f.h >= medH * 0.85).map((f) => f.src);
  // - Pose lebar / tangan terentang (happy/celebrate)
  const wideAction = bodyFrames.filter((f) => f.w >= medW * 1.15 && f.w / Math.max(1, f.h) < 1.8).map((f) => f.src);
  // - Pose tinggi / mengaum / angkat senjata (train/attack/evolve)
  const tallAction = bodyFrames.filter((f) => f.h >= medH * 1.06 && f.w / Math.max(1, f.h) < 1.6).map((f) => f.src);

  const pick = (kwRegex, heuristicList, fallbackSlice) => {
    const kw = byKeyword(kwRegex);
    if (kw.length > 0) return kw.slice(0, 6);
    if (heuristicList.length > 0) return heuristicList.slice(0, 4);
    return fallbackSlice.length > 0 ? fallbackSlice : [paths[0]];
  };

  const baseStanding = standing.length > 0 ? standing : paths;
  const idle = pick(/idle|stand|breath/i, baseStanding, paths.slice(0, 4));
  const walk = pick(/walk|run|step|move/i, baseStanding.slice(1).concat(baseStanding.slice(0, 1)), paths.slice(0, 4));
  const eat = pick(/eat|bite|chomp|feed|mouth/i, baseStanding.slice(-4), idle.slice(0, 2));
  const train = pick(/train|ready|guard|charge|roar/i, tallAction, wideAction.length ? wideAction : idle);
  const attack = pick(/atk|attack|strike|fire|punch|kick/i, tallAction.length ? tallAction : wideAction, train);
  const happy = pick(/happy|win|joy|cheer|jump|victory/i, wideAction, idle);
  const evolve = pick(/evo|evolve|power|glow/i, tallAction.concat(wideAction), happy);
  const sleep = pick(/sleep|nap|rest|blink|down/i, flatSleep, [idle[0]]);
  const hurt = pick(/hurt|hit|dmg|damage|ko|fall/i, wideAction.slice(-2), [paths[paths.length - 1] || paths[0]]);

  return { idle, walk, eat, train, attack, happy, evolve, sleep, hurt };
}

function buildSpriteManifest(existingOverride = null) {
  const existing = existingOverride || loadExistingManifest() || {};
  const { byNorm: catalogNormMap, bySpriteKey, validIds } = loadCatalogIds();

  const prevPacks = existing.packs || {};
  const speciesMap = { ...INITIAL_SPECIES_MAP };
  // Pertahankan mapping kustom hanya untuk spesies yang masih ada di katalog aktif
  Object.entries(existing.speciesMap || {}).forEach(([spId, pkId]) => {
    if (validIds.size === 0 || validIds.has(spId)) {
      speciesMap[spId] = pkId;
    }
  });
  const stageMap = { ...INITIAL_STAGE_MAP };
  const variantStyles = { ...INITIAL_VARIANT_STYLES };
  // Pertahankan recolor kustom hanya untuk spesies valid (dan bersihkan legacy CRIMSON pada Guilmon line yg sudah bersprite asli)
  const legacyRemovedVariants = new Set(['GUILMON', 'GROWLMON', 'WARGROWLMON']);
  Object.entries(existing.variantStyles || {}).forEach(([spId, styleKey]) => {
    if ((validIds.size === 0 || validIds.has(spId)) && !legacyRemovedVariants.has(spId)) {
      variantStyles[spId] = styleKey;
    }
  });
  const autoRecolorFallback = false;

  const packs = {};
  const addedPacks = [];

  if (fs.existsSync(SPRITES_DIR)) {
    const dirs = fs.readdirSync(SPRITES_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort(naturalSort);

    dirs.forEach((folderName) => {
      const packId = folderName.toLowerCase();
      const fullDir = path.join(SPRITES_DIR, folderName);
      const files = fs.readdirSync(fullDir)
        .filter((f) => /\.(png|gif|webp)$/i.test(f))
        .sort(naturalSort);

      if (files.length === 0) return;

      const allFrames = [];
      const attackFx = [];
      let shadow = null;
      const validPathSet = new Set();

      files.forEach((fname) => {
        const relPath = `./sprites/${folderName}/${fname}`;
        validPathSet.add(relPath);
        const dims = readPngDimensions(path.join(fullDir, fname));

        if (/(^|[_\-])shadow([_\-.]|$)/i.test(fname)) {
          if (!shadow) shadow = relPath;
        } else if (/(^|[_\-])(attack|fx|effect|projectile|fire)([_\-.]|$)/i.test(fname)) {
          attackFx.push(relPath);
        } else {
          allFrames.push({ name: fname, src: relPath, w: dims.w, h: dims.h });
        }
      });

      const prev = prevPacks[packId] || INITIAL_CURATED_PACKS[packId] || null;
      const isNew = !prevPacks[packId];
      if (isNew) addedPacks.push(packId);

      const detectedPoses = autoDetectPoses(allFrames);
      const finalPoses = {};
      const poseKeys = ['idle', 'walk', 'eat', 'train', 'attack', 'happy', 'evolve', 'sleep', 'hurt'];

      poseKeys.forEach((pk) => {
        const prevList = prev && prev.poses ? filterValidPaths(prev.poses[pk], validPathSet) : [];
        if (prev && prev.curated && prevList.length > 0) {
          finalPoses[pk] = prevList;
        } else if (prevList.length > 0 && prev && prev.poses && prev.poses[pk]) {
          finalPoses[pk] = prevList;
        } else {
          finalPoses[pk] = detectedPoses[pk];
        }
      });

      const prevAttackFx = prev ? filterValidPaths(prev.attackFx, validPathSet) : [];
      const finalAttackFx = (prev && prev.curated && prevAttackFx.length > 0) ? prevAttackFx : attackFx;

      const defaultFrame = (prev && prev.defaultFrame && validPathSet.has(prev.defaultFrame))
        ? prev.defaultFrame
        : (finalPoses.idle[0] || (allFrames[0] && allFrames[0].src) || `./sprites/${folderName}/${files[0]}`);

      packs[packId] = {
        id: packId,
        label: (prev && prev.label) || formatPackLabel(folderName),
        folder: `./sprites/${folderName}`,
        defaultFrame,
        shadow: (prev && prev.shadow && validPathSet.has(prev.shadow)) ? prev.shadow : shadow,
        curated: Boolean(prev && prev.curated),
        poses: finalPoses,
        attackFx: finalAttackFx,
        allFrames
      };

      // Auto-cocokkan folder ke spesies di DIGI_CATALOG (prioritas: spriteKey katalog -> alias -> norm nama)
      const folderNorm = packId.replace(/[^a-z0-9]/g, '');
      const keyMatchId = bySpriteKey.get(packId) || null;
      const aliasId = FOLDER_ALIAS_SPECIES[packId] || null;
      const matchedSpeciesId = keyMatchId || aliasId || catalogNormMap.get(folderNorm);
      if (matchedSpeciesId && (validIds.size === 0 || validIds.has(matchedSpeciesId))) {
        if (!speciesMap[matchedSpeciesId]) {
          speciesMap[matchedSpeciesId] = packId;
        } else if (speciesMap[matchedSpeciesId] !== packId) {
          const currentMapped = speciesMap[matchedSpeciesId];
          const isGenericFallback = ['agu', 'agumon', 'agumon_adventure'].includes(currentMapped) && !['agu', 'agumon', 'agumon_adventure'].includes(packId);
          if (isGenericFallback || keyMatchId === matchedSpeciesId) {
            speciesMap[matchedSpeciesId] = packId;
          }
        }
      }
    });
  }

  // Pastikan semua speciesMap hanya menunjuk ke folder pack yang benar-benar ada di disk
  Object.keys(speciesMap).forEach((spId) => {
    if (!packs[speciesMap[spId]]) {
      delete speciesMap[spId];
    }
  });

  const nextVersion = Number(existing.version || 0) + 1;
  return {
    manifest: {
      version: nextVersion,
      updatedAt: new Date().toISOString(),
      defaultPackId: packs.agumon ? 'agumon' : (Object.keys(packs)[0] || 'agumon'),
      autoRecolorFallback,
      packs,
      speciesMap,
      stageMap,
      variantStyles
    },
    addedPacks
  };
}

function stripAllFramesForRuntime(manifestObj) {
  const lightPacks = {};
  Object.keys(manifestObj.packs || {}).forEach((id) => {
    const p = manifestObj.packs[id];
    if (!p) return;
    const folder = p.folder || ('./sprites/' + id);
    const prefix = folder.endsWith('/') ? folder : (folder + '/');
    const cut = (s) => (typeof s === 'string' && s.startsWith(prefix)) ? s.slice(prefix.length) : s;
    const cutArr = (arr) => Array.isArray(arr) ? arr.map(cut) : [];
    const poses = {};
    Object.keys(p.poses || {}).forEach((k) => { poses[k] = cutArr(p.poses[k]); });
    lightPacks[id] = {
      id: p.id,
      label: p.label,
      folder,
      defaultFrame: cut(p.defaultFrame),
      shadow: p.shadow ? cut(p.shadow) : null,
      curated: Boolean(p.curated),
      poses,
      attackFx: cutArr(p.attackFx)
    };
  });
  return {
    version: manifestObj.version,
    compact: 1,
    updatedAt: manifestObj.updatedAt,
    defaultPackId: manifestObj.defaultPackId,
    autoRecolorFallback: manifestObj.autoRecolorFallback,
    packs: lightPacks,
    speciesMap: manifestObj.speciesMap || {},
    stageMap: manifestObj.stageMap || {},
    variantStyles: manifestObj.variantStyles || {}
  };
}

function extractStudioIndex(manifestObj) {
  const framesByPack = {};
  Object.keys(manifestObj.packs || {}).forEach((id) => {
    const p = manifestObj.packs[id];
    if (p && Array.isArray(p.allFrames) && p.allFrames.length > 0) {
      framesByPack[id] = p.allFrames;
    }
  });
  return { version: manifestObj.version, updatedAt: manifestObj.updatedAt, framesByPack };
}

function serializeManifestJS(manifestObj) {
  // Format kompak tanpa allFrames agar ukuran file sangat ringan untuk mobile/HP!
  const lightObj = stripAllFramesForRuntime(manifestObj);
  const json = JSON.stringify(lightObj);
  return `/**
 * DIGI-PULSE D3 PRO — LIGHTWEIGHT SPRITE MANIFEST (MOBILE-OPTIMIZED)
 * Dikelola otomatis oleh tools/scan_sprites.js & Dev Sprite Studio.
 */
(function(root){'use strict';var M=${json};if(typeof module!=='undefined'&&module.exports){module.exports=M;}else{root.DIGI_SPRITE_MANIFEST=M;}})(typeof window!=='undefined'?window:globalThis);
`;
}

function writeManifestFile(manifestObj) {
  const content = serializeManifestJS(manifestObj);
  fs.writeFileSync(MANIFEST_FILE, content, 'utf8');
  // Simpan index lengkap allFrames terpisah khusus untuk Admin Dev Sprite Studio
  const studioIndex = extractStudioIndex(manifestObj);
  if (Object.keys(studioIndex.framesByPack).length > 0) {
    fs.writeFileSync(STUDIO_INDEX_FILE, JSON.stringify(studioIndex), 'utf8');
  }
  return MANIFEST_FILE;
}

function bumpMobileCacheVersion() {
  const swPath = path.join(ROOT_DIR, 'sw.js');
  if (!fs.existsSync(swPath)) return null;
  let swText = fs.readFileSync(swPath, 'utf8');
  const m = swText.match(/digipulse-d3-pro-v(\d+)/);
  if (!m) return null;
  const oldVer = Number(m[1]);
  const newVer = oldVer + 1;

  swText = swText.replace(new RegExp(`digipulse-d3-pro-v${oldVer}`, 'g'), `digipulse-d3-pro-v${newVer}`);
  swText = swText.replace(new RegExp(`\\?v=${oldVer}`, 'g'), `?v=${newVer}`);
  fs.writeFileSync(swPath, swText, 'utf8');

  ['index.html', 'digi_pulse_d3_ultimate.html'].forEach((htmlName) => {
    const hp = path.join(ROOT_DIR, htmlName);
    if (!fs.existsSync(hp)) return;
    let hText = fs.readFileSync(hp, 'utf8');
    hText = hText.replace(new RegExp(`\\?v=${oldVer}`, 'g'), `?v=${newVer}`);
    fs.writeFileSync(hp, hText, 'utf8');
  });

  return { oldVer, newVer };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const doBump = args.includes('--bump');
  const { manifest, addedPacks } = buildSpriteManifest();
  writeManifestFile(manifest);
  const packIds = Object.keys(manifest.packs);
  console.log(`✅ Manifest sprite diperbarui: js/sprite_manifest.js`);
  console.log(`   Total folder pack : ${packIds.length} (${packIds.join(', ')})`);
  console.log(`   Folder pack baru  : ${addedPacks.length > 0 ? addedPacks.join(', ') : '(tidak ada)'}`);
  console.log(`   Spesies terpetakan: ${Object.keys(manifest.speciesMap).length}`);
  if (doBump || addedPacks.length > 0) {
    const bumped = bumpMobileCacheVersion();
    if (bumped) {
      console.log(`   Cache versi mobile: v${bumped.oldVer} -> v${bumped.newVer} (sw.js & HTML ikut terupdate!)`);
    }
  }
}

module.exports = {
  buildSpriteManifest,
  serializeManifestJS,
  writeManifestFile,
  bumpMobileCacheVersion,
  loadExistingManifest,
  MANIFEST_FILE
};
