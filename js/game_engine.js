/**
 * ============================================================================
 * DIGI-PULSE D3 PRO ULTIMATE — LIVING PET AI, WEATHER, COMBAT & 2,048 DIGI-LAB
 * ============================================================================
 */
(function () {
  'use strict';

  const CAT = window.DIGI_CATALOG;
  const SPR = window.DIGI_SPRITES;
  const SPR_ASSETS = window.DIGI_SPRITE_ASSETS || (SPR && SPR.ASSETS) || null;
  const SFX = window.DIGI_AUDIO;
  const HD  = window.DIGI_HD;
  const ONLINE = window.DIGI_ONLINE;

  function isSpriteMode() {
    return state.displayMode === 'SPRITE' && Boolean(SPR_ASSETS);
  }

  function isHDMode() {
    return state.displayMode === 'HD' && Boolean(HD);
  }

  function isHiResCanvas() {
    return isSpriteMode() || isHDMode();
  }

  function getCardPreviewUrl(sp, silhouette = false) {
    if (isSpriteMode()) return SPR_ASSETS.getSpritePreviewUrl(sp);
    if (isHDMode()) return HD.renderHDPreviewDataURL(sp, silhouette);
    return SPR.renderPreviewDataURL(sp, 'COLOR', silhouette);
  }

  function getCardImgStyle(silhouette = false, sp = null) {
    if (isSpriteMode()) {
      if (silhouette) {
        return 'image-rendering:pixelated;image-rendering:crisp-edges;object-fit:contain;filter:brightness(0) saturate(0) opacity(0.65);';
      }
      const vf = (sp && SPR_ASSETS && SPR_ASSETS.getVariantCssFilter) ? SPR_ASSETS.getVariantCssFilter(sp) : '';
      return `image-rendering:pixelated;image-rendering:crisp-edges;object-fit:contain;${vf ? 'filter:' + vf + ';' : ''}`;
    }
    return isHDMode() ? '' : 'image-rendering:pixelated;image-rendering:crisp-edges;';
  }

  function getCardImgFallbackAttr() {
    return `onerror="window.DIGI_SPRITES && window.DIGI_SPRITES.handleImgError(this)"`;
  }

  function triggerHaptic(pattern = 18) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  // ==========================================================================
  // 1. PERSISTENT STATE & SAVE MIGRATION (V2 -> V3)
  // ==========================================================================
  const STORAGE_KEY = 'digipulse_d3_ultimate_v3';
  const LEGACY_KEY = 'digipulse_d3_ultimate_v2';

  const WEATHERS = [
    { id: 'SUNNY',      label: 'CERAH',      icon: '☀️', bonus: 'Normal' },
    { id: 'RAIN',       label: 'HUJAN',      icon: '🌧️', bonus: '+Aqua/Plant' },
    { id: 'SNOW',       label: 'SALJU',      icon: '❄️', bonus: '+Beast/Ice' },
    { id: 'DATA_STORM', label: 'BADAI DATA', icon: '⚡', bonus: '+50% Scan & X-Rate' },
    { id: 'METEOR',     label: 'METEOR',     icon: '🌠', bonus: '+Cosmic/Holy & Rare' }
  ];

  function createDefaultSave() {
    return {
      initialized: false,
      generation: 1,
      digiBits: 450,
      forcedNightMode: null,
      backlightOn: false,
      displayMode: 'SPRITE', // SPRITE (Pixel Sprite PNG), HD (Realis 2.5D), COLOR (Pixel Color), CLASSIC (D-3 Mono), AMBER
      hdMigrated: true,
      spriteMigrated: true,
      weather: 'SUNNY',
      weatherTimer: 0,
      unlockedArea: 3, // Areas 1..3 open immediately for exploration variety
      lastFarmClaim: Date.now(),
      digidex: [],
      scanData: {}, // { speciesId: percentage (0..100) }
      bank: [],     // Unlimited storage
      inventory: {
        COURAGE: 1,
        FRIENDSHIP: 1,
        LOVE: 0,
        KNOWLEDGE: 0,
        HOPE: 0,
        LIGHT: 0,
        MIRACLE: 0,
        X_PROGRAM: 1,
        POWER_CHIP: 2,
        BOND_CANDY: 2,
        SCAN_AMP: 2,
        EVO_ACCEL: 1
      },
      bossFragments: CAT.BIOMES.reduce((acc, b) => { acc[b.bossId] = 0; return acc; }, {}),
      pet: {
        uid: 'pet_init',
        stage: 0,
        eggType: 'PYRO',
        eggSeed: 0,
        speciesId: null,
        name: 'DIGITAMA',
        attr: 'NONE',
        ageHours: 0,
        weight: 5,
        hunger: 3,
        strength: 2,
        mood: 4,       // 0..5
        bondExp: 0,
        bondLevel: 1,  // 1..10
        dp: 15,
        maxDp: 25,
        trainCount: 0,
        wins: 0,
        battles: 0,
        careMistakes: 0,
        poopCount: 0,
        isSick: false,
        isSleepy: false,
        lightsOn: true,
        questArea: 1,
        questSteps: 0,
        hatchProgress: 0,
        favorite: false,
        lastTick: Date.now()
      },
      online: {
        tamerName: 'TAMER-' + Math.floor(100 + Math.random() * 900),
        bp: 1000,
        onlineWins: 0,
        onlineBattles: 0,
        lastRaidDate: '',
        arenaCleared: {},
        redeemedGifts: []
      }
    };
  }

  function sanitizeStateAgainstCatalog(merged) {
    // 1. Bersihkan Digi-Dex hanya menyisakan Digimon yang memiliki sprite asli di katalog
    merged.digidex = Array.isArray(merged.digidex)
      ? Array.from(new Set(merged.digidex.filter(id => Boolean(CAT.DB[id]))))
      : [];

    // 2. Bersihkan Digi-Bank dari Digimon lama yang tidak punya sprite
    merged.bank = Array.isArray(merged.bank)
      ? merged.bank.filter(b => b && b.speciesId && Boolean(CAT.DB[b.speciesId]))
      : [];

    // 3. Bersihkan Scan Data liar hanya untuk Digimon valid
    const cleanScan = {};
    Object.entries(merged.scanData || {}).forEach(([sid, pct]) => {
      if (CAT.DB[sid] && Number(pct) > 0) cleanScan[sid] = Number(pct);
    });
    merged.scanData = cleanScan;

    // 4. Sinkronkan Boss Core Fragments dengan 12 Boss ber-sprite (bawa progres boss lama yg diganti)
    const legacyBossMigrate = {
      SKULLGREYMON: 'MEGADRAMON',
      BEELZEMON: 'PIEDMON',
      ALPHAMON: 'GALLANTMON',
      OMNIMON: 'ARMAGEDDEMON'
    };
    const oldBoss = merged.bossFragments || {};
    const cleanBoss = {};
    CAT.BIOMES.forEach((b) => { cleanBoss[b.bossId] = Number(oldBoss[b.bossId] || 0); });
    Object.entries(legacyBossMigrate).forEach(([oldId, newId]) => {
      if (oldBoss[oldId] && cleanBoss[newId] !== undefined) {
        cleanBoss[newId] = Math.min(100, Math.max(cleanBoss[newId], Number(oldBoss[oldId])));
      }
    });
    merged.bossFragments = cleanBoss;

    // 5. Migrasi aman Partner aktif bila berasal dari Digimon lama yang dihapus (save & level tetap aman!)
    if (merged.pet) {
      if (merged.pet.bossHatchId && !CAT.DB[merged.pet.bossHatchId]) {
        merged.pet.bossHatchId = null;
      }
      if (merged.pet.stage > 0 && (!merged.pet.speciesId || !CAT.DB[merged.pet.speciesId])) {
        const fallbackByStage = {
          1: 'KOROMON',
          2: 'AGUMON',
          3: 'GREYMON',
          4: 'METALGREYMON',
          5: 'WARGREYMON',
          6: 'ARMAGEDDEMON'
        };
        const targetId = fallbackByStage[Math.min(6, Math.max(1, merged.pet.stage))] || 'AGUMON';
        const sp = CAT.DB[targetId] || CAT.LIST[0];
        if (sp) {
          merged.pet.speciesId = sp.id;
          merged.pet.name = sp.name;
          merged.pet.attr = sp.attr;
          merged.pet.stage = sp.stage;
          if (!merged.digidex.includes(sp.id)) merged.digidex.push(sp.id);
        }
      }
    }
    return merged;
  }

  function loadGame() {
    const base = createDefaultSave();
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) raw = localStorage.getItem(LEGACY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const merged = {
          ...base,
          ...parsed,
          inventory: { ...base.inventory, ...(parsed.inventory || {}) },
          bossFragments: { ...base.bossFragments, ...(parsed.bossFragments || {}) },
          scanData: { ...(parsed.scanData || {}) },
          bank: Array.isArray(parsed.bank) ? parsed.bank : [],
          digidex: Array.isArray(parsed.digidex) ? parsed.digidex : [],
          pet: { ...base.pet, ...(parsed.pet || {}), lastTick: Date.now() },
          online: {
            ...base.online,
            ...(parsed.online || {}),
            arenaCleared: { ...((parsed.online && parsed.online.arenaCleared) || {}) },
            redeemedGifts: Array.isArray(parsed.online && parsed.online.redeemedGifts) ? parsed.online.redeemedGifts : []
          }
        };
        if (!merged.spriteMigrated) {
          merged.displayMode = 'SPRITE';
          merged.hdMigrated = true;
          merged.spriteMigrated = true;
        }
        return sanitizeStateAgainstCatalog(merged);
      }
    } catch (e) {
      console.warn('Resetting corrupt save', e);
    }
    return sanitizeStateAgainstCatalog(base);
  }

  let state = loadGame();

  function saveGame() {
    try {
      state.pet.lastTick = Date.now();
      const serialized = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, serialized);
      if (ONLINE) ONLINE.mirrorSaveToIDB(STORAGE_KEY, serialized);
      updateTopBottomHUD();
    } catch (_) {}
  }

  function unlockDigidex(speciesId) {
    if (speciesId && CAT.DB[speciesId] && !state.digidex.includes(speciesId)) {
      state.digidex.push(speciesId);
      return true;
    }
    return false;
  }

  function createPetRecordFromSpecies(speciesId) {
    const sp = CAT.DB[speciesId];
    if (!sp) return null;
    return {
      uid: 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      stage: sp.stage,
      eggType: 'PYRO',
      eggSeed: sp.seed,
      speciesId: sp.id,
      name: sp.name,
      attr: sp.attr,
      ageHours: sp.stage * 1.5,
      weight: 10 + sp.stage * 5,
      hunger: 4,
      strength: 3,
      mood: 4,
      bondExp: 0,
      bondLevel: 1,
      dp: 25,
      maxDp: 25,
      trainCount: sp.stage,
      wins: 0,
      battles: 0,
      careMistakes: 0,
      poopCount: 0,
      isSick: false,
      isSleepy: false,
      lightsOn: true,
      questArea: state.pet.questArea || 1,
      questSteps: 0,
      hatchProgress: 100,
      favorite: false,
      lastTick: Date.now()
    };
  }

  function collectDigimonToBank(speciesId, autoSwapIfEgg = false) {
    const sp = CAT.DB[speciesId];
    if (!sp) return false;
    const isNew = unlockDigidex(speciesId);
    const rec = createPetRecordFromSpecies(speciesId);
    if (autoSwapIfEgg && state.pet.stage === 0) {
      state.pet = rec;
    } else {
      state.bank.unshift(rec);
    }
    saveGame();
    return isNew;
  }

  function addScanData(speciesId, amount) {
    const sp = CAT.DB[speciesId];
    if (!sp) return { total: 0, converted: false };
    const weatherMult = state.weather === 'DATA_STORM' ? 1.5 : 1.0;
    const gain = Math.round(amount * weatherMult);
    const prev = state.scanData[speciesId] || 0;
    const next = Math.min(200, prev + gain);
    state.scanData[speciesId] = next;
    let converted = false;
    if (next >= 100 && !state.digidex.includes(speciesId)) {
      state.scanData[speciesId] = next - 100;
      collectDigimonToBank(speciesId, false);
      converted = true;
    }
    return { total: state.scanData[speciesId], gained: gain, converted };
  }

  function isNightTime() {
    if (state.forcedNightMode !== null) return state.forcedNightMode;
    const hr = new Date().getHours();
    return hr >= 18 || hr < 6;
  }

  function getTimePeriod() {
    if (state.forcedNightMode === true) return 'NIGHT';
    if (state.forcedNightMode === false) return 'DAY';
    const hr = new Date().getHours();
    if (hr >= 5 && hr < 8) return 'DAWN';
    if (hr >= 8 && hr < 16) return 'DAY';
    if (hr >= 16 && hr < 19) return 'SUNSET';
    return 'NIGHT';
  }

  function getActiveSpecies() {
    if (state.pet.stage === 0 || !state.pet.speciesId) return null;
    return CAT.DB[state.pet.speciesId] || null;
  }

  function getPetCombatStats(petObj = state.pet) {
    const p = petObj;
    const genMult = 1 + (state.generation - 1) * 0.15;
    const bondMult = 1 + ((p.bondLevel || 1) - 1) * 0.04;
    const moodMult = (p.mood >= 4) ? 1.08 : (p.mood <= 1 ? 0.90 : 1.0);
    const totalMult = genMult * bondMult * moodMult;

    if (p.stage === 0 || !p.speciesId || !CAT.DB[p.speciesId]) {
      return { hp: 20, atk: 5, spd: 5, def: 4 };
    }
    const base = CAT.DB[p.speciesId];
    return {
      hp:  Math.round((base.hp  + p.strength * 12) * totalMult),
      atk: Math.round((base.atk + p.strength * 4 + Math.floor(p.trainCount * 1.1)) * totalMult),
      spd: Math.round((base.spd + p.strength * 3) * totalMult),
      def: Math.round((base.def + p.strength * 2) * totalMult)
    };
  }

  function addBondExp(amount) {
    const p = state.pet;
    if (p.stage === 0) return;
    p.bondExp = (p.bondExp || 0) + amount;
    const needed = (p.bondLevel || 1) * 35;
    if (p.bondExp >= needed && (p.bondLevel || 1) < 10) {
      p.bondExp -= needed;
      p.bondLevel = (p.bondLevel || 1) + 1;
      spawnFloatingText(80, 44, 'BOND LV.' + p.bondLevel + '!', '#f472b6');
      spawnParticles(80, 56, 'HEART', 6);
      setPartnerSpeech(`Ikatan kita naik ke Lv.${p.bondLevel}! Aku makin kuat!`);
      SFX.playHappy();
    }
  }

  // ==========================================================================
  // 2. LIVING PET AI, WEATHER PARTICLES & FLOATING EMOTES
  // ==========================================================================
  const MENU_ICONS = [
    { id: 'STATUS', label: 'STATUS',    emoji: '📊', grid: ["..111111..",".1......1.",".1.1111.1.",".1......1.",".1.111..1.",".1......1.",".1.1111.1.","..111111.."] },
    { id: 'FEED',   label: 'MAKAN',     emoji: '🍖', grid: ["...1111...","..122221..","..122221..","...1111...","....11....","...1..1...","...1..1...","....11...."] },
    { id: 'TRAIN',  label: 'LATIHAN',   emoji: '🥊', grid: ["11......11","11.1111.11","1111111111","11.1111.11","11......11","..........","..111111..",".1......1."] },
    { id: 'QUEST',  label: 'PETUALANG', emoji: '⚔️', grid: ["......11..",".....121..","....121...",".1.121....","..121.....",".1.1......","1...1.....",".........."] },
    { id: 'FLUSH',  label: 'BERSIH',    emoji: '💧', grid: ["....11....","...1221...","..122221..",".12222221.",".12222221.","..122221..","...1111...",".........."] },
    { id: 'MEDIC',  label: 'OBAT',      emoji: '💊', grid: ["...1111...","...1221...",".11122111.",".12222221.",".11122111.","...1221...","...1111...",".........."] },
    { id: 'LIGHT',  label: 'LAMPU',     emoji: '💡', grid: ["...1111...","..122221..","..122221..","...1221...","....11....","...1111...","....11....",".........."] },
    { id: 'SCAN',   label: 'RADAR',     emoji: '📡', grid: ["111....111","1........1","..1.11.1..","..1.11.1..","..1.11.1..","..1.11.1..","1........1","111....111"] }
  ];

  // Autonomous Living Pet Behavior State
  const petAI = {
    x: 64,
    y: 52,
    vx: 0.45,
    facingLeft: false,
    behavior: 'IDLE', // IDLE, WALK, HOP, SIT, YAWN, PLAY_BALL, CHASE_BUG, WAVE, REACT_PET
    behaviorTimer: 160,
    blinkTimer: 120,
    isBlinking: false,
    hopY: 0,
    hopVy: 0,
    emote: null,      // HEART, MUSIC, MEAT, ZZZ, SWEAT, STAR, EXCL
    emoteTimer: 0,
    bugX: 110,
    bugY: 40,
    ballX: 98,
    ballY: 74,
    ballVx: 0.8,
    ballVy: -1.6,
    shootingStar: null, // { x, y, vx, vy, active }
    eventCooldown: 1400, // frames (~23s initial)
    speechText: 'Siap berpetualang di Dunia Digital!'
  };

  const particles = [];     // { x, y, vx, vy, life, maxLife, kind, color, text }
  const weatherDrops = [];  // ambient rain/snow/data-rain

  for (let i = 0; i < 28; i++) {
    weatherDrops.push({
      x: Math.random() * 160,
      y: Math.random() * 120,
      speed: 0.7 + Math.random() * 1.4,
      ch: Math.random() > 0.5 ? '1' : '0'
    });
  }

  function spawnParticles(x, y, kind = 'SPARK', count = 6, color = '#fde047') {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const spd = 0.5 + Math.random() * 1.4;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (kind === 'HEART' ? 0.9 : 0.4),
        life: 32 + Math.floor(Math.random() * 20),
        maxLife: 52,
        kind,
        color
      });
    }
  }

  function spawnFloatingText(x, y, text, color = '#fde047') {
    particles.push({
      x, y, vx: 0, vy: -0.45,
      life: 48, maxLife: 48,
      kind: 'TEXT', color, text
    });
  }

  function setPartnerSpeech(msg) {
    petAI.speechText = msg;
    const el = document.getElementById('partnerSpeechText');
    if (el) el.textContent = msg;
  }

  const SPEECH_LINES = {
    HAPPY: [
      'Senang banget bareng kamu, Tamer!',
      'Energi digitalku penuh hari ini!',
      'Ayo kita jelajahi zona baru!',
      'Hehe, aku suka dielus-elus!',
      'Kita pasti bisa koleksi semua ' + CAT.TOTAL_COUNT + ' Digimon!'
    ],
    HUNGRY: [
      'Kriuk... perutku keroncongan nih!',
      'Tamer, boleh minta daging digital?',
      'Aku butuh makanan biar kuat evolusi!'
    ],
    SICK: [
      'Aduh... kepalaku pusing kena virus...',
      'Tolong beri aku obat, Tamer!'
    ],
    SLEEPY: [
      'Hoaam... matikan lampu dong, ngantuk...',
      'Zzz... mimpi jadi Mega Digimon...'
    ],
    POOP: [
      'Ih bau! Tolong bersihkan layar dong!'
    ]
  };

  function pickContextualSpeech() {
    const p = state.pet;
    if (p.stage === 0) return 'Telur bergoyang! Ketuk atau goyang Digivice untuk menetaskannya!';
    if (!p.lightsOn) return 'Zzz... sedang tidur pulas memulihkan DP...';
    if (p.isSick) return SPEECH_LINES.SICK[Math.floor(Math.random() * SPEECH_LINES.SICK.length)];
    if (p.poopCount >= 2) return SPEECH_LINES.POOP[0];
    if (p.hunger <= 1) return SPEECH_LINES.HUNGRY[Math.floor(Math.random() * SPEECH_LINES.HUNGRY.length)];
    if (p.isSleepy) return SPEECH_LINES.SLEEPY[Math.floor(Math.random() * SPEECH_LINES.SLEEPY.length)];
    return SPEECH_LINES.HAPPY[Math.floor(Math.random() * SPEECH_LINES.HAPPY.length)];
  }

  function petTheDigimon() {
    SFX.unlock();
    const p = state.pet;
    if (p.stage === 0) {
      triggerShakeAction();
      return;
    }
    if (!p.lightsOn) {
      setPartnerSpeech('Sst... dia sedang tidur nyenyak! Nyalakan lampu dulu ya.');
      SFX.beepSelect();
      return;
    }
    petAI.behavior = 'REACT_PET';
    petAI.behaviorTimer = 75;
    petAI.hopVy = -3.4;
    petAI.emote = 'HEART';
    petAI.emoteTimer = 70;
    p.mood = Math.min(5, (p.mood || 3) + 1);
    addBondExp(6);
    spawnParticles(petAI.x + 16, petAI.y + 8, 'HEART', 5, '#fb7185');
    spawnFloatingText(petAI.x + 16, petAI.y, '+BOND!', '#f472b6');

    const sp = getActiveSpecies();
    SFX.playPetPurr();
    if (sp) setTimeout(() => SFX.playDigimonCry(sp), 140);
    triggerHaptic([12, 20, 12]);

    const reactions = [
      `${p.name}: "Hehe geli! Makasih Tamer!"`,
      `${p.name}: "Aku makin sayang sama kamu!"`,
      `${p.name}: "Siap berjuang bersama!"`,
      `${p.name}: "Ayo latihan atau cari Digimon baru!"`,
      `${p.name}: "Kekuatan ikatan kita meningkat!"`
    ];
    setPartnerSpeech(reactions[Math.floor(Math.random() * reactions.length)]);
    saveGame();
  }

  function updatePetAI() {
    const p = state.pet;

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      if (pt.kind === 'SPARK') pt.vy += 0.04;
      pt.life--;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Update weather drops
    weatherDrops.forEach(d => {
      if (state.weather === 'RAIN') {
        d.y += d.speed * 2.4;
        d.x -= 0.4;
      } else if (state.weather === 'SNOW') {
        d.y += d.speed * 0.55;
        d.x += Math.sin(frameCount * 0.04 + d.y * 0.1) * 0.35;
      } else if (state.weather === 'DATA_STORM') {
        d.y += d.speed * 1.4;
        if (Math.random() < 0.05) d.ch = d.ch === '1' ? '0' : '1';
      }
      if (d.y > 106) { d.y = 14; d.x = Math.random() * 160; }
      if (d.x < 0) d.x = 160;
      if (d.x > 160) d.x = 0;
    });

    if (ui.mode !== 'HOME' || !p.lightsOn) return;

    // Blinking
    petAI.blinkTimer--;
    if (petAI.blinkTimer <= 0) {
      petAI.isBlinking = !petAI.isBlinking;
      petAI.blinkTimer = petAI.isBlinking ? 10 : (110 + Math.floor(Math.random() * 140));
    }

    if (petAI.emoteTimer > 0) petAI.emoteTimer--;
    else petAI.emote = null;

    // Hop physics
    if (petAI.hopY < 0 || petAI.hopVy !== 0) {
      petAI.hopY += petAI.hopVy;
      petAI.hopVy += 0.28;
      if (petAI.hopY >= 0) {
        petAI.hopY = 0;
        petAI.hopVy = 0;
      }
    }

    if (p.stage === 0) {
      petAI.x = 64;
      return;
    }

    // Autonomous living behavior timer
    petAI.behaviorTimer--;
    if (petAI.behaviorTimer <= 0) {
      if (p.isSick) {
        petAI.behavior = 'SICK';
        petAI.behaviorTimer = 100;
        petAI.emote = 'SWEAT';
        petAI.emoteTimer = 80;
      } else if (p.hunger <= 1) {
        petAI.behavior = 'BEG';
        petAI.behaviorTimer = 110;
        petAI.emote = 'MEAT';
        petAI.emoteTimer = 90;
      } else if (p.isSleepy) {
        petAI.behavior = 'YAWN';
        petAI.behaviorTimer = 120;
        petAI.emote = 'ZZZ';
        petAI.emoteTimer = 100;
      } else {
        const pool = ['IDLE', 'IDLE', 'WALK', 'WALK', 'HOP', 'SIT', 'CHASE_BUG', 'PLAY_BALL', 'WAVE'];
        petAI.behavior = pool[Math.floor(Math.random() * pool.length)];
        petAI.behaviorTimer = 110 + Math.floor(Math.random() * 140);
        if (petAI.behavior === 'WALK') {
          petAI.vx = (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.35);
        } else if (petAI.behavior === 'HOP') {
          petAI.hopVy = -2.6;
          petAI.emote = 'MUSIC';
          petAI.emoteTimer = 60;
        } else if (petAI.behavior === 'CHASE_BUG') {
          petAI.bugX = 24 + Math.random() * 112;
          petAI.bugY = 36 + Math.random() * 24;
        } else if (petAI.behavior === 'PLAY_BALL') {
          petAI.ballX = petAI.x + (petAI.x > 80 ? -24 : 36);
          petAI.ballY = 66;
          petAI.ballVy = -2.2;
        } else if (petAI.behavior === 'WAVE') {
          petAI.emote = 'HEART';
          petAI.emoteTimer = 55;
          setPartnerSpeech(pickContextualSpeech());
        }
      }
    }

    // Execute active behavior
    if (petAI.behavior === 'WALK') {
      petAI.x += petAI.vx;
      petAI.facingLeft = petAI.vx < 0;
      if (petAI.x < 18) { petAI.x = 18; petAI.vx = Math.abs(petAI.vx); }
      if (petAI.x > 110) { petAI.x = 110; petAI.vx = -Math.abs(petAI.vx); }
    } else if (petAI.behavior === 'HOP') {
      if (petAI.hopY === 0 && frameCount % 38 === 0) petAI.hopVy = -2.4;
    } else if (petAI.behavior === 'CHASE_BUG') {
      petAI.bugX += Math.sin(frameCount * 0.08) * 0.7;
      petAI.bugY += Math.cos(frameCount * 0.11) * 0.45;
      petAI.bugX = Math.max(16, Math.min(138, petAI.bugX));
      const targetX = petAI.bugX - 16;
      const dx = targetX - petAI.x;
      if (Math.abs(dx) > 4) {
        petAI.x += Math.sign(dx) * 0.55;
        petAI.facingLeft = dx < 0;
      } else if (petAI.hopY === 0 && frameCount % 32 === 0) {
        petAI.hopVy = -2.2;
      }
    } else if (petAI.behavior === 'PLAY_BALL') {
      petAI.ballX += petAI.ballVx;
      petAI.ballY += petAI.ballVy;
      petAI.ballVy += 0.14;
      if (petAI.ballY > 78) { petAI.ballY = 78; petAI.ballVy = -1.9; }
      if (petAI.ballX < 14 || petAI.ballX > 140) petAI.ballVx *= -1;
      const dx = (petAI.ballX - 16) - petAI.x;
      if (Math.abs(dx) > 6) {
        petAI.x += Math.sign(dx) * 0.5;
        petAI.facingLeft = dx < 0;
      }
    }

    // Ambient Shooting Star Event (tanpa memunculkan Digimon liar sembarang)
    petAI.eventCooldown--;
    if (petAI.eventCooldown <= 0 && !petAI.shootingStar) {
      petAI.eventCooldown = 1800 + Math.floor(Math.random() * 1400);
      petAI.shootingStar = { x: 148, y: 18, vx: -1.1, vy: 0.35, active: true };
      SFX.beepSelect();
      setPartnerSpeech('🌠 Bintang Data jatuh! Cepat ketuk di layar!');
    }

    if (petAI.shootingStar) {
      petAI.shootingStar.x += petAI.shootingStar.vx;
      petAI.shootingStar.y += petAI.shootingStar.vy;
      if (petAI.shootingStar.x < 4 || petAI.shootingStar.y > 90) petAI.shootingStar = null;
    }
  }

  // ==========================================================================
  // 3. UI MODES & CANVAS RENDERING ENGINE (160x120 4:3 RETRO PIXEL LCD)
  // ==========================================================================
  const ui = {
    selectedIcon: -1,
    mode: 'HOME', // HOME, STATUS, FEED_MENU, EATING, TRAIN_SELECT, TRAINING, DODGE_GAME, TIMING_GAME, TRAIN_RESULT, QUEST_MAP, BATTLE_SHAKE, BATTLE_FIGHT, BATTLE_END, FLUSHING, EVOLVING, MESSAGE
    statusPage: 0,
    feedChoice: 0,
    trainMenuChoice: 0,
    animTimer: 0,
    messageLines: [],
    messageCallback: null,
    screenShake: 0,

    // Power Shake Training
    trainTimer: 4.5,
    trainPower: 0,
    trainFired: false,
    projX: 36,
    targetHit: false,
    trainRewardSummary: '',

    // Meteor Dodge Mini-Game
    dodge: {
      timer: 7.0,
      playerX: 68,
      meteors: [],
      hits: 0,
      dodged: 0
    },

    // Timing Crit Mini-Game
    timing: {
      round: 1,
      score: 0,
      cursor: 0,
      dir: 1,
      speed: 2.8,
      flashTimer: 0,
      lastLabel: ''
    },

    // Active Tactical Battle State
    battle: {
      isBoss: false,
      bossId: null,
      enemySpecies: null,
      enemyName: '',
      enemyHp: 30,
      enemyMaxHp: 30,
      enemyAtk: 6,
      enemyAttr: 'VIRUS',
      bitsReward: 50,
      playerHp: 50,
      playerMaxHp: 50,
      shakeTimer: 3.2,
      shakeBoost: 0,
      turnPhase: 'PLAYER_SHOT', // PLAYER_SHOT, ENEMY_SHOT, CAPTURE_THROW
      shotX: 36,
      lungeP: 0,
      lungeE: 0,
      hitFlashP: 0,
      hitFlashE: 0,
      guardWindow: false,
      guarded: false,
      parried: false,
      captureAttempted: false,
      captured: false,
      specialUsed: false,
      resultWin: false,
      rewardLines: []
    }
  };

  const canvas = document.getElementById('lcdCanvas');
  const ctx = canvas.getContext('2d');
  const W = 160; // Logical 4:3 width (mapped 3x to 480x360 HD canvas!)
  const H = 120; // Logical 4:3 height
  const S = 3;   // Native HD pixel scale factor (480x360)

  const MINI_FONT = {
    'A':['0110','1001','1111','1001','1001'],'B':['1110','1001','1110','1001','1110'],
    'C':['0111','1000','1000','1000','0111'],'D':['1110','1001','1001','1001','1110'],
    'E':['1111','1000','1110','1000','1111'],'F':['1111','1000','1110','1000','1000'],
    'G':['0111','1000','1011','1001','0111'],'H':['1001','1001','1111','1001','1001'],
    'I':['111','010','010','010','111'],'J':['0011','0001','0001','1001','0110'],
    'K':['1001','1010','1100','1010','1001'],'L':['1000','1000','1000','1000','1111'],
    'M':['10001','11011','10101','10001','10001'],'N':['1001','1101','1011','1001','1001'],
    'O':['0110','1001','1001','1001','0110'],'P':['1110','1001','1110','1000','1000'],
    'Q':['0110','1001','1001','1011','0111'],'R':['1110','1001','1110','1010','1001'],
    'S':['0111','1000','0110','0001','1110'],'T':['11111','00100','00100','00100','00100'],
    'U':['1001','1001','1001','1001','0110'],'V':['10001','10001','10001','01010','00100'],
    'W':['10001','10001','10101','11011','10001'],'X':['1001','1001','0110','1001','1001'],
    'Y':['10001','01010','00100','00100','00100'],'Z':['1111','0010','0100','1000','1111'],
    '0':['0110','1001','1001','1001','0110'],'1':['010','110','010','010','111'],
    '2':['1110','0001','0110','1000','1111'],'3':['1110','0001','0110','0001','1110'],
    '4':['1001','1001','1111','0001','0001'],'5':['1111','1000','1110','0001','1110'],
    '6':['0111','1000','1110','1001','0110'],'7':['1111','0001','0010','0100','0100'],
    '8':['0110','1001','0110','1001','0110'],'9':['0110','1001','0111','0001','1110'],
    ':':['0','1','0','1','0'],'-':['000','000','111','000','000'],
    '+':['000','010','111','010','000'],'/':['001','001','010','100','100'],
    '%':['101','001','010','100','101'],'!':['1','1','1','0','1'],
    '.':['0','0','0','0','1'],'>':['100','010','001','010','100'],
    '<':['001','010','100','010','001'],'#':['01010','11111','01010','11111','01010'],
    '(':['01','10','10','10','01'],')':['10','01','01','01','10'],
    ' ':['00','00','00','00','00']
  };

  function getUiInkColor() {
    if (state.displayMode === 'CLASSIC') return '#182416';
    if (state.displayMode === 'AMBER') return '#fbbf24';
    return isNightTime() ? '#f8fafc' : '#0f172a';
  }

  function getUiPanelBg() {
    if (state.displayMode === 'CLASSIC') return 'rgba(158, 173, 140, 0.92)';
    if (state.displayMode === 'AMBER') return 'rgba(26, 18, 4, 0.92)';
    return 'rgba(15, 23, 42, 0.88)';
  }

  function getUiPanelText() {
    if (state.displayMode === 'CLASSIC') return '#182416';
    if (state.displayMode === 'AMBER') return '#fde68a';
    return '#f8fafc';
  }

  function drawText(text, x, y, align = 'left', colorOverride = null) {
    if (isHiResCanvas()) {
      ctx.save();
      ctx.font = '800 15px "Inter", system-ui, sans-serif';
      ctx.textAlign = align === 'center' ? 'center' : (align === 'right' ? 'right' : 'left');
      ctx.textBaseline = 'top';
      const tx = Math.round(x * S);
      const ty = Math.round(y * S - 2);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fillText(String(text), tx + 1.5, ty + 1.5);
      ctx.fillStyle = colorOverride || (isNightTime() ? '#f8fafc' : '#ffffff');
      ctx.fillText(String(text), tx, ty);
      ctx.restore();
      return;
    }

    const str = String(text).toUpperCase();
    let totalW = 0;
    for (let i = 0; i < str.length; i++) {
      const glyph = MINI_FONT[str[i]] || MINI_FONT[' '];
      totalW += glyph[0].length + 1;
    }
    let cursorX = x;
    if (align === 'center') cursorX = Math.floor(x - totalW / 2);
    if (align === 'right') cursorX = x - totalW;

    const col = colorOverride || getUiInkColor();
    for (let i = 0; i < str.length; i++) {
      const glyph = MINI_FONT[str[i]] || MINI_FONT[' '];
      for (let r = 0; r < glyph.length; r++) {
        for (let c = 0; c < glyph[r].length; c++) {
          if (glyph[r][c] === '1') {
            if (state.displayMode === 'COLOR' && !colorOverride) {
              ctx.fillStyle = isNightTime() ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.45)';
              ctx.fillRect(Math.round(cursorX + c + 1), Math.round(y + r + 1), 1, 1);
            }
            ctx.fillStyle = col;
            ctx.fillRect(Math.round(cursorX + c), Math.round(y + r), 1, 1);
          }
        }
      }
      cursorX += glyph[0].length + 1;
    }
  }

  function drawPanel(x, y, w, h, borderCol = null) {
    if (isHiResCanvas()) {
      ctx.save();
      const px = x * S, py = y * S, pw = w * S, ph = h * S;
      const g = ctx.createLinearGradient(px, py, px, py + ph);
      g.addColorStop(0, 'rgba(15, 23, 42, 0.88)');
      g.addColorStop(1, 'rgba(7, 11, 22, 0.94)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 14);
      ctx.fill();
      ctx.strokeStyle = borderCol || 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.fillStyle = getUiPanelBg();
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = borderCol || (state.displayMode === 'COLOR' ? '#38bdf8' : getUiInkColor());
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  function drawBar(x, y, w, h, ratio, fillColor = null) {
    if (isHiResCanvas()) {
      ctx.save();
      const px = x * S, py = y * S, pw = w * S, ph = h * S;
      const rad = Math.max(4, ph * 0.45);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, rad);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      const clamped = Math.max(0, Math.min(1, ratio));
      const fw = Math.max(0, (pw - 4) * clamped);
      if (fw > 1) {
        const col = fillColor || '#38bdf8';
        const bg = ctx.createLinearGradient(px, py, px, py + ph);
        bg.addColorStop(0, HD.shadeHex(col, 0.35));
        bg.addColorStop(0.55, col);
        bg.addColorStop(1, HD.shadeHex(col, -0.3));
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(px + 2, py + 2, fw, ph - 4, Math.max(2, rad - 2));
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    const ink = getUiInkColor();
    ctx.fillStyle = state.displayMode === 'COLOR' ? 'rgba(15,23,42,0.55)' : 'transparent';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = state.displayMode === 'COLOR' ? '#94a3b8' : ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    const fillW = Math.max(0, Math.min(w - 2, Math.round((w - 2) * ratio)));
    ctx.fillStyle = fillColor || (state.displayMode === 'COLOR' ? '#38bdf8' : ink);
    ctx.fillRect(x + 1, y + 1, fillW, h - 2);
  }

  function drawGameProp(kind, x, y, scale = 1, pal = null, retroSprite = null) {
    if (isHiResCanvas()) {
      HD.drawHDProp(ctx, kind, (x + 6) * S, (y + 6) * S, scale * 24, frameCount / 60, pal);
      return;
    }
    if (retroSprite) {
      SPR.drawMatrix(ctx, retroSprite, x, y, scale, false, pal || ['#f97316','#fde047','#ffffff'], state.displayMode, false);
    }
  }

  function showMessage(lines, cb = null) {
    ui.mode = 'MESSAGE';
    ui.messageLines = Array.isArray(lines) ? lines : [lines];
    ui.messageCallback = cb;
  }

  // ==========================================================================
  // 4. LIVING ENVIRONMENT & BIOME BACKGROUND RENDERER
  // ==========================================================================
  function drawLivingBackground() {
    const mode = state.displayMode;
    const period = getTimePeriod();
    const biome = CAT.BIOMES[Math.min(CAT.BIOMES.length - 1, Math.max(0, (state.pet.questArea || 1) - 1))];

    if (isHiResCanvas()) {
      HD.drawHDBackground(ctx, W * S, H * S, biome, period, state.weather, frameCount / 60);
      return;
    }

    if (mode === 'CLASSIC') {
      // Classic olive LCD with subtle horizon, clouds/stars
      ctx.fillStyle = state.backlightOn ? '#b6d4a3' : '#9ead8c';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(24, 36, 22, 0.14)';
      ctx.fillRect(0, 88, W, 1);
      // Simple moving clouds or stars
      if (period === 'NIGHT') {
        for (let i = 0; i < 6; i++) {
          if ((Math.floor(frameCount / 20) + i) % 3 !== 0) {
            ctx.fillStyle = '#3b4d36';
            ctx.fillRect((i * 29 + 12) % 150, 20 + (i % 3) * 8, 1, 1);
          }
        }
      } else {
        const cx = (frameCount * 0.15) % (W + 24) - 16;
        ctx.fillStyle = 'rgba(24,36,22,0.16)';
        ctx.fillRect(Math.round(cx), 22, 14, 3);
        ctx.fillRect(Math.round(cx + 3), 20, 8, 2);
      }
      return;
    }

    if (mode === 'AMBER') {
      ctx.fillStyle = '#1a1204';
      ctx.fillRect(0, 0, W, H);
      // Retro synth grid floor
      ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
      ctx.fillRect(0, 86, W, 1);
      for (let x = 0; x < W; x += 16) {
        ctx.fillRect(x, 87, 1, 18);
      }
      return;
    }

    // COLOR LCD MODE (Digivice Pendulum Color!)
    const grad = ctx.createLinearGradient(0, 12, 0, 88);
    if (period === 'NIGHT') {
      grad.addColorStop(0, '#090d1f');
      grad.addColorStop(1, '#1e1b4b');
    } else if (period === 'DAWN') {
      grad.addColorStop(0, '#4f46e5');
      grad.addColorStop(0.55, '#fb7185');
      grad.addColorStop(1, '#fde68a');
    } else if (period === 'SUNSET') {
      grad.addColorStop(0, '#7c2d12');
      grad.addColorStop(0.55, '#f97316');
      grad.addColorStop(1, '#fde047');
    } else {
      grad.addColorStop(0, biome.sky[0]);
      grad.addColorStop(1, biome.sky[1]);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Sun / Moon & Stars
    if (period === 'NIGHT') {
      // Twinkling stars
      for (let i = 0; i < 12; i++) {
        const sx = (i * 37 + 11) % 154 + 3;
        const sy = 17 + ((i * 19) % 34);
        const bright = ((Math.floor(frameCount / 18) + i) % 3) !== 0;
        ctx.fillStyle = bright ? '#fef9c3' : '#64748b';
        ctx.fillRect(sx, sy, 1, 1);
      }
      // Crescent Moon
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(132, 20, 8, 8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(135, 20, 5, 6);
    } else {
      // Pixel Sun
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(134, 19, 8, 8);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.fillRect(132, 17, 12, 12);
      // Drifting Clouds
      const c1 = ((frameCount * 0.14) % (W + 30)) - 22;
      const c2 = (((frameCount * 0.09) + 75) % (W + 30)) - 22;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(Math.round(c1), 23, 18, 4);
      ctx.fillRect(Math.round(c1 + 4), 20, 10, 3);
      ctx.fillRect(Math.round(c2), 31, 14, 3);
      ctx.fillRect(Math.round(c2 + 3), 29, 8, 2);
    }

    // Distant silhouette hills
    ctx.fillStyle = period === 'NIGHT' ? 'rgba(30, 41, 59, 0.75)' : 'rgba(15, 23, 42, 0.15)';
    for (let x = 0; x < W; x += 2) {
      const hillH = 8 + Math.round(Math.sin(x * 0.045) * 5 + Math.cos(x * 0.025) * 3);
      ctx.fillRect(x, 86 - hillH, 2, hillH);
    }

    // Biome Ground Strip
    ctx.fillStyle = period === 'NIGHT' ? '#1e293b' : biome.ground;
    ctx.fillRect(0, 85, W, 22);
    ctx.fillStyle = period === 'NIGHT' ? '#0f172a' : biome.groundDark;
    ctx.fillRect(0, 85, W, 2);

    // Animated grass tufts / digital tiles on ground
    const sway = Math.floor(frameCount / 22) % 2;
    for (let x = 6; x < W; x += 18) {
      ctx.fillStyle = period === 'NIGHT' ? '#334155' : biome.groundDark;
      ctx.fillRect(x + sway, 89, 2, 3);
      ctx.fillRect(x + 4, 93, 3, 2);
    }
  }

  function drawWeatherOverlay() {
    const w = state.weather;
    const mode = state.displayMode;
    if (w === 'SUNNY') return;
    if (isHiResCanvas()) {
      HD.drawHDWeather(ctx, W * S, H * S, w, weatherDrops, frameCount / 60);
      return;
    }

    weatherDrops.forEach(d => {
      if (w === 'RAIN') {
        ctx.fillStyle = mode === 'COLOR' ? 'rgba(186, 230, 253, 0.75)' : getUiInkColor();
        ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 4);
      } else if (w === 'SNOW') {
        ctx.fillStyle = mode === 'COLOR' ? 'rgba(255, 255, 255, 0.9)' : getUiInkColor();
        ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
      } else if (w === 'DATA_STORM') {
        ctx.fillStyle = mode === 'COLOR' ? 'rgba(74, 222, 128, 0.8)' : getUiInkColor();
        ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 3);
        ctx.fillRect(Math.round(d.x + 1), Math.round(d.y + 1), 1, 1);
      } else if (w === 'METEOR') {
        ctx.fillStyle = mode === 'COLOR' ? 'rgba(253, 224, 71, 0.85)' : getUiInkColor();
        ctx.fillRect(Math.round(d.x), Math.round(d.y * 0.55 + 14), 2, 1);
      }
    });
  }

  let toolbarCacheCanvas = null;
  let toolbarCacheKey = '';

  function drawToolbars() {
    if (isHiResCanvas()) {
      const key = `${W * S}x${H * S}_${ui.selectedIcon}`;
      if (toolbarCacheKey !== key || !toolbarCacheCanvas) {
        if (!toolbarCacheCanvas) toolbarCacheCanvas = document.createElement('canvas');
        toolbarCacheCanvas.width = W * S;
        toolbarCacheCanvas.height = H * S;
        const tctx = toolbarCacheCanvas.getContext('2d');
        tctx.clearRect(0, 0, W * S, H * S);

        // Frosted dark glass top & bottom icon docks (hanya digambar ulang saat pilihan ikon berubah!)
        tctx.fillStyle = 'rgba(7, 11, 22, 0.72)';
        tctx.fillRect(0, 0, W * S, 40);
        tctx.fillRect(0, H * S - 40, W * S, 40);
        tctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        tctx.fillRect(0, 39, W * S, 1.5);
        tctx.fillRect(0, H * S - 40, W * S, 1.5);

        const drawDockItem = (idx, cx, cy) => {
          const active = ui.selectedIcon === idx;
          if (active) {
            tctx.fillStyle = 'rgba(56, 189, 248, 0.30)';
            tctx.strokeStyle = '#38bdf8';
            tctx.lineWidth = 2;
            tctx.beginPath();
            tctx.roundRect(cx - 46, cy - 16, 92, 32, 10);
            tctx.fill(); tctx.stroke();
          }
          tctx.font = '18px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
          tctx.textAlign = 'center';
          tctx.textBaseline = 'middle';
          tctx.fillStyle = '#ffffff';
          tctx.fillText(MENU_ICONS[idx].emoji, cx - 22, cy);
          tctx.font = '800 10.5px "Inter", sans-serif';
          tctx.fillStyle = active ? '#fde047' : '#e2e8f0';
          tctx.textAlign = 'left';
          tctx.fillText(MENU_ICONS[idx].label.slice(0, 7), cx - 7, cy + 1);
        };

        for (let i = 0; i < 4; i++) drawDockItem(i, 60 + i * 120, 20);
        for (let i = 4; i < 8; i++) drawDockItem(i, 60 + (i - 4) * 120, H * S - 20);
        toolbarCacheKey = key;
      }
      ctx.drawImage(toolbarCacheCanvas, 0, 0);
      return;
    }

    // Top and bottom translucent bars in Color mode
    if (state.displayMode === 'COLOR') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fillRect(0, 0, W, 13);
      ctx.fillRect(0, H - 13, W, 13);
    }
    const iconColor = state.displayMode === 'COLOR' ? '#e2e8f0' : getUiInkColor();
    const selColor = state.displayMode === 'COLOR' ? '#38bdf8' : getUiInkColor();

    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 38;
      if (ui.selectedIcon === i) {
        ctx.strokeStyle = selColor;
        ctx.strokeRect(x - 2.5, 1.5, 15, 10);
      }
      SPR.drawMatrix(ctx, MENU_ICONS[i].grid, x, 2, 1, false, [iconColor, iconColor, iconColor], state.displayMode, false, ui.selectedIcon === i ? selColor : iconColor);
    }
    for (let i = 4; i < 8; i++) {
      const x = 16 + (i - 4) * 38;
      if (ui.selectedIcon === i) {
        ctx.strokeStyle = selColor;
        ctx.strokeRect(x - 2.5, H - 11.5, 15, 10);
      }
      SPR.drawMatrix(ctx, MENU_ICONS[i].grid, x, H - 11, 1, false, [iconColor, iconColor, iconColor], state.displayMode, false, ui.selectedIcon === i ? selColor : iconColor);
    }
  }

  function resolveActiveAnimState(forcePose = null) {
    const p = state.pet;
    if (forcePose) return SPR_ASSETS.normalizeAnimState(forcePose);
    if (!p.lightsOn || petAI.behavior === 'YAWN') return 'sleep';
    if (ui.mode === 'EATING') return 'eat';
    if (ui.mode === 'EVOLVING') return 'evolve';
    if (ui.mode === 'TRAINING' || ui.mode === 'TIMING_GAME') return ui.trainFired ? 'attack' : 'train';
    if (ui.mode === 'DODGE_GAME') return ui.screenShake > 0 ? 'hurt' : 'walk';
    if (p.isSick || petAI.behavior === 'SICK') return 'hurt';
    if (petAI.behavior === 'REACT_PET' || petAI.behavior === 'HOP' || petAI.behavior === 'WAVE') return 'happy';
    if (petAI.behavior === 'WALK' || petAI.behavior === 'CHASE_BUG' || petAI.behavior === 'PLAY_BALL' || ui.mode === 'QUEST_MAP') return 'walk';
    return 'idle';
  }

  function drawActiveDigimon(x, y, scale = 2, flipX = false, forcePose = null, tint = null, hopOffsetPx = 0) {
    const p = state.pet;
    const night = isNightTime();

    if (isSpriteMode()) {
      const cx = (x + scale * 8) * S;
      const tSec = frameCount / 60;
      if (p.stage === 0) {
        HD.drawHDEgg(ctx, p.eggType, cx, (y + scale * 8) * S + 6 + hopOffsetPx, scale * 54 * 0.9, p.hatchProgress, tSec);
        return;
      }
      const sp = getActiveSpecies() || CAT.DB.KOROMON;
      const compact = scale <= 1.2;
      const footY = (y + scale * (compact ? 21 : 17.5)) * S;
      const animState = resolveActiveAnimState(forcePose);
      const drawn = SPR_ASSETS.drawPixelSprite(ctx, sp, cx, footY, {
        animState,
        nowMs: currentNowMs,
        flipX,
        compact,
        hopOffsetPx,
        showShadow: !compact,
        showAura: !compact,
        hitFlash: Boolean(tint),
        tintColor: tint
      });
      if (!drawn) {
        // Fallback darurat piksel 16x16 apabila gambar PNG masih memuat / folder sprites tidak ditemukan
        ctx.save();
        SPR_ASSETS.disableSmoothing(ctx);
        ctx.scale(S, S);
        const frames = SPR.getDigimonFrames(sp);
        const mat = (Math.floor(currentNowMs / 450) % 2 === 0) ? frames.idle1 : frames.idle2;
        SPR.drawMatrix(ctx, mat, x, y + Math.round(hopOffsetPx / S), scale, flipX, sp.palette, 'COLOR', night, tint);
        ctx.restore();
      }
      return;
    }

    if (isHDMode()) {
      const cx = (x + scale * 8) * S;
      const cy = (y + scale * 8) * S + hopOffsetPx;
      const hdSize = scale * 54;
      const tSec = frameCount / 60;
      if (p.stage === 0) {
        HD.drawHDEgg(ctx, p.eggType, cx, cy + 6, hdSize * 0.9, p.hatchProgress, tSec);
        return;
      }
      const sp = getActiveSpecies() || CAT.DB.KOROMON;
      let pose = 'IDLE';
      if (forcePose === 'HAPPY' || forcePose === 'EVOLVE' || forcePose === 'EAT') pose = 'HAPPY';
      else if (forcePose === 'BLINK' || forcePose === 'SLEEP') pose = 'SLEEP';
      else if (forcePose === 'ATTACK' || forcePose === 'TRAIN') pose = 'ATTACK';
      else if (petAI.behavior === 'WALK' || petAI.behavior === 'CHASE_BUG' || petAI.behavior === 'PLAY_BALL') pose = 'WALK';
      else if (petAI.behavior === 'SIT') pose = 'SIT';
      else if (petAI.behavior === 'REACT_PET' || petAI.behavior === 'HOP') pose = 'HAPPY';
      HD.drawHDDigimon(ctx, sp, cx, cy, hdSize, {
        flipX,
        time: tSec,
        pose,
        isBlinking: petAI.isBlinking || petAI.behavior === 'YAWN' || forcePose === 'BLINK' || forcePose === 'SLEEP',
        hitFlash: Boolean(tint)
      });
      return;
    }

    if (p.stage === 0) {
      const eggMat = SPR.getEggSprite(p.eggType);
      const eggCfg = CAT.EGG_TYPES[p.eggType] || CAT.EGG_TYPES.PYRO;
      const famPal = (CAT.FAMILIES[eggCfg.family] || CAT.FAMILIES.DRAGON).palettes[0];
      SPR.drawMatrix(ctx, eggMat, x, y, scale, flipX, famPal, state.displayMode, night, tint);
      return;
    }
    const sp = getActiveSpecies() || CAT.DB.KOROMON;
    const frames = SPR.getDigimonFrames(sp);
    let mat = frames.idle1;
    if (forcePose === 'HAPPY' || forcePose === 'EAT' || forcePose === 'EVOLVE' || forcePose === 'ATTACK' || forcePose === 'TRAIN') mat = frames.happy;
    else if (forcePose === 'BLINK' || forcePose === 'SLEEP') mat = frames.blink;
    else if (petAI.isBlinking || petAI.behavior === 'YAWN') mat = frames.blink;
    else if (petAI.behavior === 'REACT_PET' || petAI.behavior === 'HOP') mat = (Math.floor(frameCount / 10) % 2 === 0) ? frames.happy : frames.idle1;
    else mat = (Math.floor(currentNowMs / 450) % 2 === 0) ? frames.idle1 : frames.idle2;

    // Aura sparkle behind Legendary / Mythic / X-Antibody / Ultra Digimon!
    if (state.displayMode === 'COLOR' && (sp.rarity === 'LEGENDARY' || sp.rarity === 'MYTHIC' || sp.category === 'X_ANTIBODY' || sp.stage >= 5)) {
      const pulse = Math.sin(frameCount * 0.12) * 3;
      ctx.fillStyle = sp.category === 'X_ANTIBODY' ? 'rgba(34,211,238,0.22)' : (sp.rarity === 'MYTHIC' ? 'rgba(251,113,133,0.24)' : 'rgba(250,204,21,0.20)');
      ctx.beginPath();
      ctx.arc(x + 16, y + 18, 15 + pulse * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    SPR.drawMatrix(ctx, mat, x, y, scale, flipX, sp.palette, state.displayMode, night, tint);
  }

  function drawSpeciesSprite(sp, x, y, scale = 2, flipX = false, tint = null, forcePose = null) {
    if (!sp) return;
    if (isSpriteMode()) {
      const cx = (x + scale * 8) * S;
      const compact = scale <= 1.2;
      const footY = (y + scale * (compact ? 21 : 17.5)) * S;
      const animState = forcePose ? SPR_ASSETS.normalizeAnimState(forcePose) : 'idle';
      const drawn = SPR_ASSETS.drawPixelSprite(ctx, sp, cx, footY, {
        animState,
        nowMs: currentNowMs + ((sp.seed || 0) % 5) * 90,
        flipX,
        compact,
        showShadow: !compact,
        showAura: !compact,
        hitFlash: Boolean(tint),
        tintColor: tint
      });
      if (!drawn) {
        ctx.save();
        SPR_ASSETS.disableSmoothing(ctx);
        ctx.scale(S, S);
        const frames = SPR.getDigimonFrames(sp);
        const mat = (Math.floor(currentNowMs / 450) % 2 === 0) ? frames.idle1 : frames.idle2;
        SPR.drawMatrix(ctx, mat, x, y, scale, flipX, sp.palette, 'COLOR', isNightTime(), tint);
        ctx.restore();
      }
      return;
    }
    if (isHDMode()) {
      HD.drawHDDigimon(ctx, sp, (x + scale * 8) * S, (y + scale * 8) * S, scale * 54, {
        flipX,
        time: frameCount / 60 + (sp.seed % 10),
        pose: forcePose === 'ATTACK' ? 'ATTACK' : 'IDLE',
        hitFlash: Boolean(tint)
      });
      return;
    }
    const frames = SPR.getDigimonFrames(sp);
    const mat = (Math.floor(currentNowMs / 450) % 2 === 0) ? frames.idle1 : frames.idle2;
    SPR.drawMatrix(ctx, mat, x, y, scale, flipX, sp.palette, state.displayMode, isNightTime(), tint);
  }

  // ==========================================================================
  // 5. EVOLUTION, HATCHING & REINCARNATION
  // ==========================================================================
  function triggerEvolution(force = false, explicitTargetId = null) {
    const p = state.pet;
    if (p.stage >= 6 && !explicitTargetId) return false;
    if (p.stage === 0 && !force && p.hatchProgress < 100) return false;

    if (p.stage > 0 && !force && !explicitTargetId) {
      const reqAge = (CAT.STAGE_INFO[p.stage] && CAT.STAGE_INFO[p.stage].reqAge) || 999;
      if (p.ageHours < reqAge) return false;
    }

    const nextId = explicitTargetId || CAT.determineNextEvolution(p, { isNight: isNightTime(), weather: state.weather });
    if (!nextId || !CAT.DB[nextId]) return false;

    const nextSp = CAT.DB[nextId];
    p.stage = nextSp.stage;
    p.speciesId = nextSp.id;
    p.name = nextSp.name;
    p.attr = nextSp.attr;
    p.dp = p.maxDp;
    p.mood = 5;
    p.isSick = false;
    delete p.bossHatchId;

    const isNew = unlockDigidex(nextSp.id);
    ui.mode = 'EVOLVING';
    ui.animTimer = 68;
    SFX.playEvolution();
    setTimeout(() => SFX.playDigimonCry(nextSp), 720);
    triggerHaptic([60, 40, 60, 40, 130]);
    setPartnerSpeech(`✨ DIGIVOLVE! Menjadi ${nextSp.fullName}!${isNew ? ' (BARU DI DIGIDEX!)' : ''}`);
    saveGame();
    return true;
  }

  function selectNewEgg(eggType, bossHatchId = null) {
    const p = state.pet;
    p.uid = 'pet_' + Date.now().toString(36);
    p.stage = 0;
    p.eggType = eggType || 'PYRO';
    p.eggSeed = Math.floor(Math.random() * 99999);
    p.bossHatchId = bossHatchId;
    p.speciesId = null;
    p.name = bossHatchId ? (CAT.DB[bossHatchId]?.name || bossHatchId) : (p.eggType + ' EGG');
    p.attr = 'NONE';
    p.ageHours = 0;
    p.weight = 5;
    p.hunger = 3;
    p.strength = 2;
    p.mood = 4;
    p.bondExp = 0;
    p.bondLevel = 1;
    p.dp = 20;
    p.maxDp = 25;
    p.trainCount = 0;
    p.wins = 0;
    p.battles = 0;
    p.careMistakes = 0;
    p.poopCount = 0;
    p.isSick = false;
    p.isSleepy = false;
    p.lightsOn = true;
    p.hatchProgress = 0;
    document.getElementById('lcdWrapper').classList.remove('lights-off');
    state.initialized = true;
    setPartnerSpeech('Digitama baru muncul! Goyang atau ketuk layar untuk menetaskannya!');
    saveGame();
  }

  // ==========================================================================
  // 6. CLASSIC 8 MENUS, 3 TRAINING MINI-GAMES, 12-BIOME QUEST & ACTIVE BATTLE
  // ==========================================================================
  function executeMenuIcon(index) {
    const item = MENU_ICONS[index];
    if (!item) return;

    if (state.pet.stage === 0 && !['STATUS', 'LIGHT', 'SCAN'].includes(item.id)) {
      SFX.beepAlert();
      showMessage(['TELUR BELUM', 'MENETAS!', 'GOYANG / KETUK!']);
      return;
    }

    switch (item.id) {
      case 'STATUS':
        ui.mode = 'STATUS';
        ui.statusPage = 0;
        break;
      case 'FEED':
        if (!state.pet.lightsOn) return showMessage(['SEDANG TIDUR!']);
        ui.mode = 'FEED_MENU';
        ui.feedChoice = 0;
        break;
      case 'TRAIN':
        if (!state.pet.lightsOn || state.pet.isSick) {
          return showMessage([state.pet.isSick ? 'SEDANG SAKIT!' : 'SEDANG TIDUR!']);
        }
        ui.mode = 'TRAIN_SELECT';
        ui.trainMenuChoice = 0;
        break;
      case 'QUEST':
        if (!state.pet.lightsOn || state.pet.isSick) {
          return showMessage([state.pet.isSick ? 'OBATI DULU!' : 'SEDANG TIDUR!']);
        }
        if (state.pet.dp < 1) {
          SFX.beepAlert();
          return showMessage(['DP HABIS!', 'TIDUR / MAKAN', 'PROTEIN!']);
        }
        ui.mode = 'QUEST_MAP';
        SFX.setBgmTheme('QUEST');
        break;
      case 'FLUSH':
        ui.mode = 'FLUSHING';
        ui.animTimer = 32;
        state.pet.poopCount = 0;
        state.pet.mood = Math.min(5, (state.pet.mood || 3) + 1);
        SFX.playSplash();
        setPartnerSpeech('Segar dan bersih lagi! Makasih Tamer!');
        saveGame();
        break;
      case 'MEDIC':
        if (state.pet.isSick) {
          state.pet.isSick = false;
          state.pet.mood = Math.min(5, (state.pet.mood || 2) + 2);
          addBondExp(10);
          SFX.playHappy();
          setPartnerSpeech('Hore! Badanku sembuh dan bugar lagi!');
          saveGame();
          showMessage(['SEMBUH!', 'DIGIMON SEHAT!']);
        } else {
          SFX.beepCancel();
          showMessage(['TIDAK SAKIT!']);
        }
        break;
      case 'LIGHT':
        state.pet.lightsOn = !state.pet.lightsOn;
        document.getElementById('lcdWrapper').classList.toggle('lights-off', !state.pet.lightsOn);
        if (!state.pet.lightsOn && state.pet.isSleepy) {
          state.pet.isSleepy = false;
          state.pet.dp = state.pet.maxDp;
          state.pet.mood = Math.min(5, (state.pet.mood || 3) + 1);
          addBondExp(8);
          SFX.playHappy();
          setPartnerSpeech('Zzz... tidur nyenyak, DP penuh!');
        } else {
          SFX.beepConfirm();
          setPartnerSpeech(state.pet.lightsOn ? 'Selamat pagi! Siap bermain lagi!' : 'Lampu dimatikan... Zzz...');
        }
        saveGame();
        break;
      case 'SCAN':
        openScannerModal();
        break;
    }
  }

  function feedPet(type) {
    const p = state.pet;
    if (type === 'MEAT') {
      if (p.hunger >= 4) {
        SFX.beepCancel();
        return showMessage(['SUDAH KENYANG!']);
      }
      p.hunger = Math.min(4, p.hunger + 1);
      p.weight = Math.min(99, p.weight + 1);
      p.mood = Math.min(5, (p.mood || 3) + 1);
      addBondExp(5);
      ui.feedChoice = 0;
      setPartnerSpeech('Nyam nyam! Daging digitalnya lezat sekali!');
    } else if (type === 'PROTEIN') {
      p.strength = Math.min(4, p.strength + 1);
      p.weight = Math.min(99, p.weight + 2);
      p.dp = Math.min(p.maxDp, p.dp + 6);
      ui.feedChoice = 1;
      setPartnerSpeech('Power up! Energi dan DP bertambah!');
    } else if (type === 'CANDY') {
      if ((state.inventory.BOND_CANDY || 0) <= 0) {
        SFX.beepCancel();
        return showMessage(['PERMEN HABIS!', 'BELI DI SHOP!']);
      }
      state.inventory.BOND_CANDY--;
      p.mood = 5;
      p.hunger = Math.min(4, p.hunger + 1);
      addBondExp(25);
      ui.feedChoice = 2;
      setPartnerSpeech('Manis banget! Ikatan kita melonjak drastis!');
    }
    ui.mode = 'EATING';
    ui.animTimer = 36;
    SFX.playCrunch();
    setTimeout(() => SFX.playHappy(), 240);
    saveGame();
  }

  // --- MINI-GAME 1: POWER SHAKE ---
  function startPowerTraining() {
    ui.mode = 'TRAINING';
    ui.trainTimer = 4.5;
    ui.trainPower = 0;
    ui.trainFired = false;
    ui.projX = 36;
    ui.targetHit = false;
    SFX.beepConfirm();
  }

  function finishTraining(success, mega, labelOverride = null) {
    const p = state.pet;
    ui.targetHit = success;
    ui.mode = 'TRAIN_RESULT';
    ui.animTimer = 45;
    p.weight = Math.max(5, p.weight - 1);

    if (success) {
      const bits = mega ? 65 : 30;
      p.strength = Math.min(4, p.strength + 1);
      p.trainCount += mega ? 2 : 1;
      p.mood = Math.min(5, (p.mood || 3) + 1);
      state.digiBits += bits;
      addBondExp(mega ? 14 : 8);
      ui.trainRewardSummary = (labelOverride || (mega ? 'MEGA HIT!' : 'BERHASIL!')) + '|BITS +' + bits;
      SFX.playVictory();
      triggerHaptic([35, 25, 75]);
      setPartnerSpeech(`Latihan berhasil! (+${bits} Bits & Strength naik!)`);
    } else {
      ui.trainRewardSummary = 'KURANG KUAT!|COBA LAGI!';
      SFX.beepCancel();
    }
    saveGame();
    setTimeout(() => triggerEvolution(false), 1650);
  }

  // --- MINI-GAME 2: METEOR DODGE ---
  function startDodgeTraining() {
    ui.mode = 'DODGE_GAME';
    ui.dodge = {
      timer: 7.5,
      playerX: 68,
      meteors: [],
      hits: 0,
      dodged: 0
    };
    SFX.beepConfirm();
  }

  function updateDodgeGame(dt) {
    const d = ui.dodge;
    d.timer = Math.max(0, d.timer - dt);
    if (frameCount % 16 === 0) {
      d.meteors.push({ x: 14 + Math.random() * 130, y: 10, vy: 1.5 + Math.random() * 1.1 });
    }
    for (let i = d.meteors.length - 1; i >= 0; i--) {
      const m = d.meteors[i];
      m.y += m.vy;
      if (m.y >= 72 && m.y <= 98 && Math.abs(m.x - (d.playerX + 12)) < 14) {
        d.hits++;
        d.meteors.splice(i, 1);
        ui.screenShake = 8;
        SFX.playHit();
        triggerHaptic(35);
      } else if (m.y > 106) {
        d.dodged++;
        d.meteors.splice(i, 1);
      }
    }
    if (d.timer <= 0) {
      const mega = d.hits === 0 && d.dodged >= 6;
      const win = d.hits <= 2;
      finishTraining(win, mega, mega ? 'PERFECT DODGE!' : (win ? 'LINCAH!' : 'KENA METEOR!'));
    }
  }

  // --- MINI-GAME 3: CRIT TIMING ---
  function startTimingTraining() {
    ui.mode = 'TIMING_GAME';
    ui.timing = {
      round: 1,
      score: 0,
      cursor: 0,
      dir: 1,
      speed: 2.8,
      flashTimer: 0,
      lastLabel: ''
    };
    SFX.beepConfirm();
  }

  function pressTimingStop() {
    const t = ui.timing;
    if (t.flashTimer > 0) return;
    const dist = Math.abs(t.cursor - 50);
    if (dist <= 10) {
      t.score += 2;
      t.lastLabel = 'PERFECT CRIT!';
      SFX.playCrit();
      spawnParticles(80, 56, 'SPARK', 10, '#fde047');
    } else if (dist <= 24) {
      t.score += 1;
      t.lastLabel = 'GOOD HIT!';
      SFX.beepConfirm();
    } else {
      t.lastLabel = 'MISS!';
      SFX.beepCancel();
    }
    t.flashTimer = 28;
  }

  // --- QUEST & 12-BIOME EXPLORATION ---
  function advanceQuestStep() {
    const p = state.pet;
    const areaObj = CAT.BIOMES[Math.min(CAT.BIOMES.length - 1, Math.max(0, (p.questArea || 1) - 1))];
    p.questSteps += 1;
    p.dp = Math.max(0, p.dp - 1);
    SFX.playFootstep();
    triggerHaptic(18);

    if (p.questSteps >= areaObj.stepsNeeded) {
      const bossSp = CAT.DB[areaObj.bossId] || CAT.DB.TYRANNOMON;
      const bossHp = Math.round(bossSp.hp * 1.15);
      const bossAtk = Math.round(bossSp.atk * 0.72);
      startBattle(true, bossSp, areaObj.bossName, bossHp, bossAtk, areaObj.bitsReward);
      return;
    }

    const roll = Math.random();
    if (roll < 0.48) {
      // Wild Encounter from 2,048 Catalog matching this Biome!
      const wildSp = CAT.pickWildForBiome(p.questArea || 1, state.weather, p.stage);
      const mult = 0.72 + (p.questArea * 0.04);
      const eHp = Math.max(20, Math.round(wildSp.hp * mult));
      const eAtk = Math.max(5, Math.round(wildSp.atk * 0.52));
      const bits = 35 + wildSp.stage * 22 + (CAT.RARITIES[wildSp.rarity]?.stars || 1) * 14;
      startBattle(false, wildSp, wildSp.name, eHp, eAtk, bits);
    } else if (roll < 0.62) {
      // Digital Treasure Chest!
      const bonusBits = 45 + p.questArea * 20;
      state.digiBits += bonusBits;
      let extra = '';
      if (Math.random() < 0.35) {
        const drops = ['COURAGE','FRIENDSHIP','LOVE','KNOWLEDGE','HOPE','LIGHT','BOND_CANDY','SCAN_AMP','POWER_CHIP'];
        const pick = drops[Math.floor(Math.random() * drops.length)];
        state.inventory[pick] = (state.inventory[pick] || 0) + 1;
        extra = '+1 ' + pick;
      }
      SFX.playHappy();
      saveGame();
      showMessage(['PETI DIGITAL!', '+' + bonusBits + ' BITS', extra || 'LANJUT JALAN!'], () => { ui.mode = 'QUEST_MAP'; });
    } else if (roll < 0.70) {
      // Healing Data Spring!
      p.dp = p.maxDp;
      p.mood = 5;
      SFX.playSplash();
      saveGame();
      showMessage(['MATA AIR DATA!', 'DP & MOOD', 'TERPULIH PENUH!'], () => { ui.mode = 'QUEST_MAP'; });
    } else {
      saveGame();
    }
  }

  function getAttributeMultiplier(atkAttr, defAttr) {
    if (atkAttr === 'VACCINE' && defAttr === 'VIRUS') return 1.25;
    if (atkAttr === 'VIRUS' && defAttr === 'DATA') return 1.25;
    if (atkAttr === 'DATA' && defAttr === 'VACCINE') return 1.25;
    if (defAttr === 'VACCINE' && atkAttr === 'VIRUS') return 0.85;
    if (defAttr === 'VIRUS' && atkAttr === 'DATA') return 0.85;
    if (defAttr === 'DATA' && atkAttr === 'VACCINE') return 0.85;
    return 1.0;
  }

  function startBattle(isBoss, enemySpecies, enemyName, enemyHp, enemyAtk, bitsReward, onlineMeta = null) {
    const stats = getPetCombatStats();
    const mySp = getActiveSpecies();
    // Rebalanced scaling agar setiap duel berlangsung seru 3–5 ronde (Wild) & 5–7 ronde (Boss) — tidak pernah 1-hit KO!
    const minEnemyHp = isBoss
      ? Math.round(stats.atk * 5.2 + stats.hp * 0.35)
      : Math.round(stats.atk * 3.4 + stats.hp * 0.22);
    const finalEnemyHp = Math.max(Math.round(enemyHp * (isBoss ? 1.35 : 1.2)), minEnemyHp);
    const enemyDef = Math.max(8, Math.round(((enemySpecies && enemySpecies.def) || (stats.def * 0.85)) * (isBoss ? 1.15 : 0.95)));

    const minFairEnemyAtk = Math.max(8, Math.round(stats.hp * (isBoss ? 0.22 : 0.17)));
    const maxFairEnemyAtk = Math.max(12, Math.round(stats.hp * (isBoss ? 0.34 : 0.27)));
    const finalEnemyAtk = Math.min(maxFairEnemyAtk, Math.max(minFairEnemyAtk, Math.round(enemyAtk * (isBoss ? 1.15 : 1.02))));

    SFX.setBgmTheme('BATTLE');
    ui.mode = 'BATTLE_INTRO';
    ui.battle = {
      isBoss,
      onlineMeta,
      bossId: isBoss && enemySpecies ? enemySpecies.id : null,
      enemySpecies,
      enemyName: enemyName || (enemySpecies ? enemySpecies.name : 'VIRUS'),
      enemyHp: finalEnemyHp,
      enemyMaxHp: finalEnemyHp,
      displayEnemyHp: finalEnemyHp,
      enemyAtk: finalEnemyAtk,
      enemyDef,
      enemyAttr: enemySpecies ? enemySpecies.attr : 'VIRUS',
      enemySpecial: false,
      enemyGuarded: false,
      bitsReward,
      playerHp: stats.hp,
      playerMaxHp: stats.hp,
      displayPlayerHp: stats.hp,
      playerStage: mySp ? mySp.stage : state.pet.stage,
      introTimer: 42,
      introMax: 42,
      shakeTimer: 2.2,
      shakeBoost: 0,
      turnCount: 1,
      turnPhase: 'PLAYER_CHARGE',
      phaseTimer: 20,
      phaseMax: 20,
      hitStop: 0,
      shotX: 38,
      isSuperShot: false,
      isBeamShot: false,
      lungeP: 0,
      lungeE: 0,
      knockP: 0,
      knockE: 0,
      hitFlashP: 0,
      hitFlashE: 0,
      impactPos: { x: 118, y: 60 },
      impactColors: ['#f97316', '#fde047', '#ffffff'],
      impactCrit: false,
      barrierTimer: 0,
      barrierParry: false,
      clashTriggered: false,
      clashPos: 50,
      guarded: false,
      parried: false,
      captureAttempted: false,
      captured: false,
      capturePulse: 0,
      captureSuccess: false,
      specialUsed: false,
      koWinner: null, // 'PLAYER' or 'ENEMY'
      resultWin: false,
      rewardLines: []
    };
    SFX.beepAlert();
    if (enemySpecies) setTimeout(() => SFX.playDigimonCry(enemySpecies), 240);
    triggerHaptic([40, 30, 40]);
    setPartnerSpeech(`⚔️ Pertarungan vs ${enemySpecies ? enemySpecies.fullName : enemyName}! Siapkan energi!`);
  }

  function enterBattlePhase(phase, duration) {
    const b = ui.battle;
    b.turnPhase = phase;
    b.phaseTimer = duration;
    b.phaseMax = Math.max(1, duration);
  }

  function attemptBattleCapture() {
    const b = ui.battle;
    if (ui.mode !== 'BATTLE_FIGHT' || b.isBoss || !b.enemySpecies || b.captureAttempted) return;
    if (!['PLAYER_CHARGE', 'PLAYER_SHOT', 'TURN_PAUSE', 'TURN_PAUSE_P'].includes(b.turnPhase)) return;
    if (b.enemyHp / b.enemyMaxHp > 0.70) {
      spawnFloatingText(80, 34, 'HP > 70%!', '#f87171');
      SFX.beepCancel();
      return;
    }
    b.captureAttempted = true;
    b.shotX = 36;
    enterBattlePhase('CAPTURE_THROW', 32);
    SFX.playCapture();
    setPartnerSpeech(`📡 Melempar Digi-Scan Ring ke ${b.enemySpecies.fullName}!`);
  }

  function attemptBattleGuard() {
    const b = ui.battle;
    if (ui.mode !== 'BATTLE_FIGHT') return;

    // During Beam Clash, pressing B/C/Shake pushes the beam toward the enemy!
    if (b.turnPhase === 'BEAM_CLASH') {
      b.clashPos = Math.min(92, b.clashPos + 6.2);
      SFX.playClashSpark();
      triggerHaptic(14);
      spawnParticles(30 + b.clashPos, 60, 'SPARK', 4, '#fde047');
      return;
    }

    if (b.turnPhase !== 'ENEMY_SHOT' || b.guarded || b.parried) return;
    if (b.shotX >= 34 && b.shotX <= 72) {
      if (b.shotX <= 50) {
        b.parried = true;
        b.barrierTimer = 36;
        b.barrierParry = true;
        spawnFloatingText(34, 38, '⚡ PARRY!', '#fde047');
        spawnParticles(38, 60, 'SPARK', 12, '#fde047');
        SFX.playCrit();
      } else {
        b.guarded = true;
        b.barrierTimer = 34;
        b.barrierParry = false;
        spawnFloatingText(34, 38, '🛡️ GUARD!', '#38bdf8');
        spawnParticles(38, 60, 'SPARK', 8, '#38bdf8');
        SFX.playGuard();
      }
      triggerHaptic(28);
    }
  }

  function completeBattleVictory(capturedDirect = false) {
    const b = ui.battle;
    const p = state.pet;
    p.battles++;
    p.wins++;
    p.mood = Math.min(5, (p.mood || 3) + 1);
    addBondExp(b.isBoss ? 24 : 12);
    state.digiBits += b.bitsReward;
    b.resultWin = true;
    b.rewardLines = ['+' + b.bitsReward + ' BITS'];

    if (b.onlineMeta) {
      const om = b.onlineMeta;
      state.online.onlineBattles = (state.online.onlineBattles || 0) + 1;
      state.online.onlineWins = (state.online.onlineWins || 0) + 1;
      const bpGain = om.bpReward || 25;
      state.online.bp = (state.online.bp || 1000) + bpGain;
      b.rewardLines.push('ONLINE +' + bpGain + ' BP!');

      if (om.type === 'DAILY_RAID' && om.dateKey) {
        state.online.lastRaidDate = om.dateKey;
        state.inventory.X_PROGRAM = (state.inventory.X_PROGRAM || 0) + 1;
        if (b.enemySpecies) addScanData(b.enemySpecies.id, 60);
        b.rewardLines.push('+1 X-SERUM & SCAN!');
      } else if (om.type === 'DAILY_ARENA' && om.dateKey && om.arenaTier) {
        const arr = state.online.arenaCleared[om.dateKey] || [];
        if (!arr.includes(om.arenaTier)) arr.push(om.arenaTier);
        state.online.arenaCleared[om.dateKey] = arr;
        if (b.enemySpecies) addScanData(b.enemySpecies.id, 50);
      } else if (om.type === 'PVP_LINK' || om.type === 'LIVE_P2P') {
        if (b.enemySpecies) {
          const scanRes = addScanData(b.enemySpecies.id, 65);
          b.rewardLines.push(scanRes.converted ? 'TEREKAM KE BANK!' : ('SCAN ' + scanRes.total + '%'));
        }
        if (om.type === 'LIVE_P2P' && ONLINE) {
          ONLINE.room.send('EMOTE', { text: `🏆 ${state.online.tamerName} memenangkan Live Duel!` });
        }
      }
      setPartnerSpeech(`🌐 Menang Online! Rating +${bpGain} BP (Total ${state.online.bp} BP)!`);
    } else if (b.isBoss && b.bossId) {
      state.bossFragments[b.bossId] = Math.min(100, (state.bossFragments[b.bossId] || 0) + 50);
      b.rewardLines.push('BOSS DATA ' + state.bossFragments[b.bossId] + '%');
      const unlockedNew = p.questArea + 1;
      if (unlockedNew <= CAT.BIOMES.length && unlockedNew > (state.unlockedArea || 1)) {
        state.unlockedArea = unlockedNew;
        b.rewardLines.push('ZONA ' + unlockedNew + ' TERBUKA!');
      }
      if (p.questArea < CAT.BIOMES.length) p.questArea++;
      p.questSteps = 0;
    } else if (b.enemySpecies) {
      const amp = (state.inventory.SCAN_AMP || 0) > 0 ? 1.6 : 1.0;
      const baseScan = capturedDirect ? 100 : Math.round((45 + Math.floor(Math.random() * 35)) * amp);
      const scanRes = addScanData(b.enemySpecies.id, baseScan);
      if (capturedDirect || scanRes.converted) {
        b.rewardLines.push('TERTANGKAP!');
        b.rewardLines.push(b.enemySpecies.name);
        setPartnerSpeech(`🎉 Berhasil merekrut ${b.enemySpecies.fullName} ke Digi-Bank & Digi-Dex!`);
      } else {
        b.rewardLines.push('SCAN ' + scanRes.total + '%');
        setPartnerSpeech(`Menang! Scan Data ${b.enemySpecies.fullName} kini ${scanRes.total}%!`);
      }
    }

    ui.mode = 'BATTLE_END';
    ui.animTimer = 140;
    SFX.playVictory();
    SFX.setBgmTheme('HOME');
    saveGame();
  }

  function completeBattleDefeat() {
    const b = ui.battle;
    const p = state.pet;
    p.battles++;
    if (b.onlineMeta) {
      state.online.onlineBattles = (state.online.onlineBattles || 0) + 1;
      state.online.bp = Math.max(800, (state.online.bp || 1000) - 10);
    }
    p.mood = Math.max(0, (p.mood || 3) - 1);
    b.resultWin = false;
    b.rewardLines = ['KALAH...', 'LATIHAN LAGI!'];
    ui.mode = 'BATTLE_END';
    ui.animTimer = 120;
    SFX.beepCancel();
    SFX.setBgmTheme('HOME');
    setPartnerSpeech('Aduh kalah... ayo latihan & makan dulu lalu balas!');
    saveGame();
  }

  function applyPlayerHitToEnemy(bonusMult = 1.0, forcedLabel = null) {
    const b = ui.battle;
    const p = state.pet;
    const stats = getPetCombatStats();
    const mySp = getActiveSpecies();
    const attrMult = getAttributeMultiplier(p.attr, b.enemyAttr);
    const isSuper = b.isSuperShot;
    const isCrit = bonusMult > 1.2 || Math.random() < (0.14 + (p.bondLevel || 1) * 0.018);

    // Hitung DEF musuh & peluang Enemy Guard agar musuh terasa tangguh dan cerdas!
    const defFactor = 100 / (100 + (b.enemyDef || 12) * 0.70);
    const shakeFactor = 0.80 + (b.shakeBoost / 100) * 0.30;
    const enemyGuarded = !isSuper && !forcedLabel && Math.random() < (b.isBoss ? 0.24 : 0.16);
    b.enemyGuarded = enemyGuarded;

    let dmg = Math.max(
      4,
      Math.round(
        stats.atk *
        shakeFactor *
        defFactor *
        attrMult *
        (isSuper ? 1.15 : 1.0) *
        (isCrit ? 1.26 : 1.0) *
        (enemyGuarded ? 0.65 : 1.0) *
        bonusMult
      )
    );

    // Anti 1-Hit KO pada Turn 1 agar musuh selalu sempat bertarung & membalas!
    if (b.turnCount === 1) {
      const turn1Cap = Math.max(8, Math.round(b.enemyMaxHp * (b.isBoss ? 0.28 : 0.42)));
      dmg = Math.min(dmg, turn1Cap);
    }

    if (isSuper) {
      b.shakeBoost = Math.max(0, b.shakeBoost - 65);
    }

    b.enemyHp = Math.max(0, b.enemyHp - dmg);
    b.hitFlashE = enemyGuarded ? 10 : 18;
    b.knockE = enemyGuarded ? 6 : (isCrit || isSuper ? 18 : 12);
    b.hitStop = enemyGuarded ? 2 : (isCrit || isSuper ? 4 : 2);
    b.impactPos = { x: 122, y: 60 };
    b.impactColors = enemyGuarded ? ['#38bdf8', '#e2e8f0', '#ffffff'] : (mySp ? mySp.palette : ['#f97316', '#fde047', '#ffffff']);
    b.impactCrit = (isCrit || isSuper) && !enemyGuarded;
    ui.screenShake = enemyGuarded ? 3 : (isCrit || isSuper ? 10 : 6);

    spawnParticles(122, 58, 'SPARK', enemyGuarded ? 8 : (isCrit || isSuper ? 16 : 10), enemyGuarded ? '#38bdf8' : (isCrit ? '#fde047' : b.impactColors[0]));
    const dmgLabel = enemyGuarded
      ? ('🛡️ GUARD -' + dmg)
      : ((forcedLabel ? forcedLabel + ' ' : (isSuper ? 'SUPER! ' : (isCrit ? 'CRIT! ' : ''))) + '-' + dmg);
    spawnFloatingText(112, 34, dmgLabel, enemyGuarded ? '#38bdf8' : (isCrit || isSuper ? '#fde047' : '#ffffff'));
    if (enemyGuarded) SFX.playGuard();
    else if (isCrit || isSuper) { SFX.playCrit(); setTimeout(() => SFX.playExplosion(), 70); }
    else SFX.playExplosion();
    triggerHaptic(enemyGuarded ? 20 : (isCrit || isSuper ? [45, 25, 65] : 35));

    enterBattlePhase('IMPACT_PLAYER', isCrit || isSuper ? 24 : 20);
  }

  function applyEnemyHitToPlayer(bonusMult = 1.0) {
    const b = ui.battle;
    const p = state.pet;
    const stats = getPetCombatStats();
    const enemyAttrMult = getAttributeMultiplier(b.enemyAttr, p.attr);
    const enemyCrit = !b.guarded && !b.parried && Math.random() < (b.isBoss ? 0.22 : 0.14);
    const playerDefFactor = 100 / (100 + stats.def * 0.55);
    let dmg = Math.max(
      4,
      Math.round(
        b.enemyAtk *
        playerDefFactor *
        enemyAttrMult *
        (b.enemySpecial ? 1.38 : 1.0) *
        (enemyCrit ? 1.22 : 1.0) *
        bonusMult
      )
    );

    if (b.parried) {
      dmg = Math.max(1, Math.round(dmg * 0.18));
      const counter = Math.min(Math.round(b.enemyMaxHp * 0.28), Math.max(6, Math.round(stats.atk * 0.65)));
      b.enemyHp = Math.max(0, b.enemyHp - counter);
      b.hitFlashE = 18;
      b.knockE = 14;
      spawnParticles(120, 58, 'SPARK', 16, '#fde047');
      spawnFloatingText(114, 34, 'COUNTER -' + counter + '!', '#38bdf8');
    } else if (b.guarded) {
      dmg = Math.max(2, Math.round(dmg * 0.45));
    }

    b.playerHp = Math.max(0, b.playerHp - dmg);
    b.hitFlashP = b.guarded || b.parried ? 8 : 16;
    b.knockP = b.parried ? 4 : (b.guarded ? 7 : 13);
    b.hitStop = b.parried || enemyCrit || b.enemySpecial ? 3 : 2;
    b.impactPos = { x: 28, y: 60 };
    b.impactColors = b.parried ? ['#fde047', '#38bdf8', '#ffffff'] : (b.enemySpecies ? b.enemySpecies.palette : ['#a855f7', '#f43f5e', '#fde047']);
    b.impactCrit = !b.guarded && !b.parried && (enemyCrit || b.enemySpecial);
    ui.screenShake = b.guarded ? 3 : (b.enemySpecial || enemyCrit ? 10 : 7);

    spawnParticles(28, 58, 'SPARK', b.guarded ? 6 : (b.enemySpecial ? 16 : 12), b.parried ? '#fde047' : '#fb7185');
    const prefix = b.parried ? 'PARRY ' : (b.guarded ? 'BLOCK ' : (b.enemySpecial ? 'SPECIAL! ' : (enemyCrit ? 'CRIT! ' : '')));
    spawnFloatingText(30, 34, prefix + '-' + dmg, b.parried ? '#fde047' : '#fb7185');
    SFX.playExplosion();
    triggerHaptic(b.guarded ? 20 : 45);

    enterBattlePhase('IMPACT_ENEMY', 22);
  }

  function updateBattleFight() {
    const b = ui.battle;
    const mySp = getActiveSpecies();

    // Smooth & snappy trailing HP bar animation!
    if (b.displayEnemyHp > b.enemyHp) b.displayEnemyHp = Math.max(b.enemyHp, b.displayEnemyHp - Math.max(1.2, (b.displayEnemyHp - b.enemyHp) * 0.22));
    if (b.displayPlayerHp > b.playerHp) b.displayPlayerHp = Math.max(b.playerHp, b.displayPlayerHp - Math.max(1.2, (b.displayPlayerHp - b.playerHp) * 0.22));

    // Smooth decay of hit flashes, barrier dome, lunges & knockbacks
    if (b.hitFlashP > 0) b.hitFlashP--;
    if (b.hitFlashE > 0) b.hitFlashE--;
    if (b.barrierTimer > 0) b.barrierTimer--;
    if (b.lungeP > 0) b.lungeP = Math.max(0, b.lungeP - 0.8);
    if (b.lungeE > 0) b.lungeE = Math.max(0, b.lungeE - 0.8);
    if (b.knockP > 0) b.knockP = Math.max(0, b.knockP - 0.7);
    if (b.knockE > 0) b.knockE = Math.max(0, b.knockE - 0.7);

    // Hit-stop impact freeze for heavy anime punch!
    if (b.hitStop > 0) {
      b.hitStop--;
      return;
    }

    // --- PHASE 1: PLAYER CHARGE ---
    if (b.turnPhase === 'PLAYER_CHARGE') {
      if (b.phaseTimer === b.phaseMax) {
        SFX.playChargeUp();
        b.isSuperShot = (!b.specialUsed && b.shakeBoost >= 75) || (b.turnCount % 3 === 0);
      }
      b.phaseTimer--;
      if (b.phaseTimer <= 0) {
        if (b.isSuperShot) {
          b.specialUsed = true;
          b.isBeamShot = true;
          SFX.playSpecialCutIn();
          if (mySp) setTimeout(() => SFX.playDigimonCry(mySp), 120);
          setPartnerSpeech(`⚡ ${mySp ? mySp.fullName : state.pet.name} melepaskan ${mySp ? mySp.skill : 'MEGA BLAST'}!`);
          enterBattlePhase('SKILL_CUTIN', 32);
        } else {
          b.isBeamShot = false;
          b.shotX = 36;
          b.lungeP = 12;
          SFX.playBeamFire();
          enterBattlePhase('PLAYER_SHOT', 26);
        }
      }
      return;
    }

    // --- PHASE 1B: ANIME SPECIAL SKILL CUT-IN ---
    if (b.turnPhase === 'SKILL_CUTIN') {
      b.phaseTimer--;
      if (b.phaseTimer <= 0) {
        b.shotX = 38;
        b.lungeP = 14;
        SFX.playBeamFire();
        enterBattlePhase('PLAYER_SHOT', 24);
      }
      return;
    }

    // --- PHASE 2: PLAYER PROJECTILE / SPECIAL BEAM ---
    if (b.turnPhase === 'PLAYER_SHOT') {
      if (b.isBeamShot) {
        b.phaseTimer--;
        b.shotX = Math.min(116, 38 + (1 - b.phaseTimer / b.phaseMax) * 95);
        if (frameCount % 3 === 0) spawnParticles(b.shotX, 60, 'SPARK', 2, '#fde047');
        if (b.phaseTimer <= 0) applyPlayerHitToEnemy(1.18);
      } else {
        b.shotX += 3.4;
        if (frameCount % 4 === 0) spawnParticles(b.shotX - 6, 60, 'SPARK', 1, mySp ? mySp.palette[1] : '#fde047');

        // Epic Beam Clash Event! Triggers once on Turn 2+ (guaranteed on Boss, 55% on wild if enemy healthy)
        if (!b.clashTriggered && b.shotX >= 74 && b.enemyHp > b.enemyMaxHp * 0.25 && (b.isBoss || (b.turnCount >= 2 && Math.random() < 0.55))) {
          b.clashTriggered = true;
          b.clashPos = 50;
          SFX.playSpecialCutIn();
          setPartnerSpeech('💥 ADU BEAM! Cepat tekan B / SHAKE bertubi-tubi untuk mendorong musuh!');
          enterBattlePhase('BEAM_CLASH', 96);
          return;
        }

        if (b.shotX >= 110) {
          applyPlayerHitToEnemy(1.0);
        }
      }
      return;
    }

    // --- PHASE 2B: INTERACTIVE ANIME BEAM CLASH! ---
    if (b.turnPhase === 'BEAM_CLASH') {
      b.phaseTimer--;
      // Enemy pushes back steadily (lebih menantang!)
      b.clashPos = Math.max(12, b.clashPos - (b.isBoss ? 0.56 : 0.44));
      if (frameCount % 6 === 0) {
        SFX.playClashSpark();
        spawnParticles(30 + b.clashPos, 60, 'SPARK', 3, '#ffffff');
      }
      ui.screenShake = 2;

      if (b.clashPos >= 88 || (b.phaseTimer <= 0 && b.clashPos >= 50)) {
        applyPlayerHitToEnemy(1.32, 'CLASH WIN!');
      } else if (b.clashPos <= 14 || b.phaseTimer <= 0) {
        b.guarded = false;
        b.parried = false;
        applyEnemyHitToPlayer(1.22);
      }
      return;
    }

    // --- PHASE 3: PLAYER IMPACT SHOCKWAVE ---
    if (b.turnPhase === 'IMPACT_PLAYER') {
      b.phaseTimer--;
      if (b.phaseTimer <= 0) {
        if (b.enemyHp <= 0) {
          b.koWinner = 'PLAYER';
          SFX.playKODissolve();
          enterBattlePhase('KO_FINISHER', 44);
        } else {
          enterBattlePhase('TURN_PAUSE', 12);
        }
      }
      return;
    }

    // --- PHASE 4: BREATHING PAUSE BEFORE ENEMY TURN ---
    if (b.turnPhase === 'TURN_PAUSE') {
      b.phaseTimer--;
      if (b.phaseTimer <= 0) {
        SFX.playChargeUp();
        b.guarded = false;
        b.parried = false;
        b.enemySpecial = b.isBoss ? (b.turnCount % 2 === 0) : (b.turnCount % 3 === 0);
        setPartnerSpeech(b.enemySpecial
          ? `🔥 AWAS! ${b.enemyName} mengisi JURUS SPESIAL! Wajib tekan C / B untuk GUARD / PARRY!`
          : `⚠️ ${b.enemyName} mengisi serangan! Siap tekan C / B untuk GUARD / PARRY!`);
        enterBattlePhase('ENEMY_CHARGE', b.enemySpecial ? 22 : 24);
      }
      return;
    }

    // --- PHASE 5: ENEMY CHARGE TELEGRAPH ---
    if (b.turnPhase === 'ENEMY_CHARGE') {
      b.phaseTimer--;
      if (b.phaseTimer <= 0) {
        if (b.enemySpecial) {
          SFX.playSpecialCutIn();
          if (b.enemySpecies) setTimeout(() => SFX.playDigimonCry(b.enemySpecies), 120);
          enterBattlePhase('ENEMY_SKILL_CUTIN', 30);
        } else {
          b.shotX = 112;
          b.lungeE = 12;
          SFX.playBeamFire();
          enterBattlePhase('ENEMY_SHOT', 36);
        }
      }
      return;
    }

    // --- PHASE 5B: ENEMY SPECIAL SKILL CUT-IN ---
    if (b.turnPhase === 'ENEMY_SKILL_CUTIN') {
      b.phaseTimer--;
      if (b.phaseTimer <= 0) {
        b.shotX = 112;
        b.lungeE = 15;
        SFX.playBeamFire();
        enterBattlePhase('ENEMY_SHOT', 36);
      }
      return;
    }

    // --- PHASE 6: ENEMY PROJECTILE (WITH FAIR GUARD / PARRY WINDOW!) ---
    if (b.turnPhase === 'ENEMY_SHOT') {
      b.shotX -= b.enemySpecial ? 2.95 : 2.65;
      if (frameCount % 4 === 0) spawnParticles(b.shotX + 6, 60, 'SPARK', b.enemySpecial ? 2 : 1, b.enemySpecial ? '#fde047' : '#f43f5e');
      if (b.shotX <= 34) {
        applyEnemyHitToPlayer(1.0);
      }
      return;
    }

    // --- PHASE 7: ENEMY IMPACT SHOCKWAVE ---
    if (b.turnPhase === 'IMPACT_ENEMY') {
      b.phaseTimer--;
      if (b.phaseTimer <= 0) {
        if (b.playerHp <= 0) {
          b.koWinner = 'ENEMY';
          SFX.playKODissolve();
          enterBattlePhase('KO_FINISHER', 44);
        } else if (b.enemyHp <= 0) {
          b.koWinner = 'PLAYER';
          SFX.playKODissolve();
          enterBattlePhase('KO_FINISHER', 44);
        } else {
          b.turnCount++;
          b.enemySpecial = false;
          b.shakeBoost = Math.min(100, b.shakeBoost + 22);
          enterBattlePhase('TURN_PAUSE_P', 10);
        }
      }
      return;
    }

    // --- PHASE 7B: SHORT PAUSE BEFORE NEXT PLAYER TURN ---
    if (b.turnPhase === 'TURN_PAUSE_P') {
      b.phaseTimer--;
      if (b.phaseTimer <= 0) {
        enterBattlePhase('PLAYER_CHARGE', 20);
      }
      return;
    }

    // --- PHASE 8A: CAPTURE RING THROW ---
    if (b.turnPhase === 'CAPTURE_THROW') {
      b.shotX += 3.6;
      if (b.shotX >= 114) {
        const hpRatio = b.enemyHp / b.enemyMaxHp;
        const ampBonus = (state.inventory.SCAN_AMP || 0) > 0 ? 0.25 : 0;
        const chance = Math.min(0.95, (1 - hpRatio) * 0.85 + 0.30 + ampBonus);
        b.captureSuccess = Math.random() < chance;
        b.capturePulse = 1;
        SFX.playScanPulse(1);
        enterBattlePhase('CAPTURE_LOCK', 66);
      }
      return;
    }

    // --- PHASE 8B: 3-PULSE HOLOGRAPHIC CAPTURE LOCK ---
    if (b.turnPhase === 'CAPTURE_LOCK') {
      b.phaseTimer--;
      const elapsed = b.phaseMax - b.phaseTimer;
      if (elapsed === 22) { b.capturePulse = 2; SFX.playScanPulse(2); triggerHaptic(18); }
      if (elapsed === 44) { b.capturePulse = 3; SFX.playScanPulse(3); triggerHaptic(22); }
      if (b.phaseTimer <= 0) {
        if (b.captureSuccess) {
          b.captured = true;
          spawnParticles(122, 58, 'SPARK', 24, '#38bdf8');
          spawnFloatingText(110, 32, 'CAPTURED!', '#4ade80');
          SFX.playCapture();
          completeBattleVictory(true);
        } else {
          spawnParticles(122, 58, 'SPARK', 14, '#fb7185');
          spawnFloatingText(112, 34, 'LOLOS!', '#fb7185');
          SFX.beepCancel();
          enterBattlePhase('ENEMY_CHARGE', 26);
        }
      }
      return;
    }

    // --- PHASE 9: DRAMATIC SLOW-MO DATA-DISSOLVE KO FINISHER ---
    if (b.turnPhase === 'KO_FINISHER') {
      b.phaseTimer--;
      if (frameCount % 6 === 0) {
        const kx = b.koWinner === 'PLAYER' ? 122 : 28;
        spawnParticles(kx, 58, 'SPARK', 3, b.koWinner === 'PLAYER' ? '#38bdf8' : '#fb7185');
      }
      if (b.phaseTimer <= 0) {
        if (b.koWinner === 'PLAYER') completeBattleVictory(false);
        else completeBattleDefeat();
      }
    }
  }

  function triggerShakeAction() {
    SFX.unlock();
    const shell = document.getElementById('digiviceShell');
    shell.classList.remove('shaking');
    void shell.offsetWidth;
    shell.classList.add('shaking');
    triggerHaptic(20);

    if (state.pet.stage === 0) {
      state.pet.hatchProgress = Math.min(100, state.pet.hatchProgress + 25);
      SFX.playEggCrack();
      spawnParticles(80, 56, 'SPARK', 8, '#fde047');
      saveGame();
      triggerEvolution(false);
      return;
    }

    if (ui.mode === 'TRAINING' && !ui.trainFired) {
      ui.trainPower = Math.min(100, ui.trainPower + 16);
      SFX.beepShake();
    } else if (ui.mode === 'TIMING_GAME') {
      pressTimingStop();
    } else if (ui.mode === 'QUEST_MAP') {
      advanceQuestStep();
    } else if (ui.mode === 'BATTLE_SHAKE') {
      ui.battle.shakeBoost = Math.min(100, ui.battle.shakeBoost + 19);
      SFX.beepShake();
    } else if (ui.mode === 'BATTLE_FIGHT') {
      attemptBattleGuard();
    } else {
      // Shaking on HOME makes Digimon jump excitedly!
      petAI.hopVy = -3.0;
      petAI.emote = 'STAR';
      petAI.emoteTimer = 45;
      SFX.beepShake();
    }
  }

  // ==========================================================================
  // 7. MAIN 60FPS RENDER LOOP
  // ==========================================================================
  let frameCount = 0;
  let lastFrameTime = performance.now();
  let currentNowMs = lastFrameTime;

  const MODAL_PAUSE_IDS = ['labModal', 'onlineModal', 'spriteStudioModal', 'scanModal', 'devModal', 'inspectorModal', 'starterModal', 'adminPinModal'];

  function isAnyFullModalOpen() {
    for (let i = 0; i < MODAL_PAUSE_IDS.length; i++) {
      const el = document.getElementById(MODAL_PAUSE_IDS[i]);
      if (el && !el.classList.contains('hidden')) return true;
    }
    return false;
  }

  function updateAndRender(now) {
    const dt = Math.min(0.1, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    currentNowMs = now;

    // Hemat CPU/GPU HP: jangan gambar ulang canvas 480x360 saat modal penuh menutupi layar!
    if (isAnyFullModalOpen()) {
      requestAnimationFrame(updateAndRender);
      return;
    }

    frameCount++;

    updatePetAI();

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const hiRes = isHiResCanvas();
    const hd = isHDMode();
    ctx.imageSmoothingEnabled = hd; // Wajib false untuk SPRITE & Retro LCD agar piksel tajam!
    if (!hiRes) {
      ctx.scale(S, S);
    }

    if (ui.screenShake > 0) {
      ui.screenShake--;
      const mul = hiRes ? S : 1;
      const sx = (Math.random() - 0.5) * 4 * mul;
      const sy = (Math.random() - 0.5) * 4 * mul;
      ctx.translate(Math.round(sx), Math.round(sy));
    }

    drawLivingBackground();

    // Update mode timers
    if (ui.mode === 'EATING' || ui.mode === 'FLUSHING' || ui.mode === 'TRAIN_RESULT') {
      ui.animTimer--;
      if (ui.animTimer <= 0) ui.mode = 'HOME';
    } else if (ui.mode === 'EVOLVING') {
      ui.animTimer--;
      if (ui.animTimer <= 0) {
        const sp = getActiveSpecies();
        showMessage(['DIGIVOLVE!', sp ? sp.name : state.pet.name, sp ? (sp.stageName + ' ' + sp.rarity) : '']);
      }
    } else if (ui.mode === 'TRAINING') {
      if (!ui.trainFired) {
        ui.trainTimer = Math.max(0, ui.trainTimer - dt);
        if (ui.trainTimer <= 0) {
          ui.trainFired = true;
          ui.projX = 38;
          SFX.playHit();
        }
      } else {
        ui.projX += 5;
        if (ui.projX >= 122) {
          finishTraining(ui.trainPower >= 45, ui.trainPower >= 75);
        }
      }
    } else if (ui.mode === 'DODGE_GAME') {
      updateDodgeGame(dt);
    } else if (ui.mode === 'TIMING_GAME') {
      const t = ui.timing;
      if (t.flashTimer > 0) {
        t.flashTimer--;
        if (t.flashTimer === 0) {
          if (t.round >= 3) {
            finishTraining(t.score >= 3, t.score >= 5, t.score >= 5 ? 'CRIT MASTER!' : (t.score >= 3 ? 'TEPAT!' : 'MELESET!'));
          } else {
            t.round++;
            t.speed += 0.9;
            t.cursor = 0;
            t.dir = 1;
          }
        }
      } else {
        t.cursor += t.dir * t.speed;
        if (t.cursor >= 100) { t.cursor = 100; t.dir = -1; }
        if (t.cursor <= 0) { t.cursor = 0; t.dir = 1; }
      }
    } else if (ui.mode === 'BATTLE_INTRO') {
      ui.battle.introTimer--;
      if (ui.battle.introTimer <= 0) {
        ui.mode = 'BATTLE_SHAKE';
        setPartnerSpeech(`⚡ Goyang atau tekan B cepat untuk mengisi Spirit Burst!`);
      }
    } else if (ui.mode === 'BATTLE_SHAKE') {
      ui.battle.shakeTimer = Math.max(0, ui.battle.shakeTimer - dt);
      if (ui.battle.shakeTimer <= 0) {
        ui.mode = 'BATTLE_FIGHT';
        enterBattlePhase('PLAYER_CHARGE', 20);
      }
    } else if (ui.mode === 'BATTLE_FIGHT') {
      updateBattleFight();
    } else if (ui.mode === 'BATTLE_END') {
      ui.animTimer--;
      if (ui.animTimer <= 0) {
        ui.mode = 'HOME';
        triggerEvolution(false);
      }
    }

    drawWeatherOverlay();

    if (['HOME', 'STATUS', 'FEED_MENU', 'TRAIN_SELECT', 'QUEST_MAP'].includes(ui.mode)) {
      drawToolbars();
    }

    switch (ui.mode) {
      case 'HOME': renderHome(); break;
      case 'STATUS': renderStatus(); break;
      case 'FEED_MENU': renderFeedMenu(); break;
      case 'EATING': renderEating(); break;
      case 'TRAIN_SELECT': renderTrainSelect(); break;
      case 'TRAINING': renderTraining(); break;
      case 'DODGE_GAME': renderDodgeGame(); break;
      case 'TIMING_GAME': renderTimingGame(); break;
      case 'TRAIN_RESULT': renderTrainResult(); break;
      case 'QUEST_MAP': renderQuestMap(); break;
      case 'BATTLE_INTRO': renderBattleIntro(); break;
      case 'BATTLE_SHAKE': renderBattleShake(); break;
      case 'BATTLE_FIGHT': renderBattleFight(); break;
      case 'BATTLE_END': renderBattleEnd(); break;
      case 'FLUSHING': renderFlushing(); break;
      case 'EVOLVING': renderEvolving(); break;
      case 'MESSAGE': renderMessage(); break;
    }

    // Render floating particles & damage popups on top
    particles.forEach(pt => {
      if (pt.kind === 'TEXT') {
        drawText(pt.text, Math.round(pt.x), Math.round(pt.y), 'center', (state.displayMode === 'COLOR' || isHiResCanvas()) ? pt.color : null);
      } else if (pt.kind === 'HEART') {
        drawGameProp('HEART', pt.x, pt.y, 0.85, ['#f43f5e','#fda4af','#ffffff'], SPR.PROP_SPRITES.heart_full);
      } else if (isHiResCanvas()) {
        ctx.save();
        ctx.fillStyle = pt.color;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(pt.x * S, pt.y * S, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = state.displayMode === 'COLOR' ? pt.color : getUiInkColor();
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
      }
    });

    ctx.restore();
    requestAnimationFrame(updateAndRender);
  }

  function renderHome() {
    const p = state.pet;
    const hiRes = isHiResCanvas();
    const hd = isHDMode();
    if (!p.lightsOn) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fillRect(0, hiRes ? 40 : 13, hiRes ? W * S : W, hiRes ? (H * S - 80) : (H - 26));
      const zOff = Math.floor(frameCount / 22) % 3;
      drawActiveDigimon(64, 54, 2, false, 'SLEEP');
      drawText('ZZZ...', 96, 44 - zOff * 3, 'left', '#93c5fd');
      drawText('SEDANG TIDUR', 80, 92, 'center', '#cbd5e1');
      return;
    }

    // Top name/label
    const sp = getActiveSpecies();
    const headerTxt = ui.selectedIcon >= 0
      ? MENU_ICONS[ui.selectedIcon].label
      : (p.name + (sp ? ' #' + String(sp.dexNo).padStart(4, '0') : ''));
    drawText(headerTxt, 80, 16, 'center');

    // Interactive Play Props (Butterfly / Ball)
    if (petAI.behavior === 'CHASE_BUG' && p.stage > 0) {
      const bf = (Math.floor(frameCount / 8) % 2 === 0) ? SPR.PROP_SPRITES.butterfly1 : SPR.PROP_SPRITES.butterfly2;
      drawGameProp('BUTTERFLY', petAI.bugX, petAI.bugY, 1, ['#f472b6','#fde047','#ffffff'], bf);
    }
    if (petAI.behavior === 'PLAY_BALL' && p.stage > 0) {
      drawGameProp('BALL', petAI.ballX, petAI.ballY, 0.9, ['#ef4444','#ffffff','#38bdf8'], SPR.PROP_SPRITES.ball);
    }

    // Surprise Shooting Star!
    if (petAI.shootingStar) {
      drawGameProp('STAR', petAI.shootingStar.x, petAI.shootingStar.y, 1.4, ['#fde047','#fef9c3','#ffffff'], SPR.PROP_SPRITES.star);
    }

    // Ground Contact Shadow under active pet (scales realistically during hops!)
    // (Mode SPRITE memakai sprite bayangan *_shadow_1.png asli langsung dari folder sprites/)
    if (hd) {
      const hopShrink = Math.max(0.55, 1 + petAI.hopY * 0.025);
      const sg = ctx.createRadialGradient((petAI.x + 16) * S, 89 * S, 4, (petAI.x + 16) * S, 89 * S, 36 * hopShrink);
      sg.addColorStop(0, 'rgba(2, 6, 23, 0.52)');
      sg.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse((petAI.x + 16) * S, 89 * S, 36 * hopShrink, 11 * hopShrink, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (!isSpriteMode()) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(Math.round(petAI.x + 6), 86, 20, 3);
    }

    // Draw Active Digimon with live position + bounce + breathing!
    const sitOff = petAI.behavior === 'SIT' ? 3 : 0;
    const shiverOff = (p.isSick && frameCount % 6 < 3) ? 1 : 0;
    const drawX = Math.round(petAI.x + shiverOff);
    const drawY = Math.round(54 + petAI.hopY + sitOff);
    if (isSpriteMode()) {
      drawActiveDigimon(drawX, Math.round(54 + sitOff), 2, petAI.facingLeft, null, null, Math.round(petAI.hopY * S));
    } else {
      drawActiveDigimon(drawX, drawY, 2, petAI.facingLeft);
    }

    // Emote Bubble above pet
    if (petAI.emote) {
      const ex = drawX + 26;
      const ey = drawY - 6;
      if (petAI.emote === 'HEART') drawGameProp('HEART', ex, ey, 0.9, ['#f43f5e','#fda4af','#ffffff'], SPR.PROP_SPRITES.heart_full);
      else if (petAI.emote === 'MEAT') drawText('LAPAR!', drawX + 16, drawY - 8, 'center', '#fb923c');
      else if (petAI.emote === 'ZZZ') drawText('ZZZ', ex, ey, 'left', '#93c5fd');
      else if (petAI.emote === 'MUSIC') drawText('YAY!', drawX + 16, drawY - 8, 'center', '#fde047');
      else if (petAI.emote === 'STAR') drawGameProp('STAR', ex, ey, 0.9, ['#fde047','#ffffff','#38bdf8'], SPR.PROP_SPRITES.star);
    }

    if (p.stage === 0) {
      drawText('SHAKE / TAP EGG!', 80, 91, 'center');
      drawBar(38, 99, 84, 5, p.hatchProgress / 100, '#fb923c');
    }

    // Poop sprites
    for (let i = 0; i < p.poopCount; i++) {
      const poopSpr = (Math.floor(frameCount / 16) % 2 === 0) ? SPR.PROP_SPRITES.poop1 : SPR.PROP_SPRITES.poop2;
      drawGameProp('POOP', 134 - (i % 2) * 16, 76 - Math.floor(i / 2) * 14, 1, ['#a16207','#ca8a04','#84cc16'], poopSpr);
    }

    // Sick Skull Warning
    if (p.isSick && Math.floor(frameCount / 14) % 2 === 0) {
      drawGameProp('SKULL', 10, 28, 1, ['#f8fafc','#e2e8f0','#ef4444'], SPR.PROP_SPRITES.skull);
    }
  }

  function renderStatus() {
    const p = state.pet;
    const sp = getActiveSpecies();
    const stats = getPetCombatStats();
    const txt = getUiPanelText();
    drawPanel(8, 16, 144, 88);

    if (ui.statusPage === 0) {
      drawText(p.name, 80, 20, 'center', '#38bdf8');
      drawText('STG :' + (sp ? sp.stageName : 'DIGITAMA'), 14, 30, 'left', txt);
      drawText('ATTR:' + p.attr + ' ' + (sp ? sp.rarity.slice(0,4) : ''), 14, 39, 'left', txt);
      drawText('HP:' + stats.hp + ' ATK:' + stats.atk, 14, 48, 'left', txt);
      drawText('SPD:' + stats.spd + ' DEF:' + stats.def, 14, 57, 'left', txt);
      drawText('BOND:LV.' + (p.bondLevel || 1) + ' TRN:' + p.trainCount, 14, 66, 'left', txt);
      const winPct = p.battles > 0 ? Math.round((p.wins / p.battles) * 100) : 0;
      drawText('WIN:' + winPct + '% UMUR:' + Math.floor(p.ageHours) + 'J', 14, 75, 'left', txt);
      drawText('A/B:HAL 2   C:KELUAR', 80, 94, 'center', '#fde047');
    } else {
      drawText('KONDISI PARTNER', 80, 20, 'center', '#38bdf8');
      drawText('LAPAR:', 14, 32, 'left', txt);
      if (isHiResCanvas()) {
        drawBar(54, 32, 86, 6, p.hunger / 4, '#fb923c');
      } else {
        for (let i = 0; i < 4; i++) {
          SPR.drawMatrix(ctx, i < p.hunger ? SPR.PROP_SPRITES.heart_full : SPR.PROP_SPRITES.heart_empty, 56 + i * 11, 31, 1, false, ['#fb923c','#fed7aa','#ffffff'], state.displayMode, false);
        }
      }
      drawText('KUAT :', 14, 43, 'left', txt);
      if (isHiResCanvas()) {
        drawBar(54, 43, 86, 6, p.strength / 4, '#38bdf8');
      } else {
        for (let i = 0; i < 4; i++) {
          SPR.drawMatrix(ctx, i < p.strength ? SPR.PROP_SPRITES.heart_full : SPR.PROP_SPRITES.heart_empty, 56 + i * 11, 42, 1, false, ['#38bdf8','#bae6fd','#ffffff'], state.displayMode, false);
        }
      }
      drawText('MOOD :', 14, 54, 'left', txt);
      if (isHiResCanvas()) {
        drawBar(54, 54, 86, 6, (p.mood || 3) / 5, '#f472b6');
      } else {
        for (let i = 0; i < 5; i++) {
          SPR.drawMatrix(ctx, i < (p.mood || 3) ? SPR.PROP_SPRITES.heart_full : SPR.PROP_SPRITES.heart_empty, 56 + i * 10, 53, 1, false, ['#f472b6','#fbcfe8','#ffffff'], state.displayMode, false);
        }
      }
      drawText('DP:' + p.dp + '/' + p.maxDp + ' MSTK:' + p.careMistakes, 14, 66, 'left', txt);
      drawText('SKILL:' + (sp ? sp.skill.slice(0,13) : '-'), 14, 76, 'left', '#fde047');
      drawText('A/B:HAL 1   C:KELUAR', 80, 94, 'center', '#fde047');
    }
  }

  function renderFeedMenu() {
    const txt = getUiPanelText();
    drawPanel(14, 22, 132, 74);
    drawText('PILIH MAKANAN', 80, 28, 'center', '#38bdf8');
    drawText((ui.feedChoice === 0 ? '> ' : '  ') + 'MEAT (+LAPAR)', 20, 42, 'left', ui.feedChoice === 0 ? '#fde047' : txt);
    drawText((ui.feedChoice === 1 ? '> ' : '  ') + 'PROTEIN (+DP/STR)', 20, 54, 'left', ui.feedChoice === 1 ? '#fde047' : txt);
    drawText((ui.feedChoice === 2 ? '> ' : '  ') + 'CANDY X' + (state.inventory.BOND_CANDY || 0) + ' (+BOND)', 20, 66, 'left', ui.feedChoice === 2 ? '#f472b6' : txt);
    drawText('A:PILIH   B:MAKAN', 80, 84, 'center', '#94a3b8');
  }

  function renderEating() {
    drawText(ui.feedChoice === 0 ? 'NYAM NYAM!' : (ui.feedChoice === 1 ? 'POWER UP!' : 'BOND UP!'), 80, 20, 'center');
    const bite = Math.floor(ui.animTimer / 10) % 2 === 0;
    if (isSpriteMode()) {
      drawActiveDigimon(44, 48, 2, false, 'EAT', null, bite ? -4 : 0);
    } else {
      drawActiveDigimon(44, 48 + (bite ? -3 : 0), 2, false, bite ? 'HAPPY' : null);
    }
    if (ui.animTimer > 14) {
      const kind = ui.feedChoice === 0 ? 'MEAT' : (ui.feedChoice === 1 ? 'PROTEIN' : 'CANDY');
      const foodSpr = ui.feedChoice === 0 ? SPR.PROP_SPRITES.meat : (ui.feedChoice === 1 ? SPR.PROP_SPRITES.protein : SPR.PROP_SPRITES.candy);
      const pal = ui.feedChoice === 0 ? ['#ef4444','#f8fafc','#fde047'] : (ui.feedChoice === 1 ? ['#38bdf8','#f8fafc','#fde047'] : ['#f472b6','#fde047','#ffffff']);
      drawGameProp(kind, 90, 56 + (bite ? -2 : 0), 1.4, pal, foodSpr);
    }
  }

  function renderTrainSelect() {
    const txt = getUiPanelText();
    drawPanel(12, 20, 136, 78);
    drawText('PILIH LATIHAN', 80, 26, 'center', '#38bdf8');
    drawText((ui.trainMenuChoice === 0 ? '> ' : '  ') + '1. POWER SHAKE', 20, 42, 'left', ui.trainMenuChoice === 0 ? '#fde047' : txt);
    drawText((ui.trainMenuChoice === 1 ? '> ' : '  ') + '2. METEOR DODGE', 20, 54, 'left', ui.trainMenuChoice === 1 ? '#fde047' : txt);
    drawText((ui.trainMenuChoice === 2 ? '> ' : '  ') + '3. CRIT TIMING', 20, 66, 'left', ui.trainMenuChoice === 2 ? '#fde047' : txt);
    drawText('A:PILIH   B:MULAI', 80, 86, 'center', '#94a3b8');
  }

  function renderTraining() {
    drawText('SHAKE! ' + ui.trainTimer.toFixed(1) + 'S', 80, 10, 'center');
    drawBar(22, 20, 116, 8, ui.trainPower / 100, ui.trainPower >= 75 ? '#fde047' : '#38bdf8');
    drawActiveDigimon(14, 52, 2, false, ui.trainFired ? 'ATTACK' : 'TRAIN');
    drawPanel(124, 46, 22, 38, '#ef4444');
    drawText('HIT', 135, 62, 'center', '#fb7185');
    if (ui.trainFired) {
      const sp = getActiveSpecies();
      const drewFx = isSpriteMode() && SPR_ASSETS.drawAttackEffectSprite(ctx, sp, (ui.projX + 6) * S, 64 * S, { nowMs: currentNowMs });
      if (!drewFx) {
        drawGameProp('FIREBALL', ui.projX, 58, 1.8, ['#f97316','#fde047','#ffffff'], SPR.PROP_SPRITES.fireball);
      }
    } else {
      drawText('GOYANG / TEKAN B!', 80, 102, 'center');
    }
  }

  function renderDodgeGame() {
    const d = ui.dodge;
    drawText('DODGE! ' + d.timer.toFixed(1) + 'S', 80, 10, 'center');
    drawText('HIT:' + d.hits + ' OK:' + d.dodged, 80, 20, 'center', '#fde047');
    drawActiveDigimon(d.playerX, 66, 2, false, ui.screenShake > 0 ? 'HURT' : 'WALK');
    d.meteors.forEach(m => {
      drawGameProp('FIREBALL', m.x - 6, m.y - 4, 1.1, ['#ef4444','#fb923c','#fde047'], SPR.PROP_SPRITES.fireball);
    });
    drawText('A:KIRI  C:KANAN / TAP', 80, 106, 'center');
  }

  function renderTimingGame() {
    const t = ui.timing;
    const mul = isHiResCanvas() ? S : 1;
    drawText('CRIT TIMING ' + t.round + '/3', 80, 14, 'center');
    drawActiveDigimon(64, 34, 2, false, t.flashTimer > 0 ? (t.lastLabel === 'MISS!' ? 'HURT' : 'ATTACK') : 'TRAIN');
    // Track bar
    drawPanel(16, 76, 128, 12, '#94a3b8');
    // Sweet spot center
    ctx.fillStyle = (state.displayMode === 'COLOR' || isHiResCanvas()) ? 'rgba(34, 197, 94, 0.55)' : 'rgba(24,36,22,0.2)';
    ctx.fillRect(62 * mul, 77 * mul, 36 * mul, 10 * mul);
    ctx.fillStyle = (state.displayMode === 'COLOR' || isHiResCanvas()) ? '#fde047' : getUiInkColor();
    ctx.fillRect(74 * mul, 77 * mul, 12 * mul, 10 * mul);
    // Moving indicator
    const cx = 18 + Math.round((t.cursor / 100) * 122);
    ctx.fillStyle = (state.displayMode === 'COLOR' || isHiResCanvas()) ? '#ef4444' : getUiInkColor();
    ctx.fillRect((cx - 2) * mul, 73 * mul, 4 * mul, 18 * mul);
    if (t.flashTimer > 0) {
      drawText(t.lastLabel, 80, 96, 'center', '#fde047');
    } else {
      drawText('TEKAN B DI TENGAH!', 80, 98, 'center');
    }
  }

  function renderTrainResult() {
    const parts = (ui.trainRewardSummary || 'SELESAI!').split('|');
    drawPanel(14, 28, 132, 64);
    drawText(parts[0] || '', 80, 44, 'center', ui.targetHit ? '#4ade80' : '#fb7185');
    if (parts[1]) drawText(parts[1], 80, 62, 'center', '#fde047');
  }

  function renderQuestMap() {
    const p = state.pet;
    const areaObj = CAT.BIOMES[Math.min(CAT.BIOMES.length - 1, Math.max(0, (p.questArea || 1) - 1))];
    const bossSp = CAT.DB[areaObj.bossId];
    const txt = getUiPanelText();
    drawPanel(8, 16, 144, 88);
    drawText('Z' + areaObj.area + ': ' + areaObj.name, 80, 21, 'center', '#fde047');
    const ratio = Math.min(1, p.questSteps / areaObj.stepsNeeded);
    drawBar(18, 32, 124, 8, ratio, '#4ade80');
    drawText('LANGKAH: ' + p.questSteps + '/' + areaObj.stepsNeeded, 80, 44, 'center', txt);
    const runBob = Math.floor(frameCount / 10) % 2;
    drawActiveDigimon(18 + Math.round(ratio * 82), 54 - runBob, 1, false);
    if (bossSp) drawSpeciesSprite(bossSp, 126, 54, 1, true);
    drawText('A:GANTI ZONA (' + state.unlockedArea + '/12)', 80, 82, 'center', '#38bdf8');
    drawText('B / SHAKE: JALAN!', 80, 93, 'center', '#4ade80');
  }

  function renderBattleIntro() {
    const b = ui.battle;
    const mySp = getActiveSpecies();
    const prog = 1 - (b.introTimer / b.introMax);
    const mult = getAttributeMultiplier(state.pet.attr, b.enemyAttr);
    const advLabel = mult > 1 ? '⚡ ATRIBUT UNGGUL (+25% DMG!)' : (mult < 1 ? '⚠️ ATRIBUT LEMAH (-15%)' : '⚖️ PERTARUNGAN SEIMBANG');

    if (isHiResCanvas()) {
      HD.drawVSIntro(ctx, W * S, H * S, mySp, b.enemySpecies, prog, b.isBoss, advLabel, {
        usePixelSprites: isSpriteMode(),
        nowMs: currentNowMs
      });
      return;
    }

    drawPanel(8, 16, 144, 88, b.isBoss ? '#fb7185' : '#fde047');
    drawText(b.isBoss ? 'BOSS BATTLE!' : 'VS ENCOUNTER!', 80, 22, 'center', b.isBoss ? '#fb7185' : '#fde047');
    const slide = Math.min(1, prog * 2.2);
    drawActiveDigimon(Math.round(-16 + 34 * slide), 44, 2, false, 'HAPPY');
    if (b.enemySpecies) drawSpeciesSprite(b.enemySpecies, Math.round(148 - 36 * slide), 44, 2, true);
    drawText('VS', 80, 56, 'center', '#fde047');
    drawText(mult > 1 ? 'UNGGUL +25%!' : (mult < 1 ? 'WASPADA!' : 'SIAP TARUNG!'), 80, 88, 'center', '#38bdf8');
  }

  function renderBattleShake() {
    const b = ui.battle;
    const mySp = getActiveSpecies();
    const hiRes = isHiResCanvas();
    drawText(b.isBoss ? 'BOSS BATTLE!' : 'WILD ENCOUNTER!', 80, 9, 'center', b.isBoss ? '#fb7185' : '#fde047');
    drawText('VS ' + b.enemyName, 80, 20, 'center');

    if (hiRes && b.shakeBoost > 5) {
      HD.drawChargeOrb(ctx, 240, 178, b.shakeBoost / 100, mySp ? mySp.palette : ['#38bdf8', '#fde047', '#ffffff'], frameCount / 60);
    }

    if (b.enemySpecies) {
      drawSpeciesSprite(b.enemySpecies, 64, 34, 2, true, null, 'TRAIN');
      drawText(b.enemySpecies.attr + ' • ' + b.enemySpecies.rarity, 80, 72, 'center', '#38bdf8');
    }
    const readyTxt = b.shakeBoost >= 75 ? '⚡ OVERDRIVE SIAP! ' + b.shakeTimer.toFixed(1) + 'S' : 'CHARGE SPIRIT! ' + b.shakeTimer.toFixed(1) + 'S';
    drawText(readyTxt, 80, 85, 'center', b.shakeBoost >= 75 ? '#fde047' : null);
    drawBar(20, 96, 120, 9, b.shakeBoost / 100, b.shakeBoost >= 75 ? '#fde047' : '#38bdf8');
  }

  function drawBattleHpBar(x, y, w, h, curHp, dispHp, maxHp, barColor) {
    const hd = isHiResCanvas();
    const ratioCur = Math.max(0, Math.min(1, curHp / Math.max(1, maxHp)));
    const ratioDisp = Math.max(0, Math.min(1, dispHp / Math.max(1, maxHp)));
    if (hd) {
      ctx.save();
      const px = x * S, py = y * S, pw = w * S, ph = h * S;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(148,163,184,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
      // Trailing gold/red drain bar!
      if (ratioDisp > ratioCur) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.roundRect(px + 2, py + 2, (pw - 4) * ratioDisp, ph - 4, 5); ctx.fill();
      }
      if (ratioCur > 0) {
        ctx.fillStyle = barColor;
        ctx.beginPath(); ctx.roundRect(px + 2, py + 2, (pw - 4) * ratioCur, ph - 4, 5); ctx.fill();
      }
      ctx.restore();
    } else {
      drawBar(x, y, w, h, ratioDisp, '#fde047');
      if (ratioCur > 0) drawBar(x, y, w, h, ratioCur, barColor);
    }
  }

  function renderBattleFight() {
    const b = ui.battle;
    const mySp = getActiveSpecies();
    const hd = isHiResCanvas();
    const sprMode = isSpriteMode();
    const tSec = frameCount / 60;

    // Top Battle HUD: Smooth Trailing HP Bars + Turn Badge
    drawText(state.pet.name.slice(0, 10), 8, 5);
    drawBattleHpBar(8, 13, 60, 7, b.playerHp, b.displayPlayerHp, b.playerMaxHp, '#4ade80');
    drawText(Math.round(b.displayPlayerHp) + '/' + b.playerMaxHp, 8, 22, 'left');

    drawText('T' + b.turnCount, 80, 11, 'center', '#fde047');

    drawText(b.enemyName.slice(0, 10), 152, 5, 'right');
    drawBattleHpBar(92, 13, 60, 7, b.enemyHp, b.displayEnemyHp, b.enemyMaxHp, '#fb7185');
    drawText(Math.round(b.displayEnemyHp) + '/' + b.enemyMaxHp, 152, 22, 'right');

    // Ground Contact Shadows in HD Mode (mode SPRITE memakai *_shadow_1.png asli)
    if (isHDMode()) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
      ctx.beginPath(); ctx.ellipse((28 + b.lungeP - b.knockP) * S, 89 * S, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse((130 - b.lungeE + b.knockE) * S, 89 * S, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Player & Enemy Sprites (with Lunge, Knockback, Hit Flash, & KO Dissolve!)
    const pTint = (b.hitFlashP > 0 && b.hitFlashP % 4 < 2) ? '#ffffff' : null;
    const eTint = (b.hitFlashE > 0 && b.hitFlashE % 4 < 2) ? '#ffffff' : null;
    const pX = Math.round(12 + b.lungeP - b.knockP);
    const eX = Math.round(114 - b.lungeE + b.knockE);

    const pAttackPose = b.hitFlashP > 0
      ? 'HURT'
      : (['PLAYER_CHARGE', 'PLAYER_SHOT', 'BEAM_CLASH', 'SKILL_CUTIN'].includes(b.turnPhase)
        ? 'ATTACK'
        : (b.turnPhase === 'KO_FINISHER' && b.koWinner === 'PLAYER' ? 'HAPPY' : (sprMode ? 'TRAIN' : null)));
    const eAttackPose = b.hitFlashE > 0
      ? 'HURT'
      : (['ENEMY_CHARGE', 'ENEMY_SHOT', 'BEAM_CLASH'].includes(b.turnPhase)
        ? 'ATTACK'
        : (b.turnPhase === 'KO_FINISHER' && b.koWinner === 'ENEMY' ? 'HAPPY' : (sprMode ? 'TRAIN' : null)));
    const koProg = b.turnPhase === 'KO_FINISHER' ? (1 - b.phaseTimer / b.phaseMax) : 0;

    if (!(b.turnPhase === 'KO_FINISHER' && b.koWinner === 'ENEMY' && koProg > 0.55)) {
      const pBob = (b.turnPhase === 'KO_FINISHER' && b.koWinner === 'PLAYER') ? -Math.abs(Math.sin(tSec * 10) * 6) : 0;
      if (sprMode) {
        drawActiveDigimon(pX, 52, 2, false, pAttackPose, pTint, Math.round(pBob * S));
      } else {
        drawActiveDigimon(pX, 48 + pBob, 2, false, pAttackPose, pTint);
      }
    }

    if (b.enemySpecies && !(b.turnPhase === 'KO_FINISHER' && b.koWinner === 'PLAYER' && koProg > 0.55)) {
      drawSpeciesSprite(b.enemySpecies, eX, sprMode ? 52 : 48, 2, true, eTint, eAttackPose);
    }

    // --- PHASE-SPECIFIC CINEMATIC VISUAL EFFECTS ---
    const pColors = mySp ? mySp.palette : ['#f97316', '#fde047', '#38bdf8'];
    const eColors = b.enemySpecies ? b.enemySpecies.palette : ['#a855f7', '#f43f5e', '#fde047'];

    if (b.turnPhase === 'PLAYER_CHARGE') {
      const prog = 1 - b.phaseTimer / b.phaseMax;
      if (hd) HD.drawChargeOrb(ctx, (pX + 34) * S, 60 * S, prog, pColors, tSec);
      else drawGameProp('STAR', pX + 26, 52, 1, pColors, SPR.PROP_SPRITES.star);
      drawText(b.isSuperShot ? '⚡ MENGISI JURUS SUPER!' : 'MENGISI ENERGI...', 80, 102, 'center', '#fde047');
    } else if (b.turnPhase === 'ENEMY_CHARGE') {
      const prog = 1 - b.phaseTimer / b.phaseMax;
      if (hd) HD.drawChargeOrb(ctx, (eX - 4) * S, 60 * S, prog, eColors, tSec);
      else drawGameProp('STAR', eX - 8, 52, 1, eColors, SPR.PROP_SPRITES.star);
      const eSkill = b.enemySpecies ? b.enemySpecies.skill.slice(0, 14) : 'SERANGAN!';
      drawText('⚠️ MUSUH: ' + eSkill, 80, 102, 'center', '#fb7185');
    } else if (b.turnPhase === 'PLAYER_SHOT') {
      if (b.isBeamShot && hd) {
        HD.drawEnergyBeam(ctx, (pX + 32) * S, 60 * S, (b.shotX + 14) * S, 60 * S, 20, pColors, tSec);
      } else if (sprMode && SPR_ASSETS.drawAttackEffectSprite(ctx, mySp, b.shotX * S, 60 * S, { nowMs: currentNowMs, flipX: false })) {
        // Proyektil sprite piksel tajam dari folder sprites/
      } else if (hd) {
        const isIce = mySp && (mySp.element === 'ICE' || mySp.element === 'WATER');
        const isBolt = mySp && (mySp.element === 'THUNDER' || mySp.element === 'LIGHT');
        HD.drawProjectileWithTrail(ctx, isIce ? 'ICE' : (isBolt ? 'BOLT' : 'FIREBALL'), b.shotX * S, 60 * S, 1, 44, pColors, tSec);
      } else {
        drawGameProp('FIREBALL', b.shotX, 56, 2, pColors, SPR.PROP_SPRITES.fireball);
      }
      drawText(b.isSuperShot ? (mySp ? mySp.skill + '!' : 'MEGA BLAST!') : 'SERANGAN DILUNCURKAN!', 80, 102, 'center', '#fde047');
    } else if (b.turnPhase === 'BEAM_CLASH') {
      const clashCanvasX = (30 + b.clashPos) * S;
      if (hd) {
        HD.drawBeamClash(ctx, W * S, H * S, clashCanvasX, pColors, eColors, tSec);
      } else {
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(36, 56, 30 + b.clashPos - 36, 6);
        ctx.fillStyle = '#f43f5e'; ctx.fillRect(30 + b.clashPos, 56, 114 - (30 + b.clashPos), 6);
        drawGameProp('STAR', 24 + b.clashPos, 52, 2, ['#fde047','#ffffff','#38bdf8'], SPR.PROP_SPRITES.star);
      }
      drawBar(24, 91, 112, 6, b.clashPos / 100, b.clashPos >= 50 ? '#38bdf8' : '#fb7185');
      drawText('💥 TAP B / SHAKE CEPAT!', 80, 102, 'center', '#fde047');
    } else if (b.turnPhase === 'ENEMY_SHOT') {
      // Visual Guard Window Ring indicator when projectile enters Guard/Parry range!
      const inGuardRange = b.shotX >= 34 && b.shotX <= 72;
      if (inGuardRange && hd && !b.guarded && !b.parried) {
        ctx.save();
        ctx.strokeStyle = b.shotX <= 50 ? 'rgba(253, 224, 71, 0.90)' : 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = b.shotX <= 50 ? 4 : 3;
        ctx.beginPath();
        ctx.arc(36 * S, 62 * S, 48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (sprMode && SPR_ASSETS.drawAttackEffectSprite(ctx, b.enemySpecies, b.shotX * S, 60 * S, { nowMs: currentNowMs, flipX: true })) {
        // Proyektil musuh sprite piksel tajam dari folder sprites/
      } else if (hd) {
        HD.drawProjectileWithTrail(ctx, 'FIREBALL', b.shotX * S, 60 * S, -1, b.enemySpecial ? 52 : 42, eColors, tSec);
      } else {
        drawGameProp('FIREBALL', b.shotX, 56, 2, eColors, SPR.PROP_SPRITES.fireball);
      }
      drawText(
        inGuardRange
          ? (b.shotX <= 50 ? '⚡ PARRY SEKARANG (C/B)!' : '🛡️ GUARD SEKARANG (C/B)!')
          : (b.enemySpecial ? '🔥 JURUS SPESIAL MUSUH!' : 'BERSIAP BERTAHAN (C/B)!'),
        80, 102, 'center', inGuardRange ? '#fde047' : (b.enemySpecial ? '#fb7185' : '#38bdf8')
      );
    } else if (b.turnPhase === 'IMPACT_PLAYER' || b.turnPhase === 'IMPACT_ENEMY') {
      const prog = 1 - b.phaseTimer / b.phaseMax;
      if (hd) {
        HD.drawShockwaveExplosion(ctx, b.impactPos.x * S, b.impactPos.y * S, prog, b.impactColors, b.impactCrit);
      }
      drawText(b.turnPhase === 'IMPACT_PLAYER' ? (b.enemyGuarded ? '🛡️ MUSUH BERTAHAN!' : '💥 TELAK!') : (b.parried ? '⚡ COUNTER PARRY!' : (b.guarded ? '🛡️ TERTAHAN!' : '💥 KENA SERANG!')), 80, 102, 'center', '#fde047');
    } else if (b.turnPhase === 'CAPTURE_THROW') {
      const arcY = 58 - Math.sin(((b.shotX - 36) / 78) * Math.PI) * 26;
      drawGameProp('CAPTURE_RING', b.shotX, arcY, 1.9, ['#38bdf8', '#bae6fd', '#ffffff'], SPR.PROP_SPRITES.capture_ring);
      drawText('📡 MELEMPAR SCAN RING...', 80, 102, 'center', '#38bdf8');
    } else if (b.turnPhase === 'CAPTURE_LOCK') {
      const prog = 1 - b.phaseTimer / b.phaseMax;
      if (hd) {
        HD.drawCaptureSphere(ctx, (eX + 16) * S, 64 * S, b.capturePulse, prog, tSec);
      } else {
        drawGameProp('CAPTURE_RING', eX + 8, 54, 2, ['#38bdf8', '#fde047', '#ffffff'], SPR.PROP_SPRITES.capture_ring);
      }
      drawText('MENGUNCI DATA ' + b.capturePulse + '/3...', 80, 102, 'center', '#38bdf8');
    } else if (b.turnPhase === 'KO_FINISHER') {
      const kx = (b.koWinner === 'PLAYER' ? eX + 16 : pX + 16) * S;
      if (hd) {
        HD.drawKODissolve(ctx, kx, 64 * S, koProg, b.koWinner === 'PLAYER' ? '#38bdf8' : '#fb7185');
      }
      drawText(b.koWinner === 'PLAYER' ? '✨ FINISH! LAWAN TUMBANG!' : '💥 PARTNER TUMBANG...', 80, 102, 'center', b.koWinner === 'PLAYER' ? '#4ade80' : '#fb7185');
    } else {
      // TURN_PAUSE / TURN_PAUSE_P
      if (!b.isBoss && !b.captureAttempted && (b.enemyHp / b.enemyMaxHp <= 0.70)) {
        drawText('📡 TEKAN A: TANGKAP LIAR!', 80, 102, 'center', '#4ade80');
      } else {
        drawText('RONDE BERIKUTNYA...', 80, 102, 'center', '#cbd5e1');
      }
    }

    // Active Guard / Parry Dome Shield Overlay
    if (b.barrierTimer > 0 && hd) {
      HD.drawBarrierDome(ctx, (pX + 18) * S, 64 * S, 54, b.barrierParry, tSec);
    }

    // Full-Width Anime Special Skill Cut-In Overlay (Player & Enemy)!
    if (b.turnPhase === 'SKILL_CUTIN' || b.turnPhase === 'ENEMY_SKILL_CUTIN') {
      const isPlayerCut = b.turnPhase === 'SKILL_CUTIN';
      const cutSp = isPlayerCut ? mySp : b.enemySpecies;
      const cutSkill = cutSp ? cutSp.skill : (isPlayerCut ? 'MEGA BLAST' : 'DARK BLAST');
      const prog = 1 - b.phaseTimer / b.phaseMax;
      if (hd) {
        HD.drawSkillCutIn(ctx, W * S, H * S, cutSp, cutSkill, prog, isPlayerCut, {
          usePixelSprites: sprMode,
          nowMs: currentNowMs
        });
      } else {
        drawPanel(6, 36, 148, 44, isPlayerCut ? '#fde047' : '#fb7185');
        drawText(isPlayerCut ? 'SPECIAL BURST!' : 'ENEMY SPECIAL!', 80, 44, 'center', isPlayerCut ? '#38bdf8' : '#fb7185');
        drawText(cutSkill + '!', 80, 60, 'center', '#fde047');
      }
    }
  }

  function renderBattleEnd() {
    const b = ui.battle;
    const txt = getUiPanelText();
    drawPanel(12, 20, 136, 80, b.resultWin ? '#4ade80' : '#fb7185');
    drawText(b.resultWin ? '🏆 VICTORY!' : 'DEFEAT...', 80, 28, 'center', b.resultWin ? '#4ade80' : '#fb7185');
    b.rewardLines.forEach((line, i) => drawText(line, 80, 45 + i * 13, 'center', i === 0 ? '#fde047' : txt));
    drawText('TEKAN B / TAP LANJUT', 80, 88, 'center', '#94a3b8');
  }

  function renderFlushing() {
    if (isHiResCanvas()) {
      const waveX = (ui.animTimer / 46) * W * S;
      const wg = ctx.createLinearGradient(waveX, 0, waveX + 95, 0);
      wg.addColorStop(0, 'rgba(14, 165, 233, 0.92)');
      wg.addColorStop(0.65, 'rgba(125, 211, 252, 0.85)');
      wg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = wg;
      ctx.fillRect(waveX, 40, 95, H * S - 80);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(waveX + 20 + (i * 11) % 50, 65 + i * 32, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      drawText('MEMBERSIHKAN...', 80, 56, 'center', '#ffffff');
      return;
    }
    const waveX = Math.round((ui.animTimer / 46) * W);
    ctx.fillStyle = state.displayMode === 'COLOR' ? '#38bdf8' : getUiInkColor();
    ctx.fillRect(waveX, 16, 16, 86);
    ctx.fillStyle = state.displayMode === 'COLOR' ? '#bae6fd' : '#586b52';
    ctx.fillRect(waveX + 16, 20, 10, 78);
    drawText('MEMBERSIHKAN...', 80, 56, 'center');
  }

  function renderEvolving() {
    const flash = Math.floor(ui.animTimer / 5) % 2 === 0;
    if (isHiResCanvas()) {
      ctx.save();
      const bg = ctx.createRadialGradient(240, 180, 10, 240, 180, 260);
      bg.addColorStop(0, flash ? 'rgba(254, 249, 195, 0.95)' : 'rgba(56, 189, 248, 0.65)');
      bg.addColorStop(0.45, flash ? 'rgba(56, 189, 248, 0.7)' : 'rgba(30, 27, 75, 0.92)');
      bg.addColorStop(1, '#020617');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W * S, H * S);

      // Rotating volumetric evolution rays
      ctx.translate(240, 180);
      ctx.rotate(frameCount * 0.05);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-14, -260); ctx.lineTo(14, -260); ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const evoScale = isSpriteMode() ? 2 : 2.2;
      if (flash) {
        drawText('DIGIVOLVING...', 80, 14, 'center', '#fde047');
        drawActiveDigimon(64, 42, evoScale, false, 'EVOLVE', '#ffffff');
      } else {
        drawText('EVOLUSI BERHASIL!', 80, 14, 'center', '#38bdf8');
        drawActiveDigimon(64, 42, evoScale, false, 'EVOLVE');
        drawText(state.pet.name, 80, 96, 'center', '#fde047');
      }
      return;
    }

    if (flash) {
      ctx.fillStyle = state.displayMode === 'COLOR' ? '#0f172a' : getUiInkColor();
      ctx.fillRect(0, 0, W, H);
      // Radial evolution burst lines!
      ctx.fillStyle = state.displayMode === 'COLOR' ? '#38bdf8' : '#b6d4a3';
      for (let i = 0; i < 8; i++) {
        const ang = (frameCount * 0.15) + i * (Math.PI / 4);
        ctx.fillRect(Math.round(80 + Math.cos(ang) * 34), Math.round(58 + Math.sin(ang) * 28), 4, 4);
      }
      drawText('DIGIVOLVING...', 80, 16, 'center', '#fde047');
    } else {
      drawText('EVOLUSI BERHASIL!', 80, 16, 'center', '#38bdf8');
      drawActiveDigimon(64, 42, 2, false, 'HAPPY');
      drawText(state.pet.name, 80, 92, 'center', '#fde047');
    }
  }

  function renderMessage() {
    const txt = getUiPanelText();
    drawPanel(12, 24, 136, 72);
    ui.messageLines.forEach((line, idx) => drawText(line, 80, 36 + idx * 14, 'center', idx === 0 ? '#fde047' : txt));
    drawText('TEKAN B / TAP', 80, 85, 'center', '#94a3b8');
  }

  // ==========================================================================
  // 8. DIGI-LAB COMPANION HUB (5 TABS + VIRTUALIZED 2,048 DIGIDEX + INSPECTOR)
  // ==========================================================================
  let activeLabTab = 'BANK';
  const dexFilter = {
    search: '',
    ownership: 'ALL', // ALL, OWNED, LOCKED
    stage: 'ALL',
    family: 'ALL',
    rarity: 'ALL',
    category: 'ALL',
    page: 1,
    perPage: 36
  };
  let fusionSlot1 = 'ACTIVE';
  let fusionSlot2 = null;
  let bankSearch = '';

  function getTamerRank(count) {
    const total = Math.max(1, CAT.TOTAL_COUNT);
    if (count >= total) return '👑 DIGITAL SOVEREIGN';
    if (count >= Math.round(total * 0.75)) return '🌌 OMEGA OVERLORD';
    if (count >= Math.round(total * 0.50)) return '⚔️ ROYAL KNIGHT TAMER';
    if (count >= Math.round(total * 0.25)) return '🔥 MASTER DIGI-DESTINED';
    if (count >= Math.round(total * 0.12)) return '⚡ ELITE TAMER';
    if (count >= 10) return '🌟 RISING TAMER';
    return '🥚 NOVICE TAMER';
  }

  function getPendingFarmBits() {
    if (state.bank.length === 0) return 0;
    const mins = Math.min(720, Math.floor((Date.now() - (state.lastFarmClaim || Date.now())) / 60000));
    const powerSum = state.bank.slice(0, 40).reduce((acc, p) => acc + (p.stage || 1), 0);
    return Math.floor(mins * (1 + powerSum * 0.25));
  }

  let inspectorRafId = null;

  function stopInspectorAnimation() {
    if (inspectorRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(inspectorRafId);
    }
    inspectorRafId = null;
  }

  function openDigimonInspector(speciesId) {
    stopInspectorAnimation();
    const sp = CAT.DB[speciesId];
    if (!sp) return;
    const owned = state.digidex.includes(speciesId);
    const fam = CAT.FAMILIES[sp.family];
    const rar = CAT.RARITIES[sp.rarity];
    const bankMatchIdx = state.bank.findIndex(b => b.speciesId === speciesId);
    const scanPct = state.scanData[speciesId] || 0;

    const modal = document.getElementById('inspectorModal');
    const body = document.getElementById('inspectorBody');

    const sprUrl = getCardPreviewUrl(sp, !owned);
    const statPct = (v, max) => Math.min(100, Math.round((v / max) * 100));

    const fromLinks = (sp.evolvesFrom || []).slice(0, 6).map(id => {
      const f = CAT.DB[id];
      return f ? `<button data-inspect="${f.id}" class="inspect-jump px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-bold text-sky-300">${state.digidex.includes(f.id) ? f.fullName : '???'}</button>` : '';
    }).join('');

    const toLinks = (sp.evolvesTo || []).slice(0, 6).map(id => {
      const t = CAT.DB[id];
      return t ? `<button data-inspect="${t.id}" class="inspect-jump px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-bold text-amber-300">${state.digidex.includes(t.id) ? t.fullName : '???'}</button>` : '';
    }).join('');

    body.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="relative w-24 h-24 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 flex items-center justify-center shrink-0 overflow-hidden shadow-lg" style="border-color:${rar.color}">
          ${isSpriteMode()
            ? `<canvas id="inspectorCanvas" width="192" height="192" class="w-full h-full sprite-pixel-canvas"></canvas>`
            : (isHDMode()
              ? `<canvas id="inspectorCanvas" width="160" height="160" class="w-full h-full"></canvas>`
              : `<img src="${sprUrl}" class="w-16 h-16 sprite-pixel-img" style="${getCardImgStyle(!owned, sp)}" ${getCardImgFallbackAttr()} />`)}
          <span class="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-slate-950/85 border border-slate-700 text-[8.5px] font-extrabold text-slate-300">#${String(sp.dexNo).padStart(4,'0')}</span>
        </div>
        <div class="flex-1 min-w-0 space-y-1">
          <div class="flex items-center justify-between gap-1">
            <h3 class="font-extrabold text-base text-white truncate">${owned ? sp.fullName : '??? (' + sp.stageName + ')'}</h3>
            <button id="playInspectCry" class="px-2 py-1 rounded-lg bg-sky-600/30 hover:bg-sky-600/50 border border-sky-400/50 text-sky-200 text-[11px] font-bold">🔊 Suara</button>
          </div>
          <div class="flex flex-wrap gap-1 text-[10px] font-bold">
            <span class="px-1.5 py-0.5 rounded bg-slate-800 text-white">${sp.stageName}</span>
            <span class="px-1.5 py-0.5 rounded" style="background:${rar.border}33;color:${rar.color};border:1px solid ${rar.border}">${'★'.repeat(rar.stars)} ${rar.label}</span>
            <span class="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300">${fam.icon} ${fam.name}</span>
            <span class="px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300">${sp.attr}</span>
            <span class="px-1.5 py-0.5 rounded bg-slate-800 text-purple-300">${sp.category}</span>
          </div>
          ${isSpriteMode() ? `
            <div class="flex flex-wrap gap-1 pt-1" id="inspectPoseBar">
              ${[
                { id: 'idle', label: 'Idle' },
                { id: 'eat', label: 'Makan' },
                { id: 'train', label: 'Latih' },
                { id: 'happy', label: 'Senang' },
                { id: 'sleep', label: 'Tidur' }
              ].map((po, idx) => `<button data-pose="${po.id}" class="inspect-pose-btn px-1.5 py-0.5 rounded text-[9px] font-bold border ${idx === 0 ? 'bg-sky-600 border-sky-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'}">${po.label}</button>`).join('')}
            </div>
          ` : ''}
        </div>
      </div>

      <p class="text-xs text-slate-300 bg-slate-800/70 rounded-xl p-2.5 border border-slate-700/70">
        ${owned ? sp.lore : 'Data Digimon ini belum terbuka. Temukan lewat Petualangan Zona, Scan Barcode/Radar, Gacha Digi-Wave, atau Evolusi!'}
      </p>

      <div class="space-y-1.5 text-[11px]">
        <div class="flex items-center justify-between"><span class="text-slate-400 font-bold">⚡ Jurus Andalan:</span><span class="font-extrabold text-amber-300">${owned ? sp.skill : '???'}</span></div>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <div><div class="flex justify-between text-[10px]"><span>HP</span><span class="font-bold text-emerald-300">${sp.hp}</span></div><div class="h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-emerald-400" style="width:${statPct(sp.hp, 400)}%"></div></div></div>
          <div><div class="flex justify-between text-[10px]"><span>ATK</span><span class="font-bold text-orange-300">${sp.atk}</span></div><div class="h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-orange-400" style="width:${statPct(sp.atk, 130)}%"></div></div></div>
          <div><div class="flex justify-between text-[10px]"><span>SPD</span><span class="font-bold text-sky-300">${sp.spd}</span></div><div class="h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-sky-400" style="width:${statPct(sp.spd, 95)}%"></div></div></div>
          <div><div class="flex justify-between text-[10px]"><span>DEF</span><span class="font-bold text-purple-300">${sp.def}</span></div><div class="h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-purple-400" style="width:${statPct(sp.def, 90)}%"></div></div></div>
        </div>
      </div>

      <div class="space-y-2 pt-1 border-t border-slate-800">
        ${fromLinks ? `<div><div class="text-[10px] font-bold text-slate-400 mb-1">⬅️ Evolusi Dari:</div><div class="flex flex-wrap gap-1">${fromLinks}</div></div>` : ''}
        ${toLinks ? `<div><div class="text-[10px] font-bold text-slate-400 mb-1">➡️ Dapat Berevolusi Ke:</div><div class="flex flex-wrap gap-1">${toLinks}</div></div>` : ''}
      </div>

      <div class="flex gap-2 pt-1">
        ${bankMatchIdx >= 0 ? `<button id="inspectEquipBtn" class="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs">🔄 Jadikan Partner Aktif</button>` : ''}
        ${!owned && scanPct > 0 ? `<div class="flex-1 py-2 text-center rounded-xl bg-slate-800 text-sky-300 font-bold text-xs">Scan Data: ${scanPct}% / 100%</div>` : ''}
        ${owned && bankMatchIdx < 0 && state.pet.speciesId !== sp.id ? `<button id="inspectCloneBtn" class="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs">🧬 Rekonstruksi (120 🪙)</button>` : ''}
      </div>
    `;

    modal.classList.remove('hidden');

    // Start live animated preview inside Digi-Analyzer (Sprite Pixel or HD 2.5D)!
    if (isSpriteMode()) {
      let inspectPose = 'idle';
      body.querySelectorAll('.inspect-pose-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          SFX.beepSelect();
          inspectPose = btn.dataset.pose || 'idle';
          body.querySelectorAll('.inspect-pose-btn').forEach(b => {
            const act = b === btn;
            b.className = `inspect-pose-btn px-1.5 py-0.5 rounded text-[9px] font-bold border ${act ? 'bg-sky-600 border-sky-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'}`;
          });
        });
      });

      const iCanvas = document.getElementById('inspectorCanvas');
      if (iCanvas && iCanvas.getContext) {
        const ictx = iCanvas.getContext('2d');
        const animInspectSprite = (nowMs) => {
          if (modal.classList.contains('hidden')) { stopInspectorAnimation(); return; }
          SPR_ASSETS.disableSmoothing(ictx);
          ictx.clearRect(0, 0, 192, 192);
          const bg = ictx.createRadialGradient(96, 108, 12, 96, 108, 92);
          bg.addColorStop(0, HD.hexAlpha(fam.color, 0.28));
          bg.addColorStop(1, 'rgba(2,6,23,0)');
          ictx.fillStyle = bg;
          ictx.fillRect(0, 0, 192, 192);
          SPR_ASSETS.drawPixelSprite(ictx, sp, 96, 168, {
            animState: inspectPose,
            nowMs,
            maxWidth: 184,
            maxHeight: 164,
            allowScaleOne: true,
            showShadow: true,
            showAura: true,
            silhouette: !owned
          });
          inspectorRafId = requestAnimationFrame(animInspectSprite);
        };
        inspectorRafId = requestAnimationFrame(animInspectSprite);
      }
    } else if (isHDMode()) {
      const iCanvas = document.getElementById('inspectorCanvas');
      if (iCanvas && iCanvas.getContext) {
        const ictx = iCanvas.getContext('2d');
        const startMs = performance.now();
        const animInspect = (nowMs) => {
          if (modal.classList.contains('hidden')) { stopInspectorAnimation(); return; }
          const t = (nowMs - startMs) / 1000;
          ictx.clearRect(0, 0, 160, 160);
          // Subtle holographic spotlight backdrop
          const bg = ictx.createRadialGradient(80, 86, 10, 80, 86, 78);
          bg.addColorStop(0, HD.hexAlpha(fam.color, 0.28));
          bg.addColorStop(1, 'rgba(2,6,23,0)');
          ictx.fillStyle = bg;
          ictx.fillRect(0, 0, 160, 160);
          HD.drawHDDigimon(ictx, sp, 80, 86, 128, {
            time: t,
            pose: 'IDLE',
            isBlinking: (Math.floor(t * 2) % 7 === 0 && (t % 0.5) < 0.14),
            silhouette: !owned
          });
          inspectorRafId = requestAnimationFrame(animInspect);
        };
        inspectorRafId = requestAnimationFrame(animInspect);
      }
    }

    document.getElementById('playInspectCry').addEventListener('click', () => SFX.playDigimonCry(sp));
    body.querySelectorAll('.inspect-jump').forEach(btn => {
      btn.addEventListener('click', () => { SFX.beepSelect(); openDigimonInspector(btn.dataset.inspect); });
    });

    const equipBtn = document.getElementById('inspectEquipBtn');
    if (equipBtn) {
      equipBtn.addEventListener('click', () => {
        const chosen = state.bank[bankMatchIdx];
        if (!chosen) return;
        if (state.pet.stage >= 1) state.bank[bankMatchIdx] = { ...state.pet };
        else state.bank.splice(bankMatchIdx, 1);
        state.pet = { ...chosen, lastTick: Date.now() };
        saveGame();
        SFX.playDigimonCry(sp);
        modal.classList.add('hidden');
        renderLabContent();
      });
    }

    const cloneBtn = document.getElementById('inspectCloneBtn');
    if (cloneBtn) {
      cloneBtn.addEventListener('click', () => {
        if (state.digiBits < 120) { SFX.beepCancel(); cloneBtn.textContent = 'Bits Kurang!'; return; }
        state.digiBits -= 120;
        collectDigimonToBank(sp.id, false);
        SFX.playCapture();
        modal.classList.add('hidden');
        renderLabContent();
      });
    }
  }

  function renderLabContent() {
    const container = document.getElementById('labContent');
    const p = state.pet;
    const activeSp = getActiveSpecies();

    // Update tab highlight
    document.querySelectorAll('.lab-tab').forEach(t => {
      const isAct = t.dataset.tab === activeLabTab;
      t.classList.toggle('bg-sky-600', isAct);
      t.classList.toggle('text-white', isAct);
      t.classList.toggle('bg-slate-800', !isAct);
      t.classList.toggle('text-slate-300', !isAct);
    });

    // ================= TAB 1: BANK & DIGI-FARM =================
    if (activeLabTab === 'BANK') {
      const canReincarnate = p.stage >= 5;
      const farmBits = getPendingFarmBits();
      const actImg = activeSp ? getCardPreviewUrl(activeSp, false) : '';

      const filteredBank = state.bank
        .map((b, origIdx) => ({ b, origIdx }))
        .filter(({ b }) => !bankSearch || (b.name || '').toLowerCase().includes(bankSearch.toLowerCase()) || (CAT.DB[b.speciesId]?.fullName || '').toLowerCase().includes(bankSearch.toLowerCase()));

      let html = `
        <div class="p-3 rounded-2xl bg-slate-800/90 border border-sky-500/40 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-extrabold text-sky-300">PARTNER AKTIF (GEN ${state.generation})</span>
            <span class="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-bold">❤️ Bond Lv.${p.bondLevel || 1} • +${(state.generation - 1) * 15}%</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              ${actImg ? `<img src="${actImg}" class="w-16 h-16 bg-slate-950 rounded-xl p-1 border border-slate-600 shrink-0 sprite-pixel-img" style="${getCardImgStyle(false, activeSp)}" ${getCardImgFallbackAttr()} />` : `<div class="w-16 h-16 bg-slate-950 rounded-xl flex items-center justify-center text-xl border border-slate-700">🥚</div>`}
              <div class="min-w-0">
                <div class="font-extrabold text-sm text-white truncate">${activeSp ? activeSp.fullName : p.name}</div>
                <div class="text-[10px] text-slate-400">Stage ${p.stage} • ${p.attr} ${activeSp ? '• ' + activeSp.rarity : ''}</div>
              </div>
            </div>
            <div class="flex flex-wrap gap-1 justify-end">
              ${p.stage >= 1 ? `<button id="depositPetBtn" class="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px]">Simpan</button>` : ''}
              ${canReincarnate ? `<button id="reincarnateBtn" class="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px]">♻️ Reinkarnasi</button>` : ''}
            </div>
          </div>
        </div>

        <div class="p-2.5 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-between gap-2">
          <div>
            <div class="font-extrabold text-emerald-300">🌾 DIGI-FARM PASIF (${state.bank.length} Digimon)</div>
            <div class="text-[10px] text-slate-300">Digimon di Bank otomatis mengumpulkan Digi-Bits!</div>
          </div>
          <button id="claimFarmBtn" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-extrabold text-[11px] shrink-0" ${farmBits <= 0 ? 'disabled' : ''}>
            +${farmBits} 🪙
          </button>
        </div>

        <div class="flex items-center justify-between gap-2">
          <div class="font-bold text-slate-300">DIGI-BANK (${state.bank.length} Tersimpan):</div>
          <input id="bankSearchInput" type="text" value="${bankSearch}" placeholder="Cari di Bank..." class="w-36 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none focus:border-sky-400" />
        </div>
        <div class="space-y-1.5">
      `;

      if (filteredBank.length === 0) {
        html += `<div class="p-4 rounded-2xl bg-slate-800/40 border border-dashed border-slate-700 text-center text-slate-400">Belum ada Digimon di Bank. Tangkap Digimon liar atau Scan Gacha di tab SHOP!</div>`;
      } else {
        filteredBank.slice(0, 60).forEach(({ b, origIdx }) => {
          const sp = CAT.DB[b.speciesId] || CAT.DB.KOROMON;
          const rar = CAT.RARITIES[sp.rarity] || CAT.RARITIES.COMMON;
          const sprUrl = getCardPreviewUrl(sp, false);
          html += `
            <div class="flex items-center justify-between p-2 rounded-2xl bg-slate-800/90 border border-slate-700 gap-2">
              <div class="flex items-center gap-2 min-w-0 cursor-pointer inspect-bank-item" data-species="${sp.id}">
                <img src="${sprUrl}" class="w-12 h-12 bg-slate-950 rounded-xl p-0.5 border shrink-0 sprite-pixel-img" style="border-color:${rar.border};${getCardImgStyle(false, sp)}" ${getCardImgFallbackAttr()} />
                <div class="min-w-0">
                  <div class="font-bold text-white truncate">${sp.fullName}</div>
                  <div class="text-[10px] text-slate-400"><span style="color:${rar.color}">${sp.stageName}</span> • ${sp.attr} • HP ${sp.hp}</div>
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button data-bank-idx="${origIdx}" class="withdraw-pet-btn px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]">Aktifkan</button>
                <button data-release-idx="${origIdx}" class="release-pet-btn px-2 py-1.5 rounded-xl bg-slate-700 hover:bg-rose-600 text-slate-300 hover:text-white font-bold text-[10px]" title="Konversi ke Bits">+🪙</button>
              </div>
            </div>
          `;
        });
        if (filteredBank.length > 60) {
          html += `<div class="text-center text-[10px] text-slate-400 py-1">Menampilkan 60 teratas dari ${filteredBank.length}. Gunakan kolom cari di atas.</div>`;
        }
      }
      html += `</div>`;
      container.innerHTML = html;

      // Bindings
      const searchEl = document.getElementById('bankSearchInput');
      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          bankSearch = e.target.value;
          renderLabContent();
          const newEl = document.getElementById('bankSearchInput');
          if (newEl) { newEl.focus(); newEl.setSelectionRange(bankSearch.length, bankSearch.length); }
        });
      }

      const claimBtn = document.getElementById('claimFarmBtn');
      if (claimBtn) {
        claimBtn.addEventListener('click', () => {
          const reward = getPendingFarmBits();
          if (reward <= 0) return;
          state.digiBits += reward;
          state.lastFarmClaim = Date.now();
          SFX.playVictory();
          saveGame();
          renderLabContent();
        });
      }

      const depBtn = document.getElementById('depositPetBtn');
      if (depBtn) {
        depBtn.addEventListener('click', () => {
          state.bank.unshift({ ...state.pet });
          selectNewEgg('PYRO');
          SFX.playHappy();
          renderLabContent();
        });
      }

      const reinBtn = document.getElementById('reincarnateBtn');
      if (reinBtn) {
        reinBtn.addEventListener('click', () => {
          state.generation += 1;
          saveGame();
          document.getElementById('labModal').classList.add('hidden');
          openStarterModal(true);
        });
      }

      container.querySelectorAll('.inspect-bank-item').forEach(el => {
        el.addEventListener('click', () => openDigimonInspector(el.dataset.species));
      });

      container.querySelectorAll('.withdraw-pet-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.bankIdx);
          const chosen = state.bank[idx];
          if (!chosen) return;
          if (state.pet.stage >= 1) state.bank[idx] = { ...state.pet };
          else state.bank.splice(idx, 1);
          state.pet = { ...chosen, lastTick: Date.now() };
          saveGame();
          const sp = CAT.DB[state.pet.speciesId];
          if (sp) SFX.playDigimonCry(sp);
          setPartnerSpeech(`${sp ? sp.fullName : state.pet.name} kini menjadi Partner Aktif!`);
          renderLabContent();
        });
      });

      container.querySelectorAll('.release-pet-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.releaseIdx);
          const chosen = state.bank[idx];
          if (!chosen) return;
          const sp = CAT.DB[chosen.speciesId];
          const val = 25 + (sp ? sp.stage * 20 : 20);
          state.bank.splice(idx, 1);
          state.digiBits += val;
          SFX.beepConfirm();
          saveGame();
          renderLabContent();
        });
      });

    // ================= TAB 2: UNIVERSAL JOGRESS FUSION & EVO TREE =================
    } else if (activeLabTab === 'FUSION') {
      const fusableList = [];
      if (p.stage >= 1 && p.speciesId) {
        fusableList.push({ ref: 'ACTIVE', label: '★ [AKTIF] ' + (activeSp?.fullName || p.name) + ' (Stg ' + p.stage + ')', speciesId: p.speciesId });
      }
      state.bank.forEach((b, idx) => {
        const sp = CAT.DB[b.speciesId];
        if (sp) fusableList.push({ ref: 'BANK_' + idx, label: sp.fullName + ' (Stg ' + sp.stage + ')', speciesId: sp.id });
      });

      if (!fusableList.some(x => x.ref === fusionSlot1)) fusionSlot1 = fusableList[0]?.ref || null;
      if (!fusableList.some(x => x.ref === fusionSlot2 && x.ref !== fusionSlot1)) {
        fusionSlot2 = fusableList.find(x => x.ref !== fusionSlot1)?.ref || null;
      }

      const item1 = fusableList.find(x => x.ref === fusionSlot1);
      const item2 = fusableList.find(x => x.ref === fusionSlot2);
      const preview = (item1 && item2) ? CAT.resolveJogress(item1.speciesId, item2.speciesId) : null;

      const evoNextCards = activeSp ? (activeSp.evolvesTo || []).map(tid => {
        const t = CAT.DB[tid];
        if (!t) return '';
        const owned = state.digidex.includes(tid);
        const sprUrl = getCardPreviewUrl(t, !owned);
        return `
          <button data-inspect="${t.id}" class="evo-preview-btn flex items-center gap-2 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left">
            <img src="${sprUrl}" class="w-10 h-10 bg-slate-950 rounded-lg p-0.5 sprite-pixel-img" style="${getCardImgStyle(!owned, t)}" ${getCardImgFallbackAttr()} />
            <div class="min-w-0">
              <div class="font-bold text-[11px] text-white truncate">${owned ? t.fullName : '???'}</div>
              <div class="text-[9px] text-sky-300">${t.stageName} • ${t.attr}</div>
            </div>
          </button>
        `;
      }).join('') : '';

      container.innerHTML = `
        <div class="p-3 rounded-2xl bg-gradient-to-br from-indigo-950 to-slate-900 border border-sky-500/50 space-y-2.5">
          <div class="font-extrabold text-sky-300">🧬 MATRIKS JOGRESS DNA UNIVERSAL</div>
          <p class="text-[11px] text-slate-300">Gabungkan <strong>2 Digimon mana saja</strong> (termasuk resep ikonik seperti <em>WarGreymon + MetalGarurumon = Imperialdramon FM</em> atau <em>ExVeemon + Stingmon = Paildramon</em>)!</p>

          <div class="grid grid-cols-1 gap-2">
            <div>
              <label class="text-[10px] font-bold text-slate-400">DNA Slot 1:</label>
              <select id="fusionSel1" class="w-full mt-0.5 bg-slate-800 border border-slate-600 rounded-xl px-2.5 py-2 text-xs text-white">
                ${fusableList.map(f => `<option value="${f.ref}" ${f.ref === fusionSlot1 ? 'selected' : ''}>${f.label}</option>`).join('') || '<option value="">(Kosong)</option>'}
              </select>
            </div>
            <div>
              <label class="text-[10px] font-bold text-slate-400">DNA Slot 2:</label>
              <select id="fusionSel2" class="w-full mt-0.5 bg-slate-800 border border-slate-600 rounded-xl px-2.5 py-2 text-xs text-white">
                ${fusableList.filter(f => f.ref !== fusionSlot1).map(f => `<option value="${f.ref}" ${f.ref === fusionSlot2 ? 'selected' : ''}>${f.label}</option>`).join('') || '<option value="">(Butuh minimal 2 Digimon)</option>'}
              </select>
            </div>
          </div>

          ${preview ? `
            <div class="p-2.5 rounded-xl bg-slate-950/80 border border-amber-400/40 flex items-center gap-3">
              <img src="${getCardPreviewUrl(preview.result, !state.digidex.includes(preview.result.id))}" class="w-12 h-12 bg-slate-900 rounded-xl p-0.5 border border-amber-400/50 sprite-pixel-img" style="${getCardImgStyle(!state.digidex.includes(preview.result.id), preview.result)}" ${getCardImgFallbackAttr()} />
              <div class="flex-1 min-w-0">
                <div class="text-[10px] font-extrabold ${preview.isCanonRecipe ? 'text-amber-300' : 'text-sky-300'}">${preview.isCanonRecipe ? '⭐ RESEP CANON LEGENDARIS!' : '✨ HASIL SINTESIS DNA'}</div>
                <div class="font-extrabold text-sm text-white truncate">${state.digidex.includes(preview.result.id) ? preview.result.fullName : '??? (' + preview.result.stageName + ' ' + preview.result.rarity + ')'}</div>
              </div>
            </div>
          ` : ''}

          <button id="execJogressBtn" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 disabled:opacity-40 text-white font-extrabold text-xs shadow-lg" ${!preview ? 'disabled' : ''}>
            ⚡ JALANKAN JOGRESS FUSION!
          </button>
        </div>

        <div class="p-3 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2">
          <div class="font-extrabold text-amber-300">🌿 POHON EVOLUSI PARTNER AKTIF</div>
          ${activeSp ? `<div class="grid grid-cols-2 gap-1.5">${evoNextCards || '<div class="col-span-2 text-slate-400 text-[11px]">Sudah mencapai tahap puncak! Gunakan Reinkarnasi atau Jogress!</div>'}</div>` : '<div class="text-slate-400 text-[11px]">Tetaskan Digitama terlebih dahulu!</div>'}
        </div>
      `;

      const s1 = document.getElementById('fusionSel1');
      const s2 = document.getElementById('fusionSel2');
      if (s1) s1.addEventListener('change', (e) => { fusionSlot1 = e.target.value; renderLabContent(); });
      if (s2) s2.addEventListener('change', (e) => { fusionSlot2 = e.target.value; renderLabContent(); });

      const execBtn = document.getElementById('execJogressBtn');
      if (execBtn && preview) {
        execBtn.addEventListener('click', () => {
          // Remove used bank indices carefully (highest index first)
          const bankIndicesToRemove = [fusionSlot1, fusionSlot2]
            .filter(r => r && r.startsWith('BANK_'))
            .map(r => Number(r.replace('BANK_', '')))
            .sort((a, b) => b - a);
          bankIndicesToRemove.forEach(idx => state.bank.splice(idx, 1));

          const usedActive = fusionSlot1 === 'ACTIVE' || fusionSlot2 === 'ACTIVE';
          document.getElementById('labModal').classList.add('hidden');
          SFX.playJogress();
          if (usedActive) {
            triggerEvolution(true, preview.result.id);
          } else {
            collectDigimonToBank(preview.result.id, false);
            showMessage(['JOGRESS SUKSES!', preview.result.name, 'MASUK DIGI-BANK!']);
          }
        });
      }

      container.querySelectorAll('.evo-preview-btn').forEach(btn => {
        btn.addEventListener('click', () => openDigimonInspector(btn.dataset.inspect));
      });

    // ================= TAB 3: ARMOR DIGI-MENTALS & ITEMS =================
    } else if (activeLabTab === 'ITEMS') {
      const inv = state.inventory;
      const mentalCards = Object.values(CAT.DIGI_MENTALS).map(m => {
        const qty = inv[m.id] || 0;
        return `
          <div class="flex items-center justify-between p-2.5 rounded-2xl bg-slate-800 border border-slate-700 gap-2">
            <div>
              <div class="font-bold text-white">${m.icon} ${m.name} <span class="text-amber-300">(x${qty})</span></div>
              <div class="text-[10px] text-slate-400">${m.desc}</div>
            </div>
            <button data-item="${m.id}" class="use-item-btn px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-bold text-[11px] shrink-0" ${qty <= 0 ? 'disabled' : ''}>Pakai</button>
          </div>
        `;
      }).join('');

      container.innerHTML = `
        <div class="p-2.5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-1">
          <div class="font-extrabold text-amber-300">🛡️ ARMOR DIGI-MENTAL, X-ANTIBODY & ITEM</div>
          <p class="text-[10px] text-slate-300">Gunakan Digi-Mental pada Rookie (Stage 2) untuk Armor Evolution, atau X-Antibody Serum untuk membangkitkan wujud X!</p>
        </div>

        <div class="space-y-1.5">
          ${mentalCards}
          <div class="flex items-center justify-between p-2.5 rounded-2xl bg-slate-800 border border-emerald-500/40 gap-2">
            <div>
              <div class="font-bold text-emerald-300">🔋 Power Chip (x${inv.POWER_CHIP || 0})</div>
              <div class="text-[10px] text-slate-400">Strength Max, Latihan +2, DP Full</div>
            </div>
            <button data-item="POWER_CHIP" class="use-item-btn px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-[11px]" ${(inv.POWER_CHIP || 0) <= 0 ? 'disabled' : ''}>Pakai</button>
          </div>
          <div class="flex items-center justify-between p-2.5 rounded-2xl bg-slate-800 border border-pink-500/40 gap-2">
            <div>
              <div class="font-bold text-pink-300">🍬 Bond Candy (x${inv.BOND_CANDY || 0})</div>
              <div class="text-[10px] text-slate-400">Mood Penuh & +25 Bond EXP</div>
            </div>
            <button data-item="BOND_CANDY" class="use-item-btn px-3 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white font-bold text-[11px]" ${(inv.BOND_CANDY || 0) <= 0 ? 'disabled' : ''}>Pakai</button>
          </div>
          <div class="flex items-center justify-between p-2.5 rounded-2xl bg-slate-800 border border-amber-500/40 gap-2">
            <div>
              <div class="font-bold text-amber-300">⏩ Evo Accelerator (x${inv.EVO_ACCEL || 0})</div>
              <div class="text-[10px] text-slate-400">Langsung evolusi ke tahap berikutnya!</div>
            </div>
            <button data-item="EVO_ACCEL" class="use-item-btn px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold text-[11px]" ${(inv.EVO_ACCEL || 0) <= 0 ? 'disabled' : ''}>Pakai</button>
          </div>
        </div>
      `;

      container.querySelectorAll('.use-item-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.item;
          if ((state.inventory[key] || 0) <= 0) return;

          if (key === 'X_PROGRAM') {
            if (state.pet.stage < 2) { SFX.beepCancel(); btn.textContent = 'Min Rookie!'; setTimeout(() => renderLabContent(), 900); return; }
            const xTarget = CAT.findXAntibodyForm(state.pet.speciesId);
            if (!xTarget) { SFX.beepCancel(); return; }
            state.inventory.X_PROGRAM--;
            document.getElementById('labModal').classList.add('hidden');
            triggerEvolution(true, xTarget.id);
          } else if (key === 'MIRACLE' || key === 'EVO_ACCEL') {
            if (key === 'MIRACLE' && state.pet.stage === 2) {
              const mTargets = (CAT.DIGI_MENTALS.MIRACLE && CAT.DIGI_MENTALS.MIRACLE.armorTargets || []).filter(id => Boolean(CAT.DB[id]));
              const mPick = mTargets.length > 0 ? mTargets[Math.floor(Math.random() * mTargets.length)] : null;
              state.inventory.MIRACLE--;
              document.getElementById('labModal').classList.add('hidden');
              triggerEvolution(true, mPick);
            } else {
              state.inventory[key]--;
              document.getElementById('labModal').classList.add('hidden');
              if (!triggerEvolution(true)) {
                state.inventory[key]++;
                showMessage(['SUDAH STAGE', 'MAKSIMAL!']);
              }
            }
          } else if (CAT.DIGI_MENTALS[key]) {
            if (state.pet.stage !== 2) {
              SFX.beepCancel();
              btn.textContent = 'Harus Rookie!';
              setTimeout(() => renderLabContent(), 950);
              return;
            }
            const targets = CAT.DIGI_MENTALS[key].armorTargets;
            const pick = targets[Math.floor(Math.random() * targets.length)];
            state.inventory[key]--;
            document.getElementById('labModal').classList.add('hidden');
            triggerEvolution(true, pick);
          } else if (key === 'POWER_CHIP') {
            state.inventory.POWER_CHIP--;
            state.pet.strength = 4;
            state.pet.trainCount += 2;
            state.pet.dp = state.pet.maxDp;
            SFX.playHappy();
            saveGame();
            renderLabContent();
          } else if (key === 'BOND_CANDY') {
            state.inventory.BOND_CANDY--;
            state.pet.mood = 5;
            addBondExp(25);
            SFX.playHappy();
            saveGame();
            renderLabContent();
          }
        });
      });

    // ================= TAB 4: SHOP, 10x DIGI-WAVE GACHA & SCAN CONVERTER =================
    } else if (activeLabTab === 'SHOP') {
      const scanEntries = Object.entries(state.scanData).filter(([, pct]) => pct > 0).sort((a, b) => b[1] - a[1]);

      container.innerHTML = `
        <div class="p-3 rounded-2xl bg-gradient-to-br from-sky-950 via-indigo-950 to-purple-950 border border-sky-400/50 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="font-extrabold text-amber-300">📡 DIGI-WAVE SUMMON (${CAT.TOTAL_COUNT} POOL!)</span>
            <span class="text-[10px] text-sky-300 font-bold">🪙 ${state.digiBits}</span>
          </div>
          <p class="text-[10px] text-slate-300">Tangkap sinyal Dunia Digital secara massal untuk langsung mengoleksi Digimon baru ke Digi-Bank & Digi-Dex!</p>
          <div class="grid grid-cols-2 gap-2">
            <button data-gacha="STANDARD" data-count="1" data-cost="100" class="gacha-btn py-2 px-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-extrabold text-[11px]" ${state.digiBits < 100 ? 'disabled' : ''}>⚡ 1× Scan (100🪙)</button>
            <button data-gacha="STANDARD" data-count="10" data-cost="850" class="gacha-btn py-2 px-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 disabled:opacity-40 text-white font-extrabold text-[11px]" ${state.digiBits < 850 ? 'disabled' : ''}>🔥 10× Multi (850🪙)</button>
            <button data-gacha="X_BANNER" data-count="5" data-cost="650" class="gacha-btn py-2 px-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-extrabold text-[11px]" ${state.digiBits < 650 ? 'disabled' : ''}>🧬 5× Epic Wave (650🪙)</button>
            <button data-gacha="LEGEND_BANNER" data-count="5" data-cost="900" class="gacha-btn py-2 px-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-extrabold text-[11px]" ${state.digiBits < 900 ? 'disabled' : ''}>👑 5× Legend (900🪙)</button>
          </div>
          <div id="gachaResultBox" class="hidden pt-2 border-t border-slate-700/80 space-y-1.5"></div>
        </div>

        <div class="space-y-1.5">
          <div class="font-extrabold text-amber-300">🥚 TOKO DIGITAMA & ITEM</div>
          <div class="grid grid-cols-2 gap-1.5">
            ${['PYRO','AQUA','MECHA','FLORA','SHADOW','ANCIENT','X_EGG','COSMIC'].map(eKey => {
              const e = CAT.EGG_TYPES[eKey];
              const cost = (eKey === 'COSMIC' || eKey === 'X_EGG') ? 320 : 140;
              return `
                <button data-buy-egg="${eKey}" data-cost="${cost}" class="buy-egg-btn p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-left flex items-center justify-between gap-1" ${state.digiBits < cost ? 'disabled' : ''}>
                  <span class="font-bold text-[10px] text-white truncate">${e.icon} ${e.name.replace(' Egg','')}</span>
                  <span class="text-[10px] text-amber-300 font-extrabold shrink-0">${cost}🪙</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="grid grid-cols-2 gap-1.5 pt-1">
            ${[
              { key:'X_PROGRAM',  label:'🧬 X-Serum',      cost: 350 },
              { key:'MIRACLE',    label:'👑 Miracle Arm',  cost: 420 },
              { key:'COURAGE',    label:'☀️ Courage Arm',  cost: 220 },
              { key:'FRIENDSHIP', label:'⚡ Friend Arm',   cost: 220 },
              { key:'BOND_CANDY', label:'🍬 Bond Candy',   cost: 80  },
              { key:'POWER_CHIP', label:'🔋 Power Chip',   cost: 120 },
              { key:'SCAN_AMP',   label:'📡 Scan Amp',     cost: 150 },
              { key:'EVO_ACCEL',  label:'⏩ Evo Accel',    cost: 280 }
            ].map(it => `
              <button data-buy-item="${it.key}" data-cost="${it.cost}" class="buy-item-btn p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 flex items-center justify-between" ${state.digiBits < it.cost ? 'disabled' : ''}>
                <span class="font-bold text-[10px] text-slate-200">${it.label}</span>
                <span class="text-[10px] text-amber-300 font-extrabold">${it.cost}🪙</span>
              </button>
            `).join('')}
          </div>
        </div>

        ${scanEntries.length > 0 ? `
          <div class="pt-2 border-t border-slate-800 space-y-1.5">
            <div class="font-extrabold text-sky-300">🔬 KONVERTER SCAN DATA LIAR (${scanEntries.length})</div>
            ${scanEntries.slice(0, 10).map(([sid, pct]) => {
              const sp = CAT.DB[sid];
              if (!sp) return '';
              return `
                <div class="flex items-center justify-between p-2 rounded-xl bg-slate-800/80 border border-slate-700">
                  <span class="font-bold text-[11px] text-white">${sp.fullName} <span class="text-sky-400">(${pct}%)</span></span>
                  <button data-convert-id="${sid}" class="convert-scan-btn px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-bold text-[10px]" ${pct < 100 ? 'disabled' : ''}>${pct >= 100 ? '🧬 Konversi!' : pct + '%'}</button>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        <div class="pt-2 border-t border-slate-800 space-y-1.5">
          <div class="font-extrabold text-rose-400">👾 BOSS CORE FRAGMENTS (100% = TETASKAN)</div>
          <div class="grid grid-cols-2 gap-1.5">
            ${Object.keys(state.bossFragments).map(bId => {
              const pct = state.bossFragments[bId] || 0;
              const sp = CAT.DB[bId];
              return `
                <button data-hatch-boss="${bId}" class="hatch-boss-btn p-2 rounded-xl bg-slate-800/80 border ${pct >= 100 ? 'border-rose-500 bg-rose-950/50' : 'border-slate-700'} flex items-center justify-between disabled:opacity-50" ${pct < 100 ? 'disabled' : ''}>
                  <span class="font-bold text-[10px] text-white truncate">${sp ? sp.name : bId}</span>
                  <span class="text-[10px] font-extrabold ${pct >= 100 ? 'text-rose-300' : 'text-slate-400'}">${pct >= 100 ? '🥚 TETAS!' : pct + '%'}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;

      // Bindings
      container.querySelectorAll('.gacha-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const banner = btn.dataset.gacha;
          const count = Number(btn.dataset.count);
          const cost = Number(btn.dataset.cost);
          if (state.digiBits < cost) return;
          state.digiBits -= cost;

          const pulled = [];
          let bestRarity = 'COMMON';
          const rarRank = ['COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHIC'];

          for (let i = 0; i < count; i++) {
            const sp = CAT.rollGachaDigimon(banner);
            const isNew = collectDigimonToBank(sp.id, false);
            pulled.push({ sp, isNew });
            if (rarRank.indexOf(sp.rarity) > rarRank.indexOf(bestRarity)) bestRarity = sp.rarity;
          }
          SFX.playGachaReveal(bestRarity);
          triggerHaptic([30, 25, 60]);
          saveGame();
          renderLabContent();

          const resBox = document.getElementById('gachaResultBox');
          if (resBox) {
            resBox.classList.remove('hidden');
            resBox.innerHTML = `
              <div class="text-[10px] font-extrabold text-emerald-300">✨ HASIL SCAN (${pulled.filter(x => x.isNew).length} BARU DI DIGIDEX!):</div>
              <div class="grid grid-cols-5 gap-1">
                ${pulled.map(({ sp, isNew }) => {
                  const rar = CAT.RARITIES[sp.rarity];
                  return `
                    <button data-inspect="${sp.id}" class="gacha-pick p-1 rounded-lg bg-slate-900 border flex flex-col items-center text-center relative" style="border-color:${rar.color}">
                      ${isNew ? `<span class="absolute -top-1 -right-1 px-1 rounded bg-emerald-500 text-[7px] font-extrabold text-slate-950">NEW</span>` : ''}
                      <img src="${getCardPreviewUrl(sp, false)}" class="w-12 h-12 sprite-pixel-img" style="${getCardImgStyle(false, sp)}" ${getCardImgFallbackAttr()} />
                      <span class="text-[8px] font-bold text-white truncate w-full">${sp.name}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            `;
            resBox.querySelectorAll('.gacha-pick').forEach(b => b.addEventListener('click', () => openDigimonInspector(b.dataset.inspect)));
          }
        });
      });

      container.querySelectorAll('.buy-egg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const cost = Number(btn.dataset.cost);
          if (state.digiBits < cost) return;
          state.digiBits -= cost;
          if (state.pet.stage >= 1) state.bank.unshift({ ...state.pet });
          selectNewEgg(btn.dataset.buyEgg);
          SFX.playHappy();
          document.getElementById('labModal').classList.add('hidden');
          showMessage(['DIGITAMA BARU!', btn.dataset.buyEgg + ' EGG', 'GOYANG UNTUK TETAS!']);
        });
      });

      container.querySelectorAll('.buy-item-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const cost = Number(btn.dataset.cost);
          const key = btn.dataset.buyItem;
          if (state.digiBits < cost) return;
          state.digiBits -= cost;
          state.inventory[key] = (state.inventory[key] || 0) + 1;
          SFX.playHappy();
          saveGame();
          renderLabContent();
        });
      });

      container.querySelectorAll('.convert-scan-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const sid = btn.dataset.convertId;
          if ((state.scanData[sid] || 0) < 100) return;
          state.scanData[sid] -= 100;
          collectDigimonToBank(sid, false);
          SFX.playCapture();
          renderLabContent();
        });
      });

      container.querySelectorAll('.hatch-boss-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const bId = btn.dataset.hatchBoss;
          if ((state.bossFragments[bId] || 0) < 100) return;
          state.bossFragments[bId] = 0;
          if (state.pet.stage >= 1) state.bank.unshift({ ...state.pet });
          selectNewEgg('BOSS', bId);
          document.getElementById('labModal').classList.add('hidden');
          SFX.playEvolution();
          showMessage(['BOSS EGG!', CAT.DB[bId]?.name || bId]);
        });
      });

    // ================= TAB 5: HIGH-PERFORMANCE 2,048 DIGIDEX =================
    } else if (activeLabTab === 'DEX') {
      const ownedSet = new Set(state.digidex);
      const q = dexFilter.search.trim().toLowerCase();

      const filtered = CAT.LIST.filter(d => {
        if (dexFilter.ownership === 'OWNED' && !ownedSet.has(d.id)) return false;
        if (dexFilter.ownership === 'LOCKED' && ownedSet.has(d.id)) return false;
        if (dexFilter.stage !== 'ALL') {
          if (dexFilter.stage === 'ARMOR' && !d.isArmor) return false;
          if (dexFilter.stage !== 'ARMOR' && String(d.stage) !== dexFilter.stage) return false;
        }
        if (dexFilter.family !== 'ALL' && d.family !== dexFilter.family) return false;
        if (dexFilter.rarity !== 'ALL' && d.rarity !== dexFilter.rarity) return false;
        if (dexFilter.category !== 'ALL' && d.category !== dexFilter.category) return false;
        if (q) {
          const dexTag = '#' + String(d.dexNo).padStart(4, '0');
          return d.fullName.toLowerCase().includes(q) || d.skill.toLowerCase().includes(q) || dexTag.includes(q);
        }
        return true;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / dexFilter.perPage));
      dexFilter.page = Math.min(totalPages, Math.max(1, dexFilter.page));
      const start = (dexFilter.page - 1) * dexFilter.perPage;
      const pageItems = filtered.slice(start, start + dexFilter.perPage);
      const pct = ((state.digidex.length / CAT.TOTAL_COUNT) * 100).toFixed(1);

      container.innerHTML = `
        <div class="p-2.5 rounded-2xl bg-slate-800/90 border border-sky-500/40 space-y-1.5">
          <div class="flex items-center justify-between text-[11px]">
            <span class="font-extrabold text-sky-300">📖 DIGIDEX (${state.digidex.length} / ${CAT.TOTAL_COUNT.toLocaleString('id-ID')})</span>
            <span class="font-extrabold text-amber-300">${pct}%</span>
          </div>
          <div class="h-2 bg-slate-950 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-sky-500 via-indigo-400 to-amber-400 transition-all" style="width:${Math.max(1, Number(pct))}%"></div>
          </div>
          <div class="text-[10px] font-bold text-slate-300">${getTamerRank(state.digidex.length)}</div>
        </div>

        <!-- Search & Compact Filters -->
        <div class="space-y-1.5">
          <input id="dexSearchInput" type="text" value="${dexFilter.search}" placeholder="Cari ${CAT.TOTAL_COUNT} Digimon (Nama, #0001, Skill)..." class="w-full bg-slate-800 border border-slate-600 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400" />
          <div class="grid grid-cols-3 gap-1 text-[10px]">
            <select id="dexOwnSel" class="bg-slate-800 border border-slate-700 rounded-lg px-1.5 py-1 text-white">
              <option value="ALL" ${dexFilter.ownership==='ALL'?'selected':''}>Semua (${CAT.TOTAL_COUNT})</option>
              <option value="OWNED" ${dexFilter.ownership==='OWNED'?'selected':''}>Dimiliki (${state.digidex.length})</option>
              <option value="LOCKED" ${dexFilter.ownership==='LOCKED'?'selected':''}>Terkunci</option>
            </select>
            <select id="dexStageSel" class="bg-slate-800 border border-slate-700 rounded-lg px-1.5 py-1 text-white">
              <option value="ALL" ${dexFilter.stage==='ALL'?'selected':''}>Semua Stage</option>
              <option value="1" ${dexFilter.stage==='1'?'selected':''}>Baby (1)</option>
              <option value="2" ${dexFilter.stage==='2'?'selected':''}>Rookie (2)</option>
              <option value="3" ${dexFilter.stage==='3'?'selected':''}>Champion (3)</option>
              <option value="ARMOR" ${dexFilter.stage==='ARMOR'?'selected':''}>Armor</option>
              <option value="4" ${dexFilter.stage==='4'?'selected':''}>Ultimate (4)</option>
              <option value="5" ${dexFilter.stage==='5'?'selected':''}>Mega (5)</option>
              <option value="6" ${dexFilter.stage==='6'?'selected':''}>Ultra (6)</option>
            </select>
            <select id="dexCatSel" class="bg-slate-800 border border-slate-700 rounded-lg px-1.5 py-1 text-white">
              <option value="ALL" ${dexFilter.category==='ALL'?'selected':''}>Semua Tipe</option>
              <option value="CANON" ${dexFilter.category==='CANON'?'selected':''}>Canon</option>
              <option value="ARMOR" ${dexFilter.category==='ARMOR'?'selected':''}>Armor</option>
              <option value="JOGRESS" ${dexFilter.category==='JOGRESS'?'selected':''}>Jogress/Ultra</option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-1 text-[10px]">
            <select id="dexFamSel" class="bg-slate-800 border border-slate-700 rounded-lg px-1.5 py-1 text-white">
              <option value="ALL" ${dexFilter.family==='ALL'?'selected':''}>Semua 12 Keluarga</option>
              ${CAT.FAMILY_KEYS.map(k => `<option value="${k}" ${dexFilter.family===k?'selected':''}>${CAT.FAMILIES[k].icon} ${CAT.FAMILIES[k].name}</option>`).join('')}
            </select>
            <select id="dexRarSel" class="bg-slate-800 border border-slate-700 rounded-lg px-1.5 py-1 text-white">
              <option value="ALL" ${dexFilter.rarity==='ALL'?'selected':''}>Semua Rarity</option>
              ${Object.keys(CAT.RARITIES).map(r => `<option value="${r}" ${dexFilter.rarity===r?'selected':''}>${'★'.repeat(CAT.RARITIES[r].stars)} ${CAT.RARITIES[r].label}</option>`).join('')}
            </select>
          </div>
        </div>

        <!-- Pagination Header -->
        <div class="flex items-center justify-between text-[10px] text-slate-300 bg-slate-950/60 px-2.5 py-1.5 rounded-xl border border-slate-800">
          <span>Hasil: <strong>${filtered.length}</strong> | Hal <strong>${dexFilter.page}/${totalPages}</strong></span>
          <div class="flex gap-1">
            <button id="dexPrevBtn" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-35 font-bold" ${dexFilter.page <= 1 ? 'disabled' : ''}>◀</button>
            <button id="dexNextBtn" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-35 font-bold" ${dexFilter.page >= totalPages ? 'disabled' : ''}>▶</button>
          </div>
        </div>

        <!-- Paginated 3-Column Card Grid -->
        <div class="grid grid-cols-3 gap-1.5">
          ${pageItems.map(sp => {
            const unlocked = ownedSet.has(sp.id);
            const rar = CAT.RARITIES[sp.rarity];
            const sprUrl = getCardPreviewUrl(sp, !unlocked);
            return `
              <button data-inspect="${sp.id}" class="dex-card p-1.5 rounded-2xl border ${unlocked ? 'bg-slate-800/90 hover:bg-slate-800' : 'bg-slate-900/70 border-slate-800'} flex flex-col items-center text-center transition relative" style="${unlocked ? 'border-color:' + rar.border : ''}">
                <span class="absolute top-1 left-1.5 text-[8px] font-bold text-slate-500">#${String(sp.dexNo).padStart(4,'0')}</span>
                <img src="${sprUrl}" class="w-16 h-16 mt-2 mb-0.5 sprite-pixel-img" style="${getCardImgStyle(!unlocked, sp)}" ${getCardImgFallbackAttr()} />
                <div class="font-extrabold text-[9.5px] ${unlocked ? 'text-white' : 'text-slate-500'} truncate w-full">${unlocked ? sp.fullName : '???'}</div>
                <div class="text-[8px] font-bold" style="color:${unlocked ? rar.color : '#475569'}">${unlocked ? sp.stageName : 'LOCKED'}</div>
              </button>
            `;
          }).join('') || '<div class="col-span-3 p-6 text-center text-slate-400">Tidak ada Digimon yang cocok dengan filter.</div>'}
        </div>
      `;

      // Bindings
      const bindFilter = (id, key, isSearch = false) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener(isSearch ? 'input' : 'change', (e) => {
          dexFilter[key] = e.target.value;
          dexFilter.page = 1;
          renderLabContent();
          if (isSearch) {
            const inp = document.getElementById(id);
            if (inp) { inp.focus(); inp.setSelectionRange(dexFilter.search.length, dexFilter.search.length); }
          }
        });
      };
      bindFilter('dexSearchInput', 'search', true);
      bindFilter('dexOwnSel', 'ownership');
      bindFilter('dexStageSel', 'stage');
      bindFilter('dexCatSel', 'category');
      bindFilter('dexFamSel', 'family');
      bindFilter('dexRarSel', 'rarity');

      const prevBtn = document.getElementById('dexPrevBtn');
      const nextBtn = document.getElementById('dexNextBtn');
      if (prevBtn) prevBtn.addEventListener('click', () => { SFX.beepSelect(); dexFilter.page--; renderLabContent(); });
      if (nextBtn) nextBtn.addEventListener('click', () => { SFX.beepSelect(); dexFilter.page++; renderLabContent(); });

      container.querySelectorAll('.dex-card').forEach(btn => {
        btn.addEventListener('click', () => { SFX.beepSelect(); openDigimonInspector(btn.dataset.inspect); });
      });
    }
  }

  // ==========================================================================
  // 9. BARCODE / QR SCANNER & LIVE FREQUENCY RADAR
  // ==========================================================================
  const scanModal = document.getElementById('scanModal');
  const scannerVideo = document.getElementById('scannerVideo');
  let cameraStream = null;
  let barcodeScanInterval = null;

  function openScannerModal() {
    SFX.beepConfirm();
    scanModal.classList.remove('hidden');
  }

  function closeScannerModal() {
    scanModal.classList.add('hidden');
    if (barcodeScanInterval) { clearInterval(barcodeScanInterval); barcodeScanInterval = null; }
    if (cameraStream) { cameraStream.getTracks().forEach(t => t.stop()); cameraStream = null; }
    scannerVideo.classList.add('hidden');
    document.getElementById('scannerPlaceholder').classList.remove('hidden');
    document.getElementById('scanTargetLine').classList.add('hidden');
  }

  document.getElementById('startCameraBtn').addEventListener('click', async () => {
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      scannerVideo.srcObject = cameraStream;
      await scannerVideo.play();
      scannerVideo.classList.remove('hidden');
      document.getElementById('scannerPlaceholder').classList.add('hidden');
      document.getElementById('scanTargetLine').classList.remove('hidden');

      if ('BarcodeDetector' in window) {
        const detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'qr_code', 'code_128', 'upc_a'] });
        barcodeScanInterval = setInterval(async () => {
          try {
            const codes = await detector.detect(scannerVideo);
            if (codes && codes.length > 0) processScannedCode(codes[0].rawValue);
          } catch (_) {}
        }, 450);
      } else {
        document.getElementById('cameraHint').textContent = 'Kamera aktif! Ketik angka barcode jika auto-detect belum didukung.';
      }
    } catch (_) {
      document.getElementById('cameraHint').textContent = 'Izin kamera tidak aktif. Gunakan input kode atau Radar Frekuensi di bawah!';
    }
  });

  function processScannedCode(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return;
    closeScannerModal();

    // Secret Easter Egg Codes (100% Sprite-Verified Legends!)
    const secretMap = {
      'WARGREYMON': 'WARGREYMON',
      'IMPERIALDRAMON': 'IMPERIALDRAMON_FM',
      'ARMAGEDDEMON': 'ARMAGEDDEMON',
      'COSMIC': 'APOCALYMON',
      'ROYAL': 'GALLANTMON',
      'SERAPH': 'SERAPHIMON'
    };
    if (secretMap[code] && CAT.DB[secretMap[code]]) {
      const sp = CAT.DB[secretMap[code]];
      collectDigimonToBank(sp.id, false);
      SFX.playGachaReveal('MYTHIC');
      setPartnerSpeech(`🎁 Kode rahasia aktif! ${sp.fullName} ditambahkan ke Digi-Bank!`);
      return showMessage(['KODE RAHASIA!', sp.name, 'MASUK DIGI-BANK!']);
    }

    // Deterministic mapping across ALL 2,048 Digimon!
    const sp = CAT.pickFromBarcodeHash(code);
    const h = CAT.hashStr(code);
    const roll = h % 3;

    if (roll === 0 || state.pet.stage === 0) {
      // Instant Scan Data / Recruit from barcode!
      const isNew = collectDigimonToBank(sp.id, false);
      SFX.playGachaReveal(sp.rarity);
      setPartnerSpeech(`📡 Barcode memanggil ${sp.fullName}!${isNew ? ' (BARU DI DIGIDEX!)' : ''}`);
      showMessage(['SCAN SUKSES!', sp.name, isNew ? 'BARU DI DEX!' : 'MASUK BANK!']);
    } else if (roll === 1) {
      // Wild Encounter Battle against the scanned Digimon (capturable!)
      const hp = Math.max(25, Math.round(sp.hp * 0.75));
      const atk = Math.max(6, Math.round(sp.atk * 0.5));
      startBattle(false, sp, sp.name, hp, atk, 85 + sp.stage * 25);
    } else {
      // Rare Item / Digi-Mental Drop
      const drops = ['COURAGE','FRIENDSHIP','LOVE','KNOWLEDGE','HOPE','LIGHT','X_PROGRAM','MIRACLE','BOND_CANDY'];
      const pick = drops[h % drops.length];
      state.inventory[pick] = (state.inventory[pick] || 0) + 1;
      state.digiBits += 120;
      saveGame();
      SFX.playVictory();
      showMessage(['SCAN ITEM!', '+1 ' + pick, '+120 DIGI-BITS']);
    }
  }

  document.getElementById('closeScanModal').addEventListener('click', closeScannerModal);
  document.getElementById('submitCodeBtn').addEventListener('click', () => {
    processScannedCode(document.getElementById('manualCodeInput').value);
  });
  document.querySelectorAll('.quick-code').forEach(btn => {
    btn.addEventListener('click', () => processScannedCode(btn.dataset.code));
  });
  const radarBtn = document.getElementById('randomRadarBtn');
  if (radarBtn) {
    radarBtn.addEventListener('click', () => {
      const freq = 'RADAR-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 99999);
      processScannedCode(freq);
    });
  }

  // ==========================================================================
  // 10. HARDWARE BUTTONS, DIRECT TOUCH PETTING, TIME TICK & DEV PANEL
  // ==========================================================================
  function handleButtonA() {
    SFX.unlock();
    triggerHaptic(15);
    if (ui.mode === 'HOME') {
      SFX.beepSelect();
      ui.selectedIcon = (ui.selectedIcon + 1) % MENU_ICONS.length;
    } else if (ui.mode === 'STATUS') {
      SFX.beepSelect();
      ui.statusPage = (ui.statusPage + 1) % 2;
    } else if (ui.mode === 'FEED_MENU') {
      SFX.beepSelect();
      ui.feedChoice = (ui.feedChoice + 1) % 3;
    } else if (ui.mode === 'TRAIN_SELECT') {
      SFX.beepSelect();
      ui.trainMenuChoice = (ui.trainMenuChoice + 1) % 3;
    } else if (ui.mode === 'DODGE_GAME') {
      ui.dodge.playerX = Math.max(8, ui.dodge.playerX - 18);
      SFX.beepSelect();
    } else if (ui.mode === 'QUEST_MAP') {
      SFX.beepSelect();
      const maxA = Math.min(CAT.BIOMES.length, state.unlockedArea || 1);
      state.pet.questArea = (state.pet.questArea % maxA) + 1;
      state.pet.questSteps = 0;
      saveGame();
    } else if (ui.mode === 'BATTLE_FIGHT') {
      attemptBattleCapture();
    } else if (ui.mode === 'TRAINING' || ui.mode === 'BATTLE_SHAKE') {
      triggerShakeAction();
    } else if (ui.mode === 'MESSAGE') {
      SFX.beepConfirm();
      const cb = ui.messageCallback;
      ui.mode = 'HOME';
      if (cb) cb();
    }
  }

  function handleButtonB() {
    SFX.unlock();
    triggerHaptic(20);
    if (ui.mode === 'HOME') {
      if (ui.selectedIcon >= 0) {
        SFX.beepConfirm();
        executeMenuIcon(ui.selectedIcon);
      } else {
        SFX.beepSelect();
        ui.selectedIcon = 0;
      }
    } else if (ui.mode === 'STATUS') {
      SFX.beepSelect();
      ui.statusPage = (ui.statusPage + 1) % 2;
    } else if (ui.mode === 'FEED_MENU') {
      feedPet(ui.feedChoice === 0 ? 'MEAT' : (ui.feedChoice === 1 ? 'PROTEIN' : 'CANDY'));
    } else if (ui.mode === 'TRAIN_SELECT') {
      if (ui.trainMenuChoice === 0) startPowerTraining();
      else if (ui.trainMenuChoice === 1) startDodgeTraining();
      else startTimingTraining();
    } else if (ui.mode === 'TIMING_GAME') {
      pressTimingStop();
    } else if (ui.mode === 'BATTLE_INTRO') {
      ui.battle.introTimer = Math.min(ui.battle.introTimer, 10);
    } else if (ui.mode === 'BATTLE_END' && ui.animTimer < 118) {
      ui.mode = 'HOME';
      triggerEvolution(false);
    } else if (ui.mode === 'TRAINING' || ui.mode === 'BATTLE_SHAKE') {
      triggerShakeAction();
    } else if (ui.mode === 'BATTLE_FIGHT') {
      attemptBattleGuard();
    } else if (ui.mode === 'QUEST_MAP') {
      advanceQuestStep();
    } else if (ui.mode === 'MESSAGE') {
      SFX.beepConfirm();
      const cb = ui.messageCallback;
      ui.mode = 'HOME';
      if (cb) cb();
    }
  }

  function handleButtonC() {
    SFX.unlock();
    triggerHaptic(15);
    if (ui.mode === 'HOME') {
      if (ui.selectedIcon >= 0) {
        SFX.beepCancel();
        ui.selectedIcon = -1;
      }
    } else if (ui.mode === 'DODGE_GAME') {
      ui.dodge.playerX = Math.min(122, ui.dodge.playerX + 18);
      SFX.beepSelect();
    } else if (ui.mode === 'BATTLE_FIGHT') {
      attemptBattleGuard();
    } else if (['STATUS', 'FEED_MENU', 'TRAIN_SELECT', 'QUEST_MAP', 'MESSAGE'].includes(ui.mode)) {
      SFX.beepCancel();
      SFX.setBgmTheme('HOME');
      ui.mode = 'HOME';
    }
  }

  document.getElementById('btnA').addEventListener('click', handleButtonA);
  document.getElementById('btnB').addEventListener('click', handleButtonB);
  document.getElementById('btnC').addEventListener('click', handleButtonC);
  document.getElementById('btnShake').addEventListener('click', triggerShakeAction);
  document.getElementById('btnPet').addEventListener('click', petTheDigimon);

  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') handleButtonA();
    if (e.key === 'b' || e.key === 'B' || e.key === 'Enter') handleButtonB();
    if (e.key === 'c' || e.key === 'C' || e.key === 'Escape' || e.key === 'ArrowRight') handleButtonC();
    if (e.key === ' ') { e.preventDefault(); triggerShakeAction(); }
    if (e.key === 'p' || e.key === 'P') petTheDigimon();
  });

  // Direct Interactive Canvas Touch / Click!
  canvas.addEventListener('click', (e) => {
    SFX.unlock();
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;

    if (ui.mode === 'MESSAGE' || ui.mode === 'BATTLE_INTRO') return handleButtonB();
    if (ui.mode === 'BATTLE_END' && ui.animTimer < 118) return handleButtonB();
    if (ui.mode === 'TIMING_GAME') return pressTimingStop();
    if (ui.mode === 'DODGE_GAME') {
      if (x < W / 2) handleButtonA();
      else handleButtonC();
      return;
    }
    if (ui.mode === 'BATTLE_FIGHT') {
      if (ui.battle.turnPhase === 'BEAM_CLASH') { attemptBattleGuard(); return; }
      if (x > W * 0.55 && ui.battle.turnPhase !== 'ENEMY_SHOT') attemptBattleCapture();
      else attemptBattleGuard();
      return;
    }

    if (['HOME', 'STATUS', 'FEED_MENU', 'TRAIN_SELECT', 'QUEST_MAP'].includes(ui.mode)) {
      if (y <= 15) {
        const col = Math.min(3, Math.max(0, Math.floor(x / (W / 4))));
        ui.selectedIcon = col;
        SFX.beepConfirm();
        return executeMenuIcon(col);
      }
      if (y >= H - 15) {
        const col = Math.min(3, Math.max(0, Math.floor(x / (W / 4))));
        ui.selectedIcon = 4 + col;
        SFX.beepConfirm();
        return executeMenuIcon(4 + col);
      }
    }

    if (ui.mode === 'HOME') {
      // Check shooting star tap!
      if (petAI.shootingStar && Math.hypot(x - petAI.shootingStar.x, y - petAI.shootingStar.y) < 22) {
        petAI.shootingStar = null;
        state.digiBits += 120;
        spawnParticles(x, y, 'SPARK', 14, '#fde047');
        spawnFloatingText(x, y, '+120 BITS!', '#fde047');
        SFX.playVictory();
        setPartnerSpeech('🌠 Keren! Bintang Data tertangkap! (+120 Digi-Bits!)');
        saveGame();
        return;
      }
      // Tap directly on your Digimon to PET it!
      if (Math.abs(x - (petAI.x + 16)) < 26 && Math.abs(y - 68) < 28) {
        petTheDigimon();
        return;
      }
    }

    if (['TRAINING', 'BATTLE_SHAKE', 'QUEST_MAP'].includes(ui.mode)) triggerShakeAction();
  });

  // Accelerometer Shake Detection
  let lastShakeTime = 0;
  function setupMotionListener() {
    window.addEventListener('devicemotion', (event) => {
      const acc = event.accelerationIncludingGravity || event.acceleration;
      if (!acc) return;
      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      const now = Date.now();
      if (mag > 19 && now - lastShakeTime > 320) {
        lastShakeTime = now;
        triggerShakeAction();
      }
    });
  }
  setupMotionListener();

  document.getElementById('motionPermBtn').addEventListener('click', async () => {
    SFX.unlock();
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        const res = await DeviceMotionEvent.requestPermission();
        if (res === 'granted') {
          setupMotionListener();
          document.getElementById('motionStatusText').textContent = 'Aktif';
          SFX.playHappy();
        }
      } catch (_) {}
    } else {
      setupMotionListener();
      document.getElementById('motionStatusText').textContent = 'Aktif';
      SFX.playHappy();
    }
  });

  function updateTopBottomHUD() {
    const p = state.pet;
    const sp = getActiveSpecies();
    const wObj = WEATHERS.find(w => w.id === state.weather) || WEATHERS[0];

    document.getElementById('bitsDisplay').textContent = state.digiBits.toLocaleString('id-ID');
    document.getElementById('genBadge').textContent = 'GEN ' + state.generation;
    document.getElementById('dexCountBadge').textContent = state.digidex.length + '/' + CAT.TOTAL_COUNT;
    document.getElementById('dayNightBadge').textContent = (isNightTime() ? '🌙' : wObj.icon) + ' ' + wObj.label;

    const moodIcons = ['😢','😟','😐','🙂','😊','🤩'];
    document.getElementById('moodBadge').textContent = p.isSick ? '🤒' : (!p.lightsOn ? '😴' : moodIcons[Math.min(5, Math.max(0, p.mood || 3))]);
    document.getElementById('bondBadge').textContent = '❤️ LV.' + (p.bondLevel || 1);

    // Dynamic ambient shell glow matching active Digimon's Element/Family!
    const shell = document.getElementById('digiviceShell');
    if (sp && CAT.FAMILIES[sp.family]) {
      shell.style.setProperty('--partner-aura', CAT.FAMILIES[sp.family].color + '55');
    }

    const needsCall = p.hunger === 0 || p.poopCount >= 2 || p.isSick || (p.isSleepy && p.lightsOn);
    document.getElementById('alertBadge').classList.toggle('hidden', !needsCall);
    document.getElementById('ledIndicator').classList.toggle('active', needsCall);

    // Display mode CSS sync
    const lcdWrap = document.getElementById('lcdWrapper');
    lcdWrap.classList.toggle('mode-sprite', state.displayMode === 'SPRITE');
    lcdWrap.classList.toggle('mode-hd', state.displayMode === 'HD');
    lcdWrap.classList.toggle('mode-classic', state.displayMode === 'CLASSIC');
    lcdWrap.classList.toggle('mode-amber', state.displayMode === 'AMBER');
    lcdWrap.classList.toggle('mode-color', state.displayMode === 'COLOR');
    const modeIcons = { SPRITE: '🖼️', HD: '✨', COLOR: '🌈', CLASSIC: '📟', AMBER: '🟠' };
    document.getElementById('displayModeLabel').textContent = modeIcons[state.displayMode] || '🖼️';
  }

  function processTimeTick() {
    const now = Date.now();
    const deltaHours = (now - state.pet.lastTick) / 3600000;
    state.pet.lastTick = now;

    // Natural Dynamic Weather Shift every ~3 minutes
    state.weatherTimer = (state.weatherTimer || 0) + 15;
    if (state.weatherTimer >= 180) {
      state.weatherTimer = 0;
      const wPick = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
      state.weather = wPick.id;
      setPartnerSpeech(`Cuaca berubah menjadi ${wObjLabel(wPick)}! (${wPick.bonus})`);
    }

    if (deltaHours > 0) {
      state.pet.ageHours = +(state.pet.ageHours + deltaHours).toFixed(3);
      if (state.pet.stage === 0) {
        state.pet.hatchProgress = Math.min(100, state.pet.hatchProgress + deltaHours * 3600);
        triggerEvolution(false);
      } else {
        if (deltaHours >= 0.4) {
          const ticks = Math.min(6, Math.floor(deltaHours / 0.4));
          for (let i = 0; i < ticks; i++) {
            if (state.pet.lightsOn) {
              if (state.pet.hunger > 0) state.pet.hunger--;
              else state.pet.careMistakes++;
              if (state.pet.poopCount < 4 && Math.random() < 0.45) {
                state.pet.poopCount++;
                if (state.pet.poopCount >= 3) state.pet.isSick = true;
              }
            } else {
              state.pet.dp = Math.min(state.pet.maxDp, state.pet.dp + 5);
            }
          }
        }
        triggerEvolution(false);
      }
    }
    updateTopBottomHUD();
    saveGame();
  }

  function wObjLabel(w) { return w.icon + ' ' + w.label; }

  // Starter Modal Controls
  function openStarterModal(isReincarnation = false) {
    document.getElementById('starterSubtitle').textContent = isReincarnation
      ? `Generasi ${state.generation} siap lahir (+${(state.generation - 1) * 15}% stat)! Pilih 1 dari 6 Digitama:`
      : `Pilih Digitama pertamamu dari 6 elemen Dunia Digital untuk memulai koleksi ${CAT.TOTAL_COUNT} Digimon!`;
    document.getElementById('starterModal').classList.remove('hidden');
  }

  document.querySelectorAll('.starter-card').forEach(btn => {
    btn.addEventListener('click', () => {
      SFX.unlock();
      selectNewEgg(btn.dataset.egg);
      document.getElementById('starterModal').classList.add('hidden');
      SFX.playHappy();
      showMessage(['DIGITAMA SIAP!', 'GOYANG / KETUK', 'UNTUK MENETAS!']);
    });
  });

  // Digi-Lab & Inspector Modal Controls
  document.getElementById('openLabBtn').addEventListener('click', () => {
    SFX.beepConfirm();
    renderLabContent();
    document.getElementById('labModal').classList.remove('hidden');
  });
  document.getElementById('closeLabModal').addEventListener('click', () => {
    document.getElementById('labModal').classList.add('hidden');
  });
  document.getElementById('closeInspectorModal').addEventListener('click', () => {
    stopInspectorAnimation();
    document.getElementById('inspectorModal').classList.add('hidden');
  });
  document.querySelectorAll('.lab-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      SFX.beepSelect();
      activeLabTab = tab.dataset.tab;
      renderLabContent();
    });
  });

  // Top Header Controls
  document.getElementById('soundToggleBtn').addEventListener('click', () => {
    SFX.enabled = !SFX.enabled;
    document.getElementById('soundIcon').textContent = SFX.enabled ? '🔊' : '🔇';
    if (SFX.enabled) SFX.beepConfirm();
  });

  document.getElementById('bgmToggleBtn').addEventListener('click', () => {
    SFX.setBgm(!SFX.bgmEnabled);
    document.getElementById('bgmIcon').textContent = SFX.bgmEnabled ? '🎵' : '🔕';
    if (SFX.bgmEnabled) SFX.beepConfirm();
  });

  document.getElementById('displayModeBtn').addEventListener('click', () => {
    const order = ['SPRITE', 'HD', 'COLOR', 'CLASSIC', 'AMBER'];
    state.displayMode = order[(order.indexOf(state.displayMode) + 1) % order.length];
    SFX.beepSelect();
    const names = { SPRITE: '🖼️ Pixel Sprite PNG', HD: '✨ HD Realis 2.5D', COLOR: '🌈 Pixel Color', CLASSIC: '📟 Classic Mono D-3', AMBER: '🟠 Retro Amber' };
    setPartnerSpeech(`Mode layar diubah ke ${names[state.displayMode]}!`);
    saveGame();
  });

  document.getElementById('backlightToggleBtn').addEventListener('click', () => {
    state.backlightOn = !state.backlightOn;
    document.getElementById('lcdWrapper').classList.toggle('backlight-on', state.backlightOn);
    SFX.beepSelect();
    saveGame();
  });

  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      document.body.className = dot.dataset.theme;
      SFX.beepSelect();
    });
  });

  // Dev Testing Panel Controls
  const devModal = document.getElementById('devModal');
  document.getElementById('openDevBtn').addEventListener('click', () => { SFX.beepConfirm(); devModal.classList.remove('hidden'); });
  document.getElementById('closeDevModal').addEventListener('click', () => devModal.classList.add('hidden'));

  document.getElementById('devEvolve').addEventListener('click', () => {
    devModal.classList.add('hidden');
    if (!triggerEvolution(true)) showMessage(['SUDAH STAGE', 'MAKSIMAL!']);
  });
  document.getElementById('devAddBits').addEventListener('click', () => {
    devModal.classList.add('hidden');
    state.digiBits += 5000;
    SFX.playHappy();
    saveGame();
    showMessage(['+5000 BITS!', 'DITAMBAHKAN!']);
  });
  document.getElementById('devToggleDayNight').addEventListener('click', () => {
    devModal.classList.add('hidden');
    state.forcedNightMode = !isNightTime();
    SFX.beepConfirm();
    saveGame();
    showMessage(['MODE WAKTU:', state.forcedNightMode ? 'MALAM (NIGHT)' : 'SIANG (DAY)']);
  });
  document.getElementById('devCycleWeather').addEventListener('click', () => {
    devModal.classList.add('hidden');
    const idx = WEATHERS.findIndex(w => w.id === state.weather);
    const next = WEATHERS[(idx + 1) % WEATHERS.length];
    state.weather = next.id;
    SFX.beepConfirm();
    saveGame();
    setPartnerSpeech(`Cuaca diatur ke ${next.icon} ${next.label} (${next.bonus})`);
    showMessage(['CUACA BARU:', next.label, next.bonus]);
  });
  document.getElementById('devUnlockMental').addEventListener('click', () => {
    devModal.classList.add('hidden');
    Object.keys(CAT.DIGI_MENTALS).forEach(k => { state.inventory[k] = (state.inventory[k] || 0) + 2; });
    state.inventory.BOND_CANDY = (state.inventory.BOND_CANDY || 0) + 5;
    state.inventory.EVO_ACCEL = (state.inventory.EVO_ACCEL || 0) + 3;
    SFX.playVictory();
    saveGame();
    showMessage(['+ALL MENTALS', '& X-SERUM!', 'CEK DIGI-LAB!']);
  });
  document.getElementById('devSummon20').addEventListener('click', () => {
    devModal.classList.add('hidden');
    let addedNew = 0;
    for (let i = 0; i < 20; i++) {
      const sp = CAT.rollGachaDigimon(i % 4 === 0 ? 'LEGEND_BANNER' : 'STANDARD');
      if (collectDigimonToBank(sp.id, false)) addedNew++;
    }
    state.unlockedArea = CAT.BIOMES.length;
    SFX.playGachaReveal('LEGENDARY');
    saveGame();
    showMessage(['+20 DIGIMON!', addedNew + ' BARU DI DEX!', '12 ZONA BUKA!']);
  });
  const devTriggerVisitorBtn = document.getElementById('devTriggerVisitor');
  if (devTriggerVisitorBtn) {
    devTriggerVisitorBtn.addEventListener('click', () => {
      devModal.classList.add('hidden');
      petAI.shootingStar = { x: 148, y: 20, vx: -0.7, vy: 0.22, active: true };
      ui.mode = 'HOME';
      SFX.beepAlert();
      setPartnerSpeech('🌠 Bintang Data muncul! Ketuk bintang di layar untuk +120 Bits!');
    });
  }
  document.getElementById('devRefillAll').addEventListener('click', () => {
    devModal.classList.add('hidden');
    state.pet.hunger = 4;
    state.pet.strength = 4;
    state.pet.mood = 5;
    state.pet.dp = state.pet.maxDp;
    state.pet.isSick = false;
    state.pet.poopCount = 0;
    addBondExp(40);
    SFX.playHappy();
    saveGame();
    showMessage(['SEMUA STATS', '& BOND PENUH!']);
  });
  document.getElementById('devResetSave').addEventListener('click', () => {
    devModal.classList.add('hidden');
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_KEY);
    state = createDefaultSave();
    saveGame();
    openStarterModal(false);
  });

  // ==========================================================================
  // 11. ONLINE LINK HUB (LIVE P2P ROOM, SHAREABLE DUEL/DNA/GIFT, DAILY RAID & PWA)
  // ==========================================================================
  let activeOnlineTab = 'ROOM';
  let onlineFeedback = '';

  function buildMyOnlineProfile() {
    const sp = getActiveSpecies() || CAT.DB.KOROMON;
    const stats = getPetCombatStats();
    return {
      tamer: state.online.tamerName || 'TAMER',
      bp: state.online.bp || 1000,
      sp: sp.id,
      name: sp.fullName,
      stage: sp.stage,
      attr: sp.attr,
      hp: stats.hp,
      atk: stats.atk,
      spd: stats.spd,
      bond: state.pet.bondLevel || 1,
      gen: state.generation || 1
    };
  }

  function executeReceivedPacket(pkt) {
    if (!pkt || !pkt.sp || !CAT.DB[pkt.sp]) return false;
    const sp = CAT.DB[pkt.sp];
    const fromTamer = pkt.tamer || 'TAMER ONLINE';

    if (pkt.t === 'DUEL') {
      if (state.pet.stage === 0) {
        showMessage(['TETASKAN TELUR', 'DULU UNTUK', 'DUEL ONLINE!']);
        return true;
      }
      const modal = document.getElementById('onlineModal');
      if (modal) modal.classList.add('hidden');
      const hp = Math.max(40, Number(pkt.hp) || sp.hp);
      const atk = Math.max(8, Math.round((Number(pkt.atk) || sp.atk) * 0.55));
      startBattle(false, sp, fromTamer.slice(0, 10), hp, atk, 240, {
        type: 'PVP_LINK',
        tamerName: fromTamer,
        bpReward: 30
      });
      setPartnerSpeech(`⚔️ Duel Online melawan ${sp.fullName} milik ${fromTamer}!`);
      return true;
    }

    if (pkt.t === 'JOGRESS') {
      if (state.pet.stage === 0 || !state.pet.speciesId) {
        showMessage(['TETASKAN TELUR', 'DULU UNTUK', 'ONLINE JOGRESS!']);
        return true;
      }
      const res = CAT.resolveJogress(state.pet.speciesId, sp.id);
      if (!res || !res.result) return false;
      const modal = document.getElementById('onlineModal');
      if (modal) modal.classList.add('hidden');
      const isNew = collectDigimonToBank(res.result.id, false);
      SFX.playJogress();
      setPartnerSpeech(`🧬 Online Jogress bersama ${fromTamer}! Menghasilkan ${res.result.fullName}!`);
      showMessage(['ONLINE JOGRESS!', res.result.name, isNew ? 'BARU DI DIGIDEX!' : 'MASUK DIGI-BANK!']);
      return true;
    }

    if (pkt.t === 'GIFT') {
      const gid = pkt.gid || (pkt.sp + '_' + fromTamer);
      if (state.online.redeemedGifts.includes(gid)) {
        SFX.beepCancel();
        showMessage(['HADIAH SUDAH', 'PERNAH DIKLAIM!']);
        return true;
      }
      state.online.redeemedGifts.push(gid);
      if (state.online.redeemedGifts.length > 200) state.online.redeemedGifts.shift();
      const isNew = collectDigimonToBank(sp.id, false);
      const modal = document.getElementById('onlineModal');
      if (modal) modal.classList.add('hidden');
      SFX.playGachaReveal(sp.rarity);
      setPartnerSpeech(`🎁 Hadiah dari ${fromTamer}! ${sp.fullName} bergabung ke Digi-Bank!`);
      showMessage(['GIFT DITERIMA!', sp.name, isNew ? 'BARU DI DIGIDEX!' : 'MASUK DIGI-BANK!']);
      return true;
    }
    return false;
  }

  function updatePWAStatusBadges() {
    if (!ONLINE) return;
    const pwa = ONLINE.pwaState;
    const topInstallBtn = document.getElementById('installAppBtn');
    if (topInstallBtn) {
      topInstallBtn.classList.toggle('hidden', pwa.isStandalone);
    }
    const netDot = document.getElementById('onlineNetDot');
    if (netDot) {
      netDot.className = 'w-2 h-2 rounded-full ' + (pwa.isOnline ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]' : 'bg-amber-400');
    }
  }

  function renderOnlineContent() {
    const container = document.getElementById('onlineContent');
    if (!container || !ONLINE) return;

    document.querySelectorAll('.online-tab').forEach(t => {
      const act = t.dataset.otab === activeOnlineTab;
      t.classList.toggle('bg-emerald-600', act);
      t.classList.toggle('text-white', act);
      t.classList.toggle('bg-slate-800', !act);
      t.classList.toggle('text-slate-300', !act);
    });

    const myProf = buildMyOnlineProfile();
    const mySp = CAT.DB[myProf.sp];
    const rank = ONLINE.getOnlineRankTitle(state.online.bp || 1000);
    const room = ONLINE.room;

    // --- TAB 1: LIVE SERVERLESS P2P ROOM ---
    if (activeOnlineTab === 'ROOM') {
      const rem = room.remoteProfile;
      const remSp = rem && CAT.DB[rem.sp];
      const isConnected = room.status === 'CONNECTED' && rem;
      const isWaiting = room.status === 'WAITING';

      container.innerHTML = `
        <div class="p-3 rounded-2xl bg-gradient-to-br from-emerald-950/90 to-slate-900 border border-emerald-500/40 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-extrabold text-emerald-300">📡 LIVE ROOM P2P (TANPA DATABASE)</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${ONLINE.pwaState.isOnline ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}">${ONLINE.pwaState.isOnline ? '🟢 ONLINE' : '🟠 OFFLINE'}</span>
          </div>
          <p class="text-[10.5px] text-slate-300">Hubungkan 2 HP secara <strong>langsung (Peer-to-Peer)</strong> menggunakan 4 digit Kode Room — tanpa server/database pribadi!</p>

          <div class="p-2 rounded-xl bg-slate-950/80 border border-slate-700 text-[11px] flex items-center justify-between gap-2">
            <span class="text-sky-200 font-semibold">${room.statusMsg}</span>
            ${room.status !== 'IDLE' ? `<button id="p2pDisconnectBtn" class="px-2 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white font-bold text-[10px] shrink-0">Putus</button>` : ''}
          </div>

          ${!isConnected ? `
            <div class="grid grid-cols-1 gap-2 pt-1">
              <button id="p2pCreateBtn" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg">
                🏠 BUAT ROOM LIVE BARU
              </button>
              ${isWaiting ? `
                <div class="p-2.5 rounded-xl bg-slate-900 border border-emerald-400/50 text-center space-y-1.5">
                  <div class="text-[10px] text-slate-400">KODE ROOM KAMU:</div>
                  <div class="pixel-font text-lg text-amber-300 tracking-widest">#${room.roomCode}</div>
                  <button id="p2pShareRoomBtn" class="w-full py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px]">📤 Kirim Link Room ke WhatsApp / Teman</button>
                </div>
              ` : ''}
              <div class="flex gap-1.5">
                <input id="p2pJoinInput" type="text" maxlength="6" placeholder="Ketik 4 digit Kode Room..." class="flex-1 bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400" />
                <button id="p2pJoinBtn" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-xs">GABUNG</button>
              </div>
            </div>
          ` : `
            <div class="grid grid-cols-2 gap-2 pt-1">
              <div class="p-2 rounded-xl bg-slate-900/90 border border-sky-500/40 text-center">
                <img src="${getCardPreviewUrl(mySp, false)}" class="w-16 h-16 mx-auto sprite-pixel-img" style="${getCardImgStyle(false, mySp)}" ${getCardImgFallbackAttr()} />
                <div class="text-[10px] font-extrabold text-sky-300 truncate">${myProf.tamer}</div>
                <div class="text-[9px] text-white truncate">${mySp.fullName}</div>
              </div>
              <div class="p-2 rounded-xl bg-slate-900/90 border border-rose-500/40 text-center">
                <img src="${remSp ? getCardPreviewUrl(remSp, false) : ''}" class="w-16 h-16 mx-auto sprite-pixel-img" style="${getCardImgStyle(false, remSp)}" ${getCardImgFallbackAttr()} />
                <div class="text-[10px] font-extrabold text-rose-300 truncate">${rem.tamer}</div>
                <div class="text-[9px] text-white truncate">${remSp ? remSp.fullName : rem.name}</div>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-1.5">
              <button id="p2pStartDuelBtn" class="py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[10px]">⚔️ LIVE DUEL</button>
              <button id="p2pJogressBtn" class="py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px]">🧬 JOGRESS</button>
              <button id="p2pTradeBtn" class="py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-[10px]">🔄 TUKAR</button>
            </div>

            <div class="flex flex-wrap gap-1 pt-1">
              ${['👋 Halo!', '🔥 Ayo Duel!', '🧬 Jogress Yuk!', '🎉 GG Keren!'].map(em => `
                <button data-emote="${em}" class="p2p-emote-btn px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-bold text-slate-200">${em}</button>
              `).join('')}
            </div>

            ${room.chatLog.length > 0 ? `
              <div class="p-2 rounded-xl bg-slate-950/80 border border-slate-800 max-h-20 overflow-y-auto space-y-0.5 text-[10px]">
                ${room.chatLog.map(c => `<div><strong class="text-sky-300">${c.from}:</strong> <span class="text-slate-200">${c.text}</span></div>`).join('')}
              </div>
            ` : ''}
          `}
        </div>
        ${onlineFeedback ? `<div class="p-2 rounded-xl bg-sky-950/80 border border-sky-500/40 text-sky-200 text-[11px] font-bold text-center">${onlineFeedback}</div>` : ''}
      `;

      const createBtn = document.getElementById('p2pCreateBtn');
      if (createBtn) createBtn.addEventListener('click', () => { SFX.beepConfirm(); room.createRoom(buildMyOnlineProfile()); });

      const shareRoomBtn = document.getElementById('p2pShareRoomBtn');
      if (shareRoomBtn) {
        shareRoomBtn.addEventListener('click', async () => {
          const url = ONLINE.buildShareUrl('room', room.roomCode);
          const st = await ONLINE.shareOrCopy('Digi-Pulse D3 Live Room', `Ayo duel Digimon Live denganku! Kode Room: #${room.roomCode}`, url);
          onlineFeedback = st === 'SHARED' ? '✅ Link Room dibagikan!' : `📋 Disalin! Kirim ke teman: ${url}`;
          SFX.playHappy();
          renderOnlineContent();
        });
      }

      const joinBtn = document.getElementById('p2pJoinBtn');
      if (joinBtn) {
        joinBtn.addEventListener('click', () => {
          const code = document.getElementById('p2pJoinInput')?.value || '';
          SFX.beepConfirm();
          room.joinRoom(code, buildMyOnlineProfile());
        });
      }

      const discBtn = document.getElementById('p2pDisconnectBtn');
      if (discBtn) discBtn.addEventListener('click', () => { SFX.beepCancel(); room.disconnect(); renderOnlineContent(); });

      const duelBtn = document.getElementById('p2pStartDuelBtn');
      if (duelBtn && remSp) {
        duelBtn.addEventListener('click', () => {
          room.send('DUEL_START', buildMyOnlineProfile());
          document.getElementById('onlineModal').classList.add('hidden');
          startBattle(false, remSp, (rem.tamer || 'RIVAL').slice(0, 10), rem.hp || remSp.hp, Math.round((rem.atk || remSp.atk) * 0.55), 300, {
            type: 'LIVE_P2P', tamerName: rem.tamer, bpReward: 40
          });
        });
      }

      const jogBtn = document.getElementById('p2pJogressBtn');
      if (jogBtn && remSp) {
        jogBtn.addEventListener('click', () => {
          const res = CAT.resolveJogress(mySp.id, remSp.id);
          if (!res) return;
          room.send('JOGRESS_SYNC', { resultId: res.result.id, from: myProf.tamer });
          collectDigimonToBank(res.result.id, false);
          document.getElementById('onlineModal').classList.add('hidden');
          SFX.playJogress();
          showMessage(['LIVE JOGRESS!', res.result.name, 'MASUK DIGI-BANK!']);
        });
      }

      const tradeBtn = document.getElementById('p2pTradeBtn');
      if (tradeBtn && remSp) {
        tradeBtn.addEventListener('click', () => {
          if (state.pet.stage === 0) return;
          const mySend = mySp.id;
          room.send('TRADE_EXEC', { speciesId: mySend, from: myProf.tamer });
          state.pet = createPetRecordFromSpecies(remSp.id);
          unlockDigidex(remSp.id);
          saveGame();
          room.send('PROFILE_UPDATE', buildMyOnlineProfile());
          document.getElementById('onlineModal').classList.add('hidden');
          SFX.playCapture();
          showMessage(['LIVE TRADE!', 'DAPAT:', remSp.name]);
        });
      }

      container.querySelectorAll('.p2p-emote-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const txt = btn.dataset.emote;
          room.send('EMOTE', { text: txt });
          room.chatLog.push({ from: 'Kamu', text: txt });
          if (room.chatLog.length > 10) room.chatLog.shift();
          SFX.beepSelect();
          renderOnlineContent();
        });
      });

    // --- TAB 2: SHAREABLE WHATSAPP / TELEGRAM DUEL, JOGRESS & GIFT LINKS ---
    } else if (activeOnlineTab === 'LINK') {
      container.innerHTML = `
        <div class="p-3 rounded-2xl bg-slate-800/90 border border-sky-500/40 space-y-2">
          <div class="font-extrabold text-sky-300">📤 KIRIM LINK / KODE KE TEMAN</div>
          <p class="text-[10.5px] text-slate-300">Kirim tantangan Duel PvP, DNA Jogress, atau Hadiah Digimon lewat WhatsApp/Telegram — 100% tanpa database & bisa dibuka kapan saja!</p>
          <div class="grid grid-cols-1 gap-1.5">
            <button id="shareDuelBtn" class="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs flex items-center justify-between">
              <span>⚔️ Bagikan Link Duel PvP (${mySp.fullName})</span><span>📤</span>
            </button>
            <button id="shareJogressBtn" class="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs flex items-center justify-between">
              <span>🧬 Bagikan Link DNA Jogress</span><span>📤</span>
            </button>
            <button id="shareGiftBtn" class="py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs flex items-center justify-between">
              <span>🎁 Kirim Hadiah Copy ${mySp.fullName}</span><span>📤</span>
            </button>
          </div>
          <textarea id="generatedLinkBox" readonly rows="2" class="hidden w-full bg-slate-950 border border-slate-700 rounded-xl p-2 text-[10px] text-emerald-300 font-mono"></textarea>
        </div>

        <div class="p-3 rounded-2xl bg-slate-800/90 border border-emerald-500/40 space-y-2">
          <div class="font-extrabold text-emerald-300">📥 TERIMA LINK / KODE TEMAN</div>
          <textarea id="pasteLinkInput" rows="2" placeholder="Tempel Link (?duel=...) atau Kode D3DUEL- / D3DNA- / D3GIFT- dari teman..." class="w-full bg-slate-900 border border-slate-600 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-emerald-400"></textarea>
          <button id="acceptLinkBtn" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs">
            🚀 JALANKAN DUEL / JOGRESS / GIFT!
          </button>
        </div>
        ${onlineFeedback ? `<div class="p-2 rounded-xl bg-sky-950/80 border border-sky-500/40 text-sky-200 text-[11px] font-bold text-center">${onlineFeedback}</div>` : ''}
      `;

      const doShare = async (type, param, prefix, label) => {
        const payload = { ...buildMyOnlineProfile() };
        if (type === 'GIFT') payload.gid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const token = ONLINE.encodeLinkPacket(type, payload);
        const url = ONLINE.buildShareUrl(param, token);
        const displayStr = url.startsWith('http') ? url : (prefix + token);
        const st = await ONLINE.shareOrCopy('Digi-Pulse D3 ' + label, `${state.online.tamerName} mengajak ${label} dengan ${mySp.fullName}!`, displayStr);
        const box = document.getElementById('generatedLinkBox');
        if (box) { box.value = displayStr; box.classList.remove('hidden'); }
        onlineFeedback = st === 'SHARED' ? `✅ ${label} dibagikan!` : `📋 ${label} disalin! Tempel di WhatsApp/Telegram temanmu.`;
        SFX.playHappy();
        const fb = container.querySelector('.text-sky-200');
        if (fb) fb.textContent = onlineFeedback;
      };

      document.getElementById('shareDuelBtn').addEventListener('click', () => doShare('DUEL', 'duel', 'D3DUEL-', 'Duel PvP'));
      document.getElementById('shareJogressBtn').addEventListener('click', () => doShare('JOGRESS', 'jogress', 'D3DNA-', 'DNA Jogress'));
      document.getElementById('shareGiftBtn').addEventListener('click', () => doShare('GIFT', 'gift', 'D3GIFT-', 'Hadiah Digimon'));

      document.getElementById('acceptLinkBtn').addEventListener('click', () => {
        const raw = document.getElementById('pasteLinkInput')?.value || '';
        const pkt = ONLINE.decodeLinkPacket(raw);
        if (!pkt) {
          SFX.beepCancel();
          onlineFeedback = '❌ Kode atau Link tidak valid. Pastikan seluruh teks tersalin lengkap!';
          renderOnlineContent();
          return;
        }
        SFX.beepConfirm();
        executeReceivedPacket(pkt);
      });

    // --- TAB 3: DAILY GLOBAL ONLINE RAID & ARENA ---
    } else if (activeOnlineTab === 'RAID') {
      const daily = ONLINE.getDailyGlobalChallenge();
      const raidDone = state.online.lastRaidDate === daily.dateKey;
      const clearedTiers = state.online.arenaCleared[daily.dateKey] || [];
      const bSp = daily.boss;

      container.innerHTML = `
        <div class="p-2.5 rounded-2xl bg-slate-800/90 border border-amber-500/40 flex items-center justify-between">
          <div>
            <div class="text-[10px] font-bold text-slate-400">ONLINE RANK (${state.online.tamerName})</div>
            <div class="font-extrabold text-xs" style="color:${rank.color}">${rank.label}</div>
          </div>
          <div class="text-right">
            <div class="pixel-font text-xs text-amber-300">${state.online.bp} BP</div>
            <div class="text-[10px] text-slate-400">Win ${state.online.onlineWins}/${state.online.onlineBattles}</div>
          </div>
        </div>

        <div class="p-3 rounded-2xl bg-gradient-to-br from-rose-950/90 to-slate-900 border border-rose-500/50 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-extrabold text-rose-300">🌍 GLOBAL DAILY RAID (${daily.dateKey})</span>
            <span class="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 font-bold">SERAGAM SEDUNIA</span>
          </div>
          <div class="flex items-center gap-3">
            <img src="${getCardPreviewUrl(bSp, false)}" class="w-16 h-16 bg-slate-950 rounded-2xl p-1 border border-rose-400/60 shrink-0 sprite-pixel-img" style="${getCardImgStyle(false, bSp)}" ${getCardImgFallbackAttr()} />
            <div class="flex-1 min-w-0">
              <div class="font-extrabold text-sm text-white truncate">${bSp.fullName}</div>
              <div class="text-[10px] text-amber-300 font-bold">${bSp.stageName} • ${bSp.rarity} • ${bSp.attr}</div>
              <div class="text-[10px] text-slate-300">Hadiah: +${daily.raidBits}🪙, +${daily.raidBp} BP, +1 X-Serum</div>
            </div>
          </div>
          <button id="startDailyRaidBtn" class="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-45 text-white font-extrabold text-xs" ${raidDone ? 'disabled' : ''}>
            ${raidDone ? '✅ RAID HARI INI SUDAH SELESAI!' : '⚔️ TANTANG GLOBAL RAID BOSS!'}
          </button>
        </div>

        <div class="space-y-1.5">
          <div class="font-extrabold text-sky-300">🏆 DAILY ONLINE ARENA (3 RONDE)</div>
          ${daily.challengers.map(ch => {
            const done = clearedTiers.includes(ch.tier);
            return `
              <div class="flex items-center justify-between p-2 rounded-2xl bg-slate-800/90 border ${done ? 'border-emerald-500/40' : 'border-slate-700'} gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <img src="${getCardPreviewUrl(ch.species, false)}" class="w-12 h-12 bg-slate-950 rounded-xl p-0.5 border border-slate-600 shrink-0 sprite-pixel-img" style="${getCardImgStyle(false, ch.species)}" ${getCardImgFallbackAttr()} />
                  <div class="min-w-0">
                    <div class="font-bold text-white text-[11px] truncate">#${ch.tier} ${ch.tamer} (${ch.rating} BP)</div>
                    <div class="text-[10px] text-slate-400 truncate">${ch.species.fullName} • +${ch.bitsReward}🪙 +${ch.bpReward}BP</div>
                  </div>
                </div>
                <button data-arena-tier="${ch.tier}" class="arena-fight-btn px-3 py-1.5 rounded-xl ${done ? 'bg-emerald-700/50 text-emerald-200' : 'bg-sky-600 hover:bg-sky-500 text-white'} font-bold text-[10px] shrink-0" ${done ? 'disabled' : ''}>
                  ${done ? '✅ WIN' : '⚔️ DUEL'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `;

      const raidBtn = document.getElementById('startDailyRaidBtn');
      if (raidBtn && !raidDone) {
        raidBtn.addEventListener('click', () => {
          if (state.pet.stage === 0) return showMessage(['TETASKAN TELUR', 'TERLEBIH DAHULU!']);
          document.getElementById('onlineModal').classList.add('hidden');
          startBattle(true, bSp, bSp.name, Math.round(bSp.hp * 1.25), Math.round(bSp.atk * 0.65), daily.raidBits, {
            type: 'DAILY_RAID', dateKey: daily.dateKey, bpReward: daily.raidBp
          });
        });
      }

      container.querySelectorAll('.arena-fight-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (state.pet.stage === 0) return showMessage(['TETASKAN TELUR', 'TERLEBIH DAHULU!']);
          const tier = Number(btn.dataset.arenaTier);
          const ch = daily.challengers.find(c => c.tier === tier);
          if (!ch) return;
          document.getElementById('onlineModal').classList.add('hidden');
          startBattle(false, ch.species, ch.tamer, Math.round(ch.species.hp * ch.hpMult), Math.round(ch.species.atk * ch.atkMult), ch.bitsReward, {
            type: 'DAILY_ARENA', dateKey: daily.dateKey, arenaTier: tier, bpReward: ch.bpReward
          });
        });
      });

    // --- TAB 4: INSTALL TO PHONE (PWA) & ZERO-DATABASE SAVE BACKUP ---
    } else if (activeOnlineTab === 'INSTALL') {
      const pwa = ONLINE.pwaState;
      const isHttps = location && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');

      container.innerHTML = `
        <div class="p-3 rounded-2xl bg-gradient-to-br from-sky-950 to-indigo-950 border border-sky-400/50 space-y-2">
          <div class="font-extrabold text-sky-300">📲 INSTALL KE LAYAR UTAMA HP (PWA)</div>
          <p class="text-[10.5px] text-slate-300">
            ${pwa.isStandalone
              ? '✅ Mantap! Digi-Pulse D3 sudah terinstall sebagai aplikasi di HP kamu dan bisa dimainkan offline!'
              : (pwa.isIOS
                ? 'Di iPhone/iPad (Safari): ketuk tombol <strong>Share (⬆️)</strong> di bawah lalu pilih <strong>"Tambah ke Layar Utama"</strong>.'
                : (pwa.deferredPrompt
                  ? 'Siap diinstall langsung ke HP seperti aplikasi asli (full-screen & offline)!'
                  : (isHttps
                    ? 'Buka menu browser (⋮) lalu pilih <strong>"Install App"</strong> / <strong>"Tambahkan ke Layar Utama"</strong>.'
                    : 'Upload folder ini ke <strong>GitHub Pages / Netlify / Vercel (HTTPS gratis)</strong> agar bisa langsung diinstall di HP & dimainkan online!')))}
          </p>
          <button id="modalInstallBtn" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 disabled:opacity-45 text-white font-extrabold text-xs shadow-lg" ${pwa.isStandalone ? 'disabled' : ''}>
            ${pwa.isStandalone ? '✅ SUDAH TERINSTALL DI HP' : '📲 INSTALL APLIKASI KE HP SEKARANG'}
          </button>
          <button id="forceUpdateAppBtn" class="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-400/40 text-sky-200 font-bold text-[11px]">
            🔄 Cek &amp; Muat Update Terbaru (v13 • ${CAT.TOTAL_COUNT} Sprite)
          </button>
        </div>

        <div class="p-3 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
          <div class="font-extrabold text-amber-300">🪪 PROFIL TAMER (LOKAL TANPA LOGIN)</div>
          <div class="flex gap-1.5">
            <input id="tamerNameInput" type="text" maxlength="14" value="${state.online.tamerName}" class="flex-1 bg-slate-900 border border-slate-600 rounded-xl px-3 py-1.5 text-xs text-white uppercase focus:outline-none focus:border-amber-400" />
            <button id="saveTamerNameBtn" class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs">Simpan</button>
          </div>
        </div>

        <div class="p-3 rounded-2xl bg-slate-800/90 border border-emerald-500/40 space-y-2">
          <div class="font-extrabold text-emerald-300">💾 BACKUP & PINDAH HP (TANPA DATABASE!)</div>
          <p class="text-[10px] text-slate-300">Semua koleksi ${CAT.TOTAL_COUNT} Digimon tersimpan aman di memori HP (LocalStorage + IndexedDB). Salin Kode Save atau unduh file JSON untuk backup/pindah HP:</p>
          <div class="grid grid-cols-2 gap-1.5">
            <button id="exportSaveCodeBtn" class="py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px]">📋 Salin Kode Save</button>
            <button id="downloadSaveBtn" class="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]">⬇️ Unduh .JSON</button>
          </div>
          <textarea id="importSaveBox" rows="2" placeholder="Tempel Kode Save backup di sini untuk memulihkan..." class="w-full bg-slate-900 border border-slate-600 rounded-xl p-2 text-[10px] text-white font-mono"></textarea>
          <div class="grid grid-cols-2 gap-1.5">
            <button id="importSaveCodeBtn" class="py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px]">📥 Pulihkan Kode</button>
            <label class="py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-[11px] text-center cursor-pointer">
              ⬆️ Muat .JSON
              <input id="uploadSaveInput" type="file" accept=".json,application/json" class="hidden" />
            </label>
          </div>
        </div>
        ${onlineFeedback ? `<div class="p-2 rounded-xl bg-sky-950/80 border border-sky-500/40 text-sky-200 text-[11px] font-bold text-center">${onlineFeedback}</div>` : ''}
      `;

      const instBtn = document.getElementById('modalInstallBtn');
      if (instBtn && !pwa.isStandalone) {
        instBtn.addEventListener('click', async () => {
          const res = await ONLINE.triggerPWAInstall();
          if (res === 'ACCEPTED') onlineFeedback = '🎉 Aplikasi berhasil diinstall ke Layar Utama HP!';
          else if (res === 'IOS_GUIDE') onlineFeedback = '📱 Safari iOS: ketuk Share (⬆️) di bawah → "Tambah ke Layar Utama".';
          else onlineFeedback = '📱 Di Chrome/Edge HP: ketuk menu (⋮) pojok kanan atas → "Install App / Tambahkan ke Layar Utama".';
          SFX.beepConfirm();
          renderOnlineContent();
        });
      }

      const refreshBtn = document.getElementById('forceUpdateAppBtn');
      if (refreshBtn && ONLINE.forceAppRefresh) {
        refreshBtn.addEventListener('click', () => {
          SFX.beepConfirm();
          refreshBtn.disabled = true;
          refreshBtn.textContent = '⏳ Memperbarui versi aplikasi...';
          ONLINE.forceAppRefresh();
        });
      }

      document.getElementById('saveTamerNameBtn').addEventListener('click', () => {
        const val = (document.getElementById('tamerNameInput')?.value || '').trim().toUpperCase().slice(0, 14);
        if (val) {
          state.online.tamerName = val;
          saveGame();
          onlineFeedback = '✅ Nama Tamer disimpan: ' + val;
          SFX.playHappy();
          renderOnlineContent();
        }
      });

      document.getElementById('exportSaveCodeBtn').addEventListener('click', async () => {
        try {
          const code = 'D3SAVE:' + btoa(unescape(encodeURIComponent(JSON.stringify(state))));
          const box = document.getElementById('importSaveBox');
          if (box) box.value = code;
          await ONLINE.shareOrCopy('Backup Save Digi-Pulse D3', 'Simpan kode backup Digivice kamu:', code);
          onlineFeedback = '📋 Kode Save tersalin! Simpan di catatan/WhatsApp pribadi untuk backup.';
          SFX.playHappy();
          renderOnlineContent();
        } catch (_) {
          onlineFeedback = '⚠️ Gagal membuat kode save.';
          renderOnlineContent();
        }
      });

      document.getElementById('downloadSaveBtn').addEventListener('click', () => {
        try {
          const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `digipulse-d3-backup-${ONLINE.getTodayUTCKey()}.json`;
          a.click();
          onlineFeedback = '⬇️ File backup .JSON berhasil diunduh!';
          SFX.playHappy();
          renderOnlineContent();
        } catch (_) {}
      });

      const applyImportedState = (jsonText) => {
        try {
          const parsed = JSON.parse(jsonText);
          if (!parsed || !parsed.pet) throw new Error('Invalid');
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          state = loadGame();
          saveGame();
          SFX.playEvolution();
          onlineFeedback = `✅ Save dipulihkan! (${state.digidex.length} Digimon di Digi-Dex)`;
          renderOnlineContent();
        } catch (_) {
          SFX.beepCancel();
          onlineFeedback = '❌ Format Save tidak valid!';
          renderOnlineContent();
        }
      };

      document.getElementById('importSaveCodeBtn').addEventListener('click', () => {
        const raw = (document.getElementById('importSaveBox')?.value || '').trim();
        if (!raw) return;
        try {
          const jsonText = raw.startsWith('D3SAVE:')
            ? decodeURIComponent(escape(atob(raw.slice(7))))
            : raw;
          applyImportedState(jsonText);
        } catch (_) {
          SFX.beepCancel();
          onlineFeedback = '❌ Kode Save rusak atau tidak lengkap!';
          renderOnlineContent();
        }
      });

      const uploadInp = document.getElementById('uploadSaveInput');
      if (uploadInp) {
        uploadInp.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => applyImportedState(String(reader.result || ''));
          reader.readAsText(file);
        });
      }
    }
  }

  // Bind Live P2P Room incoming real-time events!
  if (ONLINE) {
    ONLINE.room.onChange((ev, data) => {
      if (ev === 'DUEL_START' && data && data.sp && CAT.DB[data.sp]) {
        const oppSp = CAT.DB[data.sp];
        const modal = document.getElementById('onlineModal');
        if (modal) modal.classList.add('hidden');
        startBattle(false, oppSp, (data.tamer || 'RIVAL').slice(0, 10), data.hp || oppSp.hp, Math.round((data.atk || oppSp.atk) * 0.55), 300, {
          type: 'LIVE_P2P', tamerName: data.tamer, bpReward: 40
        });
      } else if (ev === 'JOGRESS_SYNC' && data && data.resultId && CAT.DB[data.resultId]) {
        const sp = CAT.DB[data.resultId];
        collectDigimonToBank(sp.id, false);
        const modal = document.getElementById('onlineModal');
        if (modal) modal.classList.add('hidden');
        SFX.playJogress();
        showMessage(['LIVE JOGRESS!', sp.name, 'MASUK DIGI-BANK!']);
      } else if (ev === 'TRADE_EXEC' && data && data.speciesId && CAT.DB[data.speciesId]) {
        const sp = CAT.DB[data.speciesId];
        if (state.pet.stage >= 1) state.bank.unshift({ ...state.pet });
        state.pet = createPetRecordFromSpecies(sp.id);
        unlockDigidex(sp.id);
        saveGame();
        ONLINE.room.send('PROFILE_UPDATE', buildMyOnlineProfile());
        const modal = document.getElementById('onlineModal');
        if (modal) modal.classList.add('hidden');
        SFX.playCapture();
        showMessage(['LIVE TRADE!', 'DAPAT:', sp.name]);
      } else {
        const modal = document.getElementById('onlineModal');
        if (modal && !modal.classList.contains('hidden')) renderOnlineContent();
      }
    });
  }

  // Online Modal & Install Button Bindings
  const openOnlineBtn = document.getElementById('openOnlineBtn');
  if (openOnlineBtn) {
    openOnlineBtn.addEventListener('click', () => {
      SFX.beepConfirm();
      onlineFeedback = '';
      renderOnlineContent();
      document.getElementById('onlineModal').classList.remove('hidden');
    });
  }
  const closeOnlineBtn = document.getElementById('closeOnlineModal');
  if (closeOnlineBtn) {
    closeOnlineBtn.addEventListener('click', () => document.getElementById('onlineModal').classList.add('hidden'));
  }
  document.querySelectorAll('.online-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      SFX.beepSelect();
      activeOnlineTab = tab.dataset.otab;
      onlineFeedback = '';
      renderOnlineContent();
    });
  });

  const installAppBtn = document.getElementById('installAppBtn');
  if (installAppBtn && ONLINE) {
    installAppBtn.addEventListener('click', async () => {
      SFX.beepConfirm();
      const res = await ONLINE.triggerPWAInstall();
      if (res !== 'ACCEPTED') {
        activeOnlineTab = 'INSTALL';
        onlineFeedback = res === 'IOS_GUIDE'
          ? '📱 Safari iOS: ketuk Share (⬆️) → "Tambah ke Layar Utama".'
          : '📱 Klik tombol Install di bawah atau lewat menu browser (⋮) → "Install App".';
        renderOnlineContent();
        document.getElementById('onlineModal').classList.remove('hidden');
      }
    });
  }

  function handleIncomingUrlParams() {
    if (!ONLINE || typeof location === 'undefined' || !location.search) return;
    try {
      const params = new URLSearchParams(location.search);
      const duel = params.get('duel');
      const jog = params.get('jogress');
      const gift = params.get('gift');
      const roomCode = params.get('room');
      const openPanel = params.get('open');

      if (duel || jog || gift) {
        const pkt = ONLINE.decodeLinkPacket(duel || jog || gift);
        if (pkt) {
          if (!state.initialized) { selectNewEgg('PYRO'); triggerEvolution(true); }
          executeReceivedPacket(pkt);
        }
      } else if (roomCode) {
        activeOnlineTab = 'ROOM';
        renderOnlineContent();
        document.getElementById('onlineModal').classList.remove('hidden');
        ONLINE.room.joinRoom(roomCode, buildMyOnlineProfile());
      } else if (openPanel === 'online') {
        renderOnlineContent();
        document.getElementById('onlineModal').classList.remove('hidden');
      } else if (openPanel === 'lab') {
        renderLabContent();
        document.getElementById('labModal').classList.remove('hidden');
      }

      if (history && history.replaceState && (duel || jog || gift || roomCode || openPanel)) {
        history.replaceState({}, document.title, location.pathname);
      }
    } catch (_) {}
  }

  // Boot Sequence
  if (ONLINE) {
    ONLINE.initPWA(updatePWAStatusBadges);
    // Recover save from IndexedDB if localStorage was cleared by mobile OS
    if (!localStorage.getItem(STORAGE_KEY)) {
      ONLINE.restoreSaveFromIDB(STORAGE_KEY, (idbRaw) => {
        if (idbRaw && !state.initialized) {
          try {
            localStorage.setItem(STORAGE_KEY, idbRaw);
            state = loadGame();
            document.getElementById('starterModal').classList.add('hidden');
            updateTopBottomHUD();
          } catch (_) {}
        }
      });
    }
  }
  setInterval(processTimeTick, 15000);
  processTimeTick();
  updatePWAStatusBadges();
  setPartnerSpeech(pickContextualSpeech());
  if (state.backlightOn) document.getElementById('lcdWrapper').classList.add('backlight-on');
  if (!state.pet.lightsOn) document.getElementById('lcdWrapper').classList.add('lights-off');
  if (!state.initialized) openStarterModal(false);
  // Bridge aman untuk Dev Sprite Studio (Admin) agar dapat 1-klik menguji sprite di layar utama
  window.DIGI_ENGINE_API = {
    equipSpeciesForTest(speciesId) {
      const sp = CAT.DB[speciesId];
      if (!sp) return false;
      const rec = createPetRecordFromSpecies(sp.id);
      if (!rec) return false;
      if (state.pet && state.pet.stage >= 1 && state.pet.speciesId !== sp.id) {
        // Simpan partner lama ke bank bila belum ada agar save user tidak hilang!
        const alreadyInBank = state.bank.some(b => b.uid === state.pet.uid);
        if (!alreadyInBank) state.bank.unshift({ ...state.pet });
      }
      state.pet = rec;
      state.initialized = true;
      state.displayMode = 'SPRITE';
      unlockDigidex(sp.id);
      ui.mode = 'HOME';
      petAI.behavior = 'IDLE';
      petAI.behaviorTimer = 240;
      document.getElementById('starterModal').classList.add('hidden');
      document.getElementById('lcdWrapper').classList.remove('lights-off');
      saveGame();
      SFX.playDigimonCry(sp);
      setPartnerSpeech(`🎨 Uji Sprite: ${sp.fullName} aktif di layar utama!`);
      return true;
    },
    getActiveSpeciesId() {
      return state.pet && state.pet.speciesId ? state.pet.speciesId : 'AGUMON';
    },
    setSpeech(msg) {
      setPartnerSpeech(msg);
    },
    refreshUI() {
      updateTopBottomHUD();
      const labModal = document.getElementById('labModal');
      if (labModal && !labModal.classList.contains('hidden')) renderLabContent();
    }
  };

  handleIncomingUrlParams();
  requestAnimationFrame(updateAndRender);
})();
