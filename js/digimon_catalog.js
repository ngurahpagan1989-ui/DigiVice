/**
 * ============================================================================
 * DIGI-PULSE D3 ULTIMATE — SPRITE-VERIFIED DIGIMON ENCYCLOPEDIA & WORLD CATALOG
 * ============================================================================
 * Menyediakan 251 Digimon Canon yang 100% memiliki aset sprite asli di folder `sprites/`
 * lengkap dengan pohon evolusi bercabang, Armor Evolution, resep Jogress DNA,
 * dan 12 Zona Dunia Digital tanpa Digimon kosong/fallback!
 */
(function (root) {
  'use strict';

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  const FAMILIES = {
    DRAGON:  { id: 'DRAGON',  name: 'Pyro Naga',      icon: '🔥', element: 'FIRE',    color: '#f97316', bg: '#7c2d12', palettes: [['#f97316','#fde047','#22c55e'], ['#ef4444','#fb923c','#38bdf8'], ['#ea580c','#fef08a','#f43f5e'], ['#dc2626','#fcd34d','#a855f7']] },
    BEAST:   { id: 'BEAST',   name: 'Frost Buas',     icon: '🐺', element: 'ICE',     color: '#38bdf8', bg: '#0c4a6e', palettes: [['#38bdf8','#f8fafc','#facc15'], ['#60a5fa','#e2e8f0','#fb923c'], ['#818cf8','#f1f5f9','#22d3ee'], ['#f59e0b','#fef3c7','#ef4444']] },
    BIRD:    { id: 'BIRD',    name: 'Gale Langit',    icon: '🦅', element: 'WIND',    color: '#fb7185', bg: '#881337', palettes: [['#fb7185','#fef08a','#38bdf8'], ['#f43f5e','#fed7aa','#fde047'], ['#38bdf8','#f8fafc','#f97316'], ['#fbbf24','#fff7ed','#ef4444']] },
    INSECT:  { id: 'INSECT',  name: 'Volt Serangga',  icon: '⚡', element: 'THUNDER', color: '#eab308', bg: '#713f12', palettes: [['#ef4444','#38bdf8','#fde047'], ['#eab308','#22c55e','#f8fafc'], ['#84cc16','#facc15','#ef4444'], ['#6366f1','#fde047','#38bdf8']] },
    PLANT:   { id: 'PLANT',   name: 'Flora Rimba',    icon: '🌿', element: 'NATURE',  color: '#22c55e', bg: '#14532d', palettes: [['#22c55e','#f472b6','#fde047'], ['#10b981','#bef264','#fb7185'], ['#4ade80','#facc15','#f43f5e'], ['#16a34a','#fef08a','#38bdf8']] },
    AQUA:    { id: 'AQUA',    name: 'Abyss Samudra',  icon: '💧', element: 'WATER',   color: '#06b6d4', bg: '#164e63', palettes: [['#06b6d4','#bae6fd','#facc15'], ['#0ea5e9','#e0f2fe','#fb7185'], ['#2563eb','#67e8f9','#fde047'], ['#14b8a6','#ccfbf1','#f97316']] },
    HOLY:    { id: 'HOLY',    name: 'Solar Suci',     icon: '✨', element: 'LIGHT',   color: '#facc15', bg: '#713f12', palettes: [['#f8fafc','#facc15','#38bdf8'], ['#fde047','#e0f2fe','#f472b6'], ['#fef08a','#93c5fd','#ffffff'], ['#f59e0b','#fef9c3','#22d3ee']] },
    DARK:    { id: 'DARK',    name: 'Eclipse Gelap',  icon: '🌙', element: 'DARK',    color: '#a855f7', bg: '#3b0764', palettes: [['#7e22ce','#f43f5e','#fde047'], ['#4c1d95','#c084fc','#ef4444'], ['#312e81','#e879f9','#facc15'], ['#1e1b4b','#f43f5e','#38bdf8']] },
    MECHA:   { id: 'MECHA',   name: 'Chrome Mecha',   icon: '⚙️', element: 'STEEL',   color: '#94a3b8', bg: '#1e293b', palettes: [['#94a3b8','#38bdf8','#facc15'], ['#cbd5e1','#f97316','#22d3ee'], ['#64748b','#ef4444','#fde047'], ['#e2e8f0','#818cf8','#4ade80']] },
    MUTANT:  { id: 'MUTANT',  name: 'Glitch Mutan',   icon: '🧪', element: 'POISON',  color: '#84cc16', bg: '#365314', palettes: [['#84cc16','#e879f9','#fde047'], ['#a3e635','#f43f5e','#38bdf8'], ['#c084fc','#4ade80','#facc15'], ['#f472b6','#a3e635','#22d3ee']] },
    ANCIENT: { id: 'ANCIENT', name: 'Relik Purba',    icon: '🗿', element: 'EARTH',   color: '#d97706', bg: '#451a03', palettes: [['#d97706','#fde68a','#38bdf8'], ['#b45309','#fca5a5','#facc15'], ['#a16207','#bef264','#f97316'], ['#ca8a04','#fef3c7','#22d3ee']] },
    COSMIC:  { id: 'COSMIC',  name: 'Astral Kosmik',  icon: '🌌', element: 'COSMIC',  color: '#38bdf8', bg: '#172554', palettes: [['#6366f1','#22d3ee','#fde047'], ['#8b5cf6','#f472b6','#38bdf8'], ['#2563eb','#c084fc','#fef08a'], ['#0ea5e9','#fde047','#f43f5e']] }
  };

  const FAMILY_KEYS = Object.keys(FAMILIES);

  const RARITIES = {
    COMMON:    { id: 'COMMON',    label: 'Common',    color: '#94a3b8', border: '#475569', mult: 1.00, weight: 46, stars: 1 },
    UNCOMMON:  { id: 'UNCOMMON',  label: 'Uncommon',  color: '#34d399', border: '#059669', mult: 1.08, weight: 28, stars: 2 },
    RARE:      { id: 'RARE',      label: 'Rare',      color: '#38bdf8', border: '#0284c7', mult: 1.16, weight: 15, stars: 3 },
    EPIC:      { id: 'EPIC',      label: 'Epic',      color: '#c084fc', border: '#9333ea', mult: 1.25, weight: 7.5, stars: 4 },
    LEGENDARY: { id: 'LEGENDARY', label: 'Legendary', color: '#fbbf24', border: '#d97706', mult: 1.38, weight: 2.8, stars: 5 },
    MYTHIC:    { id: 'MYTHIC',    label: 'Mythic',    color: '#fb7185', border: '#e11d48', mult: 1.52, weight: 0.7, stars: 6 }
  };

  const STAGE_INFO = {
    1: { name: 'BABY',     label: 'Baby',     baseHp: 30,  baseAtk: 8,   baseSpd: 8,  baseDef: 6,  reqAge: 0.5 },
    2: { name: 'ROOKIE',   label: 'Rookie',   baseHp: 58,  baseAtk: 16,  baseSpd: 14, baseDef: 12, reqAge: 1.5 },
    3: { name: 'CHAMPION', label: 'Champion', baseHp: 108, baseAtk: 30,  baseSpd: 24, baseDef: 22, reqAge: 3.0 },
    4: { name: 'ULTIMATE', label: 'Ultimate', baseHp: 178, baseAtk: 52,  baseSpd: 39, baseDef: 36, reqAge: 6.0 },
    5: { name: 'MEGA',     label: 'Mega',     baseHp: 268, baseAtk: 80,  baseSpd: 58, baseDef: 54, reqAge: 10.0 },
    6: { name: 'ULTRA',    label: 'Ultra',    baseHp: 355, baseAtk: 106, baseSpd: 74, baseDef: 72, reqAge: 999 }
  };

  const DIGI_MENTALS = {
    COURAGE:    { id: 'COURAGE',    name: 'Digi-Mental Courage',    icon: '☀️', color: 'orange', armorTargets: ['FLAMEDRAMON'], desc: 'Armor Evolve Rookie menjadi ksatria api Flamedramon!' },
    FRIENDSHIP: { id: 'FRIENDSHIP', name: 'Digi-Mental Friendship', icon: '⚡', color: 'sky',    armorTargets: ['GARURUMON','EXVEEMON','FLAMEDRAMON'], desc: 'Armor/Overclock Rookie menjadi petarung cepat berenergi petir!' },
    LOVE:       { id: 'LOVE',       name: 'Digi-Mental Love',       icon: '❤️', color: 'rose',   armorTargets: ['HALSEMON'], desc: 'Armor Evolve Rookie menjadi penguasa langit Halsemon!' },
    KNOWLEDGE:  { id: 'KNOWLEDGE',  name: 'Digi-Mental Knowledge',  icon: '📚', color: 'purple', armorTargets: ['DIGMON'], desc: 'Armor Evolve Rookie menjadi penggali emas Digmon!' },
    HOPE:       { id: 'HOPE',       name: 'Digi-Mental Hope',       icon: '🌟', color: 'amber',  armorTargets: ['PEGASUSMON'], desc: 'Armor Evolve Rookie menjadi penjaga harapan Pegasusmon!' },
    LIGHT:      { id: 'LIGHT',      name: 'Digi-Mental Light',      icon: '✨', color: 'yellow', armorTargets: ['NEFERTIMON'], desc: 'Armor Evolve Rookie menjadi penjaga cahaya Nefertimon!' },
    MIRACLE:    { id: 'MIRACLE',    name: 'Digi-Mental Miracle',    icon: '👑', color: 'gold',   armorTargets: ['GUARDROMON_GOLD','RAPIDMON','MAGNAANGEMON'], desc: 'Evolusi Emas Keajaiban atau Evolusi Instan +1 Stage!' },
    X_PROGRAM:  { id: 'X_PROGRAM',  name: 'Overclock Serum',        icon: '🧬', color: 'cyan',   armorTargets: [], desc: 'Memicu Evolusi Overclock langsung ke wujud langka tingkat tinggi!' }
  };

  const EGG_TYPES = {
    PYRO:    { id: 'PYRO',    name: 'Pyro-Dragon Egg',    icon: '🔥', family: 'DRAGON',  color: 'orange', starters: ['KOROMON','GIGIMON','BOTAMON','JYARIMON','DEMIMERAMON'], desc: 'Jalur Naga Api • ATK Tinggi' },
    AQUA:    { id: 'AQUA',    name: 'Aqua-Beast Egg',     icon: '💧', family: 'BEAST',   color: 'sky',    starters: ['TSUNOMON','BUKAMON','DEMIVEEMON','PUNIMON','PICHIMON','YUKIMIBOTAMON'], desc: 'Jalur Binatang & Samudra • SPD & HP' },
    MECHA:   { id: 'MECHA',   name: 'Mecha-Spirit Egg',   icon: '⚡', family: 'HOLY',    color: 'purple', starters: ['MOTIMON','TOKOMON','CHOROMON','MISSIMON','KAKKINMON','PABUMON'], desc: 'Jalur Malaikat, Serangga & Mecha' },
    FLORA:   { id: 'FLORA',   name: 'Verdant Flora Egg',  icon: '🌿', family: 'PLANT',   color: 'emerald',starters: ['TANEMON','YOKOMON','MINOMON','YURAMON','BUDMON','LEAFMON','NYOKIMON'], desc: 'Jalur Rimba & Langit • Pemulihan Tinggi' },
    SHADOW:  { id: 'SHADOW',  name: 'Eclipse Dark Egg',   icon: '🌙', family: 'DARK',    color: 'violet', starters: ['PAGUMON','TSUMEMON','KURAMON','KODOKUGUMON','PUPUMON'], desc: 'Jalur Kegelapan & Virus • Crit Mematikan' },
    ANCIENT: { id: 'ANCIENT', name: 'Relic Ancient Egg',  icon: '🗿', family: 'ANCIENT', color: 'amber',  starters: ['UPAMON','POROMON','CHIBOMON','TUMBLEMON','TSUBUMON','PURURUMON'], desc: 'Jalur Purba & Armor • DEF Tebal' },
    X_EGG:   { id: 'X_EGG',   name: 'Legend-Arms Egg',    icon: '🧬', family: 'MECHA',   color: 'cyan',   starters: ['GUMMYMON','VIXIMON','ZERIMON','RELEMON','SAKUMON','SAKUTTOMON'], desc: 'Digitama Langka Jalur Legend-Arms & Beast!' },
    COSMIC:  { id: 'COSMIC',  name: 'Astral Cosmic Egg',  icon: '🌌', family: 'COSMIC',  color: 'indigo', starters: ['POYOMON','NYAROMON','CUPIMON','PUTIMON','PUWAMON','COTSUCOMON','PINAMON'], desc: 'Digitama Kosmik & Cahaya • Jalur Legendaris!' },
    BOSS:    { id: 'BOSS',    name: 'Boss Core Digitama', icon: '👑', family: 'DRAGON',  color: 'rose',   starters: ['KOROMON','BOTAMON','CHIBOMON','KURAMON'], desc: 'Digitama Khusus Hasil Data Boss!' }
  };

  const BIOMES = [
    { area: 1,  id: 'FILE_ISLAND',   name: 'FILE ISLAND',   label: 'Pulau File',       icon: '🌴', sky: ['#38bdf8','#bae6fd'], ground: '#4ade80', groundDark: '#166534', stepsNeeded: 8,  families: ['DRAGON','BEAST','PLANT','BIRD'],   stageRange: [1,2], bossId: 'TYRANNOMON',     bossName: 'DARK TYRANNO',   bitsReward: 140 },
    { area: 2,  id: 'SERVER_DESERT', name: 'SERVER DESERT', label: 'Gurun Server',     icon: '🏜️', sky: ['#fb923c','#fef08a'], ground: '#eab308', groundDark: '#854d0e', stepsNeeded: 10, families: ['DRAGON','INSECT','ANCIENT'],       stageRange: [2,3], bossId: 'DEVIMON',        bossName: 'DEVIMON LORD',   bitsReward: 220 },
    { area: 3,  id: 'ABYSS_OCEAN',   name: 'ABYSS OCEAN',   label: 'Samudra Abyss',    icon: '🌊', sky: ['#0284c7','#67e8f9'], ground: '#06b6d4', groundDark: '#164e63', stepsNeeded: 12, families: ['AQUA','MUTANT','BEAST'],           stageRange: [2,3], bossId: 'MEGASEADRAMON',  bossName: 'ABYSS LEVIATH',  bitsReward: 300 },
    { area: 4,  id: 'WIND_CANYON',   name: 'WIND CANYON',   label: 'Ngarai Angin',     icon: '🌪️', sky: ['#60a5fa','#e0f2fe'], ground: '#a3e635', groundDark: '#3f6212', stepsNeeded: 12, families: ['BIRD','HOLY','DRAGON'],            stageRange: [2,3], bossId: 'GARUDAMON',      bossName: 'SKY GARUDA',     bitsReward: 360 },
    { area: 5,  id: 'CYBER_CITY',    name: 'CYBER CITY',    label: 'Metropolis Siber', icon: '🏙️', sky: ['#1e1b4b','#312e81'], ground: '#38bdf8', groundDark: '#0f172a', stepsNeeded: 14, families: ['MECHA','MUTANT','INSECT'],         stageRange: [3,4], bossId: 'ANDROMON',       bossName: 'CYBER GUARD',    bitsReward: 440 },
    { area: 6,  id: 'FROST_GLACIER', name: 'FROST GLACIER', label: 'Gletser Es',       icon: '❄️', sky: ['#7dd3fc','#f0f9ff'], ground: '#e0f2fe', groundDark: '#0369a1', stepsNeeded: 14, families: ['BEAST','AQUA','ANCIENT'],          stageRange: [3,4], bossId: 'WEREGARURUMON',  bossName: 'FROST ALPHA',    bitsReward: 500 },
    { area: 7,  id: 'MAGMA_CORE',    name: 'MAGMA CORE',    label: 'Inti Magma',       icon: '🌋', sky: ['#7f1d1d','#f97316'], ground: '#dc2626', groundDark: '#450a0a', stepsNeeded: 15, families: ['DRAGON','DARK','ANCIENT'],         stageRange: [3,4], bossId: 'MEGADRAMON',     bossName: 'MAGMA DRAGON',   bitsReward: 580 },
    { area: 8,  id: 'VENOM_JUNGLE',  name: 'VENOM JUNGLE',  label: 'Hutan Beracun',    icon: '🍄', sky: ['#14532d','#4d7c0f'], ground: '#84cc16', groundDark: '#1a2e05', stepsNeeded: 15, families: ['PLANT','INSECT','MUTANT'],         stageRange: [3,4], bossId: 'LILLYMON',       bossName: 'TOXIC QUEEN',    bitsReward: 640 },
    { area: 9,  id: 'DARK_AREA',     name: 'DARK AREA',     label: 'Zona Gelap',       icon: '🕳️', sky: ['#090d16','#3b0764'], ground: '#7e22ce', groundDark: '#1e1b4b', stepsNeeded: 16, families: ['DARK','MUTANT','DRAGON'],          stageRange: [4,5], bossId: 'PIEDMON',        bossName: 'DARK OVERLORD',  bitsReward: 780 },
    { area: 10, id: 'CELESTIAL_SKY', name: 'CELESTIAL SKY', label: 'Menara Langit',    icon: '⛅', sky: ['#fde047','#fef9c3'], ground: '#f8fafc', groundDark: '#ca8a04', stepsNeeded: 18, families: ['HOLY','BIRD','COSMIC'],            stageRange: [4,5], bossId: 'SERAPHIMON',     bossName: 'ARCH SERAPH',    bitsReward: 920 },
    { area: 11, id: 'ANCIENT_RUINS', name: 'ANCIENT RUINS', label: 'Reruntuhan Purba', icon: '🏛️', sky: ['#92400e','#fcd34d'], ground: '#d97706', groundDark: '#451a03', stepsNeeded: 18, families: ['ANCIENT','MECHA','DRAGON','HOLY'], stageRange: [4,5], bossId: 'GALLANTMON',     bossName: 'ROYAL KNIGHT',   bitsReward: 1100 },
    { area: 12, id: 'QUANTUM_NEXUS', name: 'QUANTUM NEXUS', label: 'Nexus Kuantum',    icon: '🌌', sky: ['#0f172a','#4338ca'], ground: '#6366f1', groundDark: '#1e1b4b', stepsNeeded: 20, families: FAMILY_KEYS,                         stageRange: [5,6], bossId: 'ARMAGEDDEMON',   bossName: 'OMEGA GUARDIAN', bitsReward: 1500 }
  ];

  // ==========================================================================
  // 1. SPRITE-VERIFIED CANON ROSTER (251 DIGIMON — 100% SPRITE ASLI)
  // Format: [id, displayName, fullName, stage, isArmor, attr, family, rarity, archetype, spriteKey, skill, hp, atk, spd, def, evolvesTo, lore]
  // ==========================================================================
  const CANON_SPECS = [
    // --- STAGE 1: BABY / IN-TRAINING ---
    ["KOROMON","KOROMON","Koromon",1,0,"DATA","DRAGON","COMMON","baby_round","koromon","BUBBLE BLOW",28,8,7,6,["AGUMON","GUILMON","BLACKAGUMON","TOYAGUMON"],"Digimon bayi merah muda bertelinga panjang yang ceria dan suka melompat."],
    ["TSUNOMON","TSUNOMON","Tsunomon",1,0,"DATA","BEAST","COMMON","baby_spiky","tsunomon","BUBBLE HORN",30,7,9,6,["GABUMON","VEEMON","GAOMON","ELECMON"],"Digimon kecil berbulu lembut dengan tanduk keras di atas kepalanya."],
    ["MOTIMON","MOTIMON","Motimon",1,0,"DATA","INSECT","COMMON","baby_blob","motimon","ELASTIC BUBBLE",32,7,8,7,["TENTOMON","PATAMON","HAGURUMON","FANBEEMON"],"Digimon kenyal seperti mochi yang cerdas dan suka menganalisis data."],
    ["TOKOMON","TOKOMON","Tokomon",1,0,"DATA","HOLY","COMMON","baby_round","tokomon","BUBBLE BITE",29,8,9,6,["PATAMON","SALAMON","LUCEMON","FALCOMON"],"Digimon imut berkaki kecil yang menyembunyikan taring tajam saat marah."],
    ["YOKOMON","YOKOMON","Yokomon",1,0,"DATA","BIRD","COMMON","baby_round","yokomon","PETAL BUBBLE",28,7,10,6,["BIYOMON","HAWKMON","PENGUINMON","PTEROMON"],"Digimon kuncup bunga yang melayang ringan mengikuti hembusan angin."],
    ["TANEMON","TANEMON","Tanemon",1,0,"DATA","PLANT","COMMON","baby_blob","tanemon","SPROUT POP",31,7,8,7,["PALMON","LALAMON","FLORAMON","MUSHROOMON"],"Digimon tunas hijau yang senang berjemur di bawah sinar matahari digital."],
    ["BUKAMON","BUKAMON","Bukamon",1,0,"DATA","AQUA","COMMON","baby_blob","bukamon","FOAM JET",30,8,9,6,["GOMAMON","BETAMON","CRABMON","SYAKOMON"],"Digimon laut kecil yang meluncur lincah seperti anjing laut mini."],
    ["DEMIVEEMON","DEMIVEEMON","DemiVeemon",1,0,"FREE","DRAGON","UNCOMMON","baby_round","demiveemon","HOP ATTACK",32,9,10,7,["VEEMON","DRACOMON","MONODRAMON","SHOUTMON"],"Digimon naga biru mungil penuh semangat yang gemar makan buah digital."],
    ["MINOMON","MINOMON","Minomon",1,0,"FREE","INSECT","COMMON","baby_blob","minomon","PINECONE",33,7,7,9,["WORMMON","KUNEMON","TENTOMON","FANBEEMON"],"Digimon kepompong kecil yang pendiam namun menyimpan potensi kuat."],
    ["POROMON","POROMON","Poromon",1,0,"FREE","BIRD","COMMON","baby_round","poromon","BABY BREEZE",28,8,11,6,["HAWKMON","BIYOMON","FALCOMON","PTEROMON"],"Digimon burung bulat berjambul bulu yang sangat cepat terbang."],
    ["UPAMON","UPAMON","Upamon",1,0,"FREE","ANCIENT","COMMON","baby_spiky","upamon","SHOCK SHOUT",34,8,7,9,["ARMADILLOMON","KAMEMON","KOTEMON","LUDOMON"],"Digimon amfibi kecil berperisai tipis yang tangguh menghadapi guncangan."],
    ["GIGIMON","GIGIMON","Gigimon",1,0,"VIRUS","DRAGON","UNCOMMON","baby_spiky","gigimon","HOT BITE",31,10,9,6,["GUILMON","AGUMON","GAMMAMON","GUMDRAMON"],"Digimon naga merah garang yang selalu bersemangat untuk bertarung."],
    ["GUMMYMON","GUMMYMON","Gummymon",1,0,"DATA","BEAST","COMMON","baby_round","gummymon","DOUBLE BUBBLE",30,8,10,7,["TERRIERMON","LOPMON","PULSEMOM","BEARMON"],"Digimon hijau ceria bertelinga panjang yang ramah terhadap Tamer."],
    ["VIXIMON","VIXIMON","Viximon",1,0,"DATA","BEAST","UNCOMMON","baby_spiky","viximon","KILLING STONE",29,9,11,6,["RENAMON","LOOGAMON","LABRAMON","KUDAMON"],"Digimon rubah mini misterius yang lebih aktif saat bulan purnama."],
    ["PAGUMON","PAGUMON","Pagumon",1,0,"VIRUS","DARK","COMMON","baby_blob","pagumon","POISON BUBBLE",29,9,8,6,["DEMIDEVIMON","GAZIMON","GOBLIMON","GIZAMON"],"Digimon jahil yang sering bersembunyi di bayangan dan gua gelap."],
    ["TSUMEMON","TSUMEMON","Tsumemon",1,0,"UNKNOWN","MUTANT","RARE","baby_spiky","tsumemon","NAIL SCRATCH",30,11,10,6,["KERAMON","HAGURUMON","IMPMON","GHOSTMON"],"Digimon mutan bermata satu yang memakan paket data jaringan."],
    ["BOTAMON","BOTAMON","Botamon",1,0,"DATA","DRAGON","COMMON","baby_round","botamon","BUBBLE BLOW",28,8,7,6,["AGUMON","AGUMON_HAKASE","CANDLEMON","LAVORVOMON"],"Digimon bayi berbulu hitam lembut bermata kuning cerah yang kelak berevolusi menjadi naga api."],
    ["PUNIMON","PUNIMON","Punimon",1,0,"DATA","BEAST","COMMON","baby_blob","punimon","ACID BUBBLE",29,7,9,6,["GABUMON","TERRIERMON","GAZIMON","RENAMON"],"Digimon kenyal merah muda bertanduk tiga yang lincah dan penuh rasa ingin tahu."],
    ["POYOMON","POYOMON","Poyomon",1,0,"DATA","HOLY","COMMON","baby_blob","poyomon","BUBBLE BLOW",28,7,9,7,["PATAMON","SALAMON","GOTSUMON","SOLARMON"],"Digimon putih transparan seperti ubur-ubur kecil yang melayang lembut di udara."],
    ["KURAMON","KURAMON","Kuramon",1,0,"UNKNOWN","MUTANT","UNCOMMON","baby_round","kuramon","GLARE EYE",29,10,9,6,["KERAMON","GHOSTMON","DRACMON","DEMIDEVIMON"],"Digimon bayi bermata satu misterius yang lahir dari anomali data jaringan."],
    ["JYARIMON","JYARIMON","Jyarimon",1,0,"DATA","DRAGON","UNCOMMON","baby_round","jyarimon","HOT BUBBLE",30,9,8,6,["GUILMON","AGUMON","LAVORVOMON","VEEMON"],"Digimon bayi merah kecil yang menyemburkan gelembung panas berenergi tinggi."],
    ["CHIBOMON","CHIBOMON","Chibomon",1,0,"FREE","DRAGON","UNCOMMON","baby_blob","chibomon","ACID BUBBLE",31,9,9,7,["VEEMON","AGUMON","GUILMON","ESPIMON"],"Digimon bayi biru mungil penuh energi yang gemar melompat ke sana kemari."],
    ["ZERIMON","ZERIMON","Zerimon",1,0,"DATA","BEAST","COMMON","baby_round","zerimon","ACID BUBBLE",29,8,10,6,["TERRIERMON","GABUMON","RENAMON","SANGOMON"],"Digimon bayi hijau lembut bertelinga kecil yang sangat ceria dan ramah."],
    ["NYAROMON","NYAROMON","Nyaromon",1,0,"DATA","HOLY","COMMON","baby_round","nyaromon","FOX TAIL",30,8,10,7,["SALAMON","PATAMON","RENAMON","SISTERMON_CIEL"],"Digimon kuning mirip anak kucing berekor panjang yang aktif dan manja."],
    ["YURAMON","YURAMON","Yuramon",1,0,"DATA","PLANT","COMMON","baby_blob","yuramon","ADHESIVE BUBBLE",28,7,9,7,["PALMON","LALAMON","MUSHROOMON","WORMMON"],"Digimon benih berbulu perak ringan yang melayang mengikuti hembusan angin."],
    ["PABUMON","PABUMON","Pabumon",1,0,"DATA","INSECT","COMMON","baby_blob","pabumon","ADHESIVE BUBBLE",30,7,8,7,["TENTOMON","WORMMON","KOKUWAMON","KOKABUTERIMON"],"Digimon bayi hijau kenyal seperti jeli yang mampu meniup gelembung lengket."],
    ["PICHIMON","PICHIMON","Pichimon",1,0,"DATA","AQUA","COMMON","baby_blob","pichimon","SOAP BUBBLE",29,7,9,7,["GOMAMON","CRABMON","SYAKOMON","SANGOMON"],"Digimon laut terkecil yang hidup di permukaan Samudra Net sambil bermain buih."],
    ["NYOKIMON","NYOKIMON","Nyokimon",1,0,"DATA","BIRD","COMMON","baby_blob","nyokimon","SEED CRACKER",28,8,10,6,["BIYOMON","HAWKMON","PALMON","LALAMON"],"Digimon biji hitam bertunas dua daun hijau yang tumbuh cepat saat gembira."],
    ["YUKIMIBOTAMON","YUKIMIBOTAMON","YukimiBotamon",1,0,"DATA","BEAST","COMMON","baby_round","yukimibotamon","DIAMOND DUST",30,7,9,8,["SALAMON","GOMAMON","GABUMON","OTAMAMON"],"Digimon bola salju putih lembut yang senang bermain di hawa dingin."],
    ["LEAFMON","LEAFMON","Leafmon",1,0,"FREE","PLANT","COMMON","baby_blob","leafmon","ACID BUBBLE",29,7,8,8,["WORMMON","PALMON","MUSHROOMON","LALAMON"],"Digimon daun hijau mungil berhati lembut yang menyukai ketenangan alam."],
    ["PURURUMON","PURURUMON","Pururumon",1,0,"FREE","BIRD","COMMON","baby_round","pururumon","BUBBLE BLOW",28,8,10,6,["HAWKMON","BIYOMON","PATAMON","ESPIMON"],"Digimon burung bulat merah muda kecil yang selalu bersemangat belajar terbang."],
    ["TSUBUMON","TSUBUMON","Tsubumon",1,0,"FREE","ANCIENT","COMMON","baby_blob","tsubumon","BUBBLE BLOW",32,8,7,9,["ARMADILLOMON","GOTSUMON","LUDOMON","ZUBAMON"],"Digimon bayi berbentuk tetesan tangguh yang gemar menggali pasir."],
    ["PUTIMON","PUTIMON","Putimon",1,0,"DATA","HOLY","COMMON","baby_round","putimon","ANGEL DUST",30,8,9,7,["SALAMON","PATAMON","SISTERMON_CIEL","SOLARMON"],"Digimon malaikat bayi bersayap mungil yang membawa ketenangan di sekitarnya."],
    ["PUWAMON","PUWAMON","Puwamon",1,0,"DATA","BIRD","COMMON","baby_round","puwamon","FLUFFY FEATHER",28,8,11,6,["BIYOMON","HAWKMON","PATAMON","ESPIMON"],"Digimon anak burung berbulu halus yang melayang bebas di hembusan angin."],
    ["PUPUMON","PUPUMON","Pupumon",1,0,"DATA","INSECT","COMMON","baby_blob","pupumon","POISON BUBBLE",30,8,9,7,["WORMMON","TENTOMON","KOKABUTERIMON","GIZAMON"],"Digimon ulat bayi mungil yang melindungi diri dengan gelembung menyengat."],
    ["RELEMON","RELEMON","Relemon",1,0,"DATA","BEAST","COMMON","baby_round","relemon","TRANSFORM",29,8,11,6,["RENAMON","GABUMON","TERRIERMON","GAZIMON"],"Digimon bayi kuning cerdik yang mampu meniru bentuk benda kecil di sekitarnya."],
    ["SAKUMON","SAKUMON","Sakumon",1,0,"DATA","MECHA","UNCOMMON","baby_spiky","sakumon","TINY BLADE",32,10,9,8,["ZUBAMON","HAGURUMON","KOKUWAMON","LUDOMON"],"Digimon bayi berujung logam tajam yang kelak menjadi pedang Legend-Arms!"],
    ["SAKUTTOMON","SAKUTTOMON","Sakuttomon",1,0,"DATA","MECHA","UNCOMMON","baby_spiky","sakuttomon","SHARP CUT",33,11,10,8,["ZUBAMON","LUDOMON","ESPIMON","HAGURUMON"],"Digimon bayi berbilah emas yang penuh semangat berlatih memotong angin."],
    ["KAKKINMON","KAKKINMON","Kakkinmon",1,0,"DATA","MECHA","UNCOMMON","baby_spiky","kakkinmon","SHIELD BUMP",35,8,7,11,["LUDOMON","HAGURUMON","KOKUWAMON","ARMADILLOMON"],"Digimon bayi perisai baja dari ras Legend-Arms yang keras dan pantang mundur."],
    ["COTSUCOMON","COTSUCOMON","Cotsucomon",1,0,"DATA","COSMIC","UNCOMMON","baby_round","cotsucomon","SPARK BUBBLE",31,9,10,8,["GOTSUMON","SOLARMON","ZUBAMON","LUDOMON"],"Digimon bayi kristal bercahaya bintang yang penuh tekad dan keingintahuan."],
    ["MISSIMON","MISSIMON","Missimon",1,0,"DATA","MECHA","UNCOMMON","baby_spiky","missimon","MISSILE CRASH",32,10,10,8,["HAGURUMON","ESPIMON","KOKUWAMON","SOLARMON"],"Digimon mesin mini berbentuk roket yang melesat kencang di udara."],
    ["BUDMON","BUDMON","Budmon",1,0,"DATA","PLANT","COMMON","baby_blob","budmon","POISON THORN",30,8,9,7,["LALAMON","PALMON","MUSHROOMON","WORMMON"],"Digimon kuncup berduri kecil yang menembakkan jarum tanaman saat terancam."],
    ["CHOROMON","CHOROMON","Choromon",1,0,"DATA","MECHA","COMMON","baby_spiky","choromon","STATIC SPARK",31,9,9,8,["HAGURUMON","KOKUWAMON","SOLARMON","ESPIMON"],"Digimon mikro-mekanis gesit yang senang berlari di dalam jalur sirkuit."],
    ["CUPIMON","CUPIMON","Cupimon",1,0,"DATA","HOLY","UNCOMMON","baby_round","cupimon","ANGEL RING",31,9,10,8,["PATAMON","SALAMON","SISTERMON_CIEL","CANDLEMON"],"Digimon malaikat kecil pembawa kasih yang senang mendamaikan pertengkaran."],
    ["DEMIMERAMON","DEMIMERAMON","DemiMeramon",1,0,"DATA","DRAGON","COMMON","baby_spiky","demimeramon","FIRE BALL",29,10,9,6,["CANDLEMON","SOLARMON","AGUMON","LAVORVOMON"],"Digimon bola api kecil lincah yang lahir dari firewall sistem komputer."],
    ["PINAMON","PINAMON","Pinamon",1,0,"DATA","BIRD","COMMON","baby_spiky","pinamon","SPARK PECK",29,9,11,6,["BIYOMON","HAWKMON","TENTOMON","ESPIMON"],"Digimon anak burung berbulu kuning keemasan yang lincah melompat di dahan."],
    ["TUMBLEMON","TUMBLEMON","Tumblemon",1,0,"DATA","ANCIENT","COMMON","baby_round","tumblemon","ROCK ROLL",34,8,8,10,["GOTSUMON","ARMADILLOMON","LUDOMON","SOLARMON"],"Digimon batu bundar kecil yang berguling kencang menuruni bukit berbatu."],
    ["KODOKUGUMON","KODOKUGUMON","KoDokugumon",1,0,"VIRUS","INSECT","COMMON","baby_spiky","kodokugumon","MINI WEB",29,9,10,6,["WORMMON","KOKABUTERIMON","DEMIDEVIMON","DRACMON"],"Digimon laba-laba kecil yang memintal jaring perangkap di sudut gelap."],

    // --- STAGE 2: ROOKIE ---
    ["AGUMON","AGUMON","Agumon",2,0,"VACCINE","DRAGON","COMMON","dino","agumon","PEPPER BREATH",55,16,12,12,["GREYMON","TYRANNOMON","GEOGREYMON","NUMEMON"],"Digimon reptil pemberani yang menembakkan bola api panas dari mulutnya."],
    ["GUILMON","GUILMON","Guilmon",2,0,"VIRUS","DRAGON","UNCOMMON","dino","guilmon","PYRO SPHERE",54,19,13,11,["GROWLMON","DEVIMON","TYRANNOMON","DARKTYRANNOMON"],"Digimon naga merah bertanda Digital Hazard yang sangat kuat dan polos."],
    ["GABUMON","GABUMON","Gabumon",2,0,"DATA","BEAST","COMMON","beast_biped","gabumon","BLUE BLASTER",58,14,16,13,["GARURUMON","GAOGAMON","FRIGIMON","NUMEMON"],"Digimon pemalu yang selalu mengenakan mantel bulu Garurumon."],
    ["VEEMON","VEEMON","Veemon",2,0,"FREE","DRAGON","UNCOMMON","dino","veemon","VEE HEADBUTT",56,17,17,12,["EXVEEMON","VEEDRAMON","FLAMEDRAMON","RAIDRAMON"],"Digimon naga biru dari ras purba yang bisa melakukan Armor Evolution."],
    ["PATAMON","PATAMON","Patamon",2,0,"DATA","HOLY","COMMON","fairy","patamon","BOOM BUBBLE",60,14,15,13,["ANGEMON","DEVIMON","UNIMON","PEGASUSMON"],"Digimon bertelinga sayap besar yang menyembunyikan kekuatan malaikat suci."],
    ["TENTOMON","TENTOMON","Tentomon",2,0,"VACCINE","INSECT","COMMON","insect","tentomon","SUPER SHOCKER",62,15,14,15,["KABUTERIMON","KUWAGAMON","TYRANNOMON","STINGMON"],"Digimon kumbang elektrik cerdas yang gemar mempelajari dunia digital."],
    ["BIYOMON","BIYOMON","Biyomon",2,0,"VACCINE","BIRD","COMMON","bird","biyomon","SPIRAL TWISTER",54,15,18,11,["BIRDRAMON","AQUILAMON","AIRDRAMON","SABERDRAMON"],"Digimon burung merah muda yang menembakkan api hijau berputar."],
    ["PALMON","PALMON","Palmon",2,0,"DATA","PLANT","COMMON","plant","palmon","POISON IVY",58,14,13,14,["TOGEMON","WOODMON","VEGGIEMON","SUNFLOWMON"],"Digimon tanaman berbunga tropis dengan sulur menjalar panjang."],
    ["GOMAMON","GOMAMON","Gomamon",2,0,"VACCINE","AQUA","COMMON","fish_sea","gomamon","MARCHING FISH",60,15,14,14,["IKKAKUMON","SEADRAMON","COELAMON","FRIGIMON"],"Digimon laut ceria yang mampu memanggil kawanan ikan untuk membantu."],
    ["SALAMON","SALAMON","Salamon",2,0,"VACCINE","HOLY","UNCOMMON","wolf_quad","salamon","PUPPY HOWLING",56,14,16,14,["GATOMON","ANGEMON","DOBERMON","NEFERTIMON"],"Digimon anak anjing suci yang memiliki potensi evolusi malaikat agung."],
    ["WORMMON","WORMMON","Wormmon",2,0,"FREE","INSECT","COMMON","insect","wormmon","STICKY NET",55,14,15,13,["STINGMON","KABUTERIMON","KUWAGAMON","SHADRAMON"],"Digimon ulat hijau baik hati yang mampu menembakkan jaring sutra kuat."],
    ["HAWKMON","HAWKMON","Hawkmon",2,0,"FREE","BIRD","COMMON","bird","hawkmon","FEATHER SLASH",54,16,18,12,["AQUILAMON","BIRDRAMON","PECKMON","HALSEMON"],"Digimon elang sopan berbulu merah dengan ikat kepala ksatria."],
    ["ARMADILLOMON","ARMADILLOMON","Armadillomon",2,0,"FREE","ANCIENT","COMMON","golem","armadillomon","DIAMOND SHELL",66,14,11,18,["ANKYLOMON","MONOCHROMON","TORTOMON","DIGMON"],"Digimon berlapis tempurung keras yang bisa menggulung menjadi bola."],
    ["TERRIERMON","TERRIERMON","Terriermon",2,0,"VACCINE","BEAST","UNCOMMON","beast_biped","terriermon","BLAZING FIRE",56,16,17,13,["GARGOMON","GARURUMON","TURUIEMON","RAPIDMON_ARMOR"],"Digimon bertelinga super panjang yang santai namun lincah bertarung."],
    ["RENAMON","RENAMON","Renamon",2,0,"DATA","BEAST","RARE","beast_biped","renamon","DIAMOND STORM",55,18,20,12,["KYUBIMON","GARURUMON","REPPAMON","SANGLOUPMON"],"Digimon rubah ninja yang tenang, anggun, dan secepat kilat."],
    ["LALAMON","LALAMON","Lalamon",2,0,"DATA","PLANT","COMMON","plant","lalamon","NUT SHOOT",56,14,15,14,["SUNFLOWMON","TOGEMON","WOODMON","KIWIMON"],"Digimon kuncup melayang yang menembakkan biji keras secara beruntun."],
    ["GAZIMON","GAZIMON","Gazimon",2,0,"VIRUS","DARK","COMMON","wolf_quad","gazimon","PARALYZE BREATH",54,17,16,11,["DEVIMON","DOBERMON","SANGLOUPMON","DARKTYRANNOMON"],"Digimon kelinci liar bermata tajam yang jarang tunduk pada siapa pun."],
    ["DEMIDEVIMON","DEMIDEVIMON","DemiDevimon",2,0,"VIRUS","DARK","COMMON","ghost","demidevilmon","DEMI DART",52,16,18,11,["DEVIMON","BAKEMON","ICEDEVIMON","WIZARDMON"],"Digimon kelelawar licik pengantar pesan bagi penguasa kegelapan."],
    ["KERAMON","KERAMON","Keramon",2,0,"UNKNOWN","MUTANT","RARE","ghost","keramon","CRAZY GIGGLE",55,20,18,11,["CHRYSALIMON","DEVIMON","BAKEMON","CLOCKMON"],"Digimon anomali jaringan yang terus berevolusi sangat cepat."],
    ["HAGURUMON","HAGURUMON","Hagurumon",2,0,"VIRUS","MECHA","COMMON","mecha","hagurumon","DARKNESS GEAR",60,15,13,17,["GUARDROMON","CLOCKMON","TANKMON","MEKANORIMON"],"Digimon roda gigi mesin yang bisa mengendalikan komputer lain."],
    ["MUSHROOMON","MUSHROOMON","Mushroomon",2,0,"VIRUS","PLANT","COMMON","plant","mushroomon","POISON SMASH",57,16,13,13,["WOODMON","VEGGIEMON","TOGEMON","NUMEMON"],"Digimon jamur beracun pembuat onar di hutan belantara digital."],
    ["CANDLEMON","CANDLEMON","Candlemon",2,0,"DATA","DRAGON","COMMON","ghost","candlemon","BONFIRE",54,17,15,12,["MERAMON","WIZARDMON","BAKEMON","DEVIMON"],"Digimon lilin hidup dengan api biru-oranye yang tak pernah padam."],
    ["CRABMON","CRABMON","Crabmon",2,0,"DATA","AQUA","COMMON","fish_sea","crabmon","SCISSORS MAGIC",60,16,13,16,["COELAMON","SHELLMON","SEADRAMON","EBI_DRAMON"],"Digimon kepiting bercapit besi yang menguasai pesisir berkarang."],
    ["SYAKOMON","SYAKOMON","Syakomon",2,0,"VIRUS","AQUA","COMMON","fish_sea","syakomon","BLACK PEARL",62,15,12,17,["OCTOMON","GESOMON","SHELLMON","SEADRAMON"],"Digimon kerang bercangkang keras yang menembakkan mutiara hitam."],
    ["GIZAMON","GIZAMON","Gizamon",2,0,"VIRUS","AQUA","COMMON","fish_sea","gizamon","SPIRAL EDGE",56,17,15,13,["CYCLONEMON","DEVIMON","SEADRAMON","COELAMON"],"Digimon amfibi berduri punggung tajam yang berenang sangat cepat."],
    ["ZUBAMON","ZUBAMON","Zubamon",2,0,"VACCINE","MECHA","RARE","knight","zubamon","TWENTY DIVE",59,20,17,14,["ZUBAEAGERMON","GREYMON","GUARDROMON","ANGEMON"],"Digimon Legend-Arms yang tubuhnya dapat berubah menjadi pedang emas!"],
    ["LUDOMON","LUDOMON","Ludomon",2,0,"DATA","MECHA","RARE","knight","ludomon","WALL CRACK",66,15,13,20,["TIALUDOMON","GUARDROMON","ANKYLOMON","MONOCHROMON"],"Digimon Legend-Arms yang tubuhnya dapat berubah menjadi perisai mutlak!"],
    ["GHOSTMON","GHOSTMON","Ghostmon",2,0,"DATA","DARK","UNCOMMON","ghost","ghostmon","LITTLE PHANTOM",54,17,18,12,["WIZARDMON","BAKEMON","DEVIMON","ICEDEVIMON"],"Digimon hantu mungil pemakai jubah penyihir yang menyukai lelucon."],
    ["AGUMON_HAKASE","AGUMON HAKASE","Agumon Hakase",2,0,"VACCINE","DRAGON","RARE","dino","agu","HAKASE BOP",60,18,15,14,["GREYMON","TYRANNOMON","FLARERIZAMON","MONZAEMON"],"Agumon bergelar Doktor dari Universitas Dunia Digital yang ahli segala riset Digimon!"],
    ["GOTSUMON","GOTSUMON","Gotsumon",2,0,"DATA","ANCIENT","COMMON","golem","gotsumon","ROCK FIST",65,16,11,18,["ICEMON","GOLEMON","MONOCHROMON","STARMON"],"Digimon mineral berbadan batu keras yang ceria dan sangat kuat menahan serangan."],
    ["OTAMAMON","OTAMAMON","Otamamon",2,0,"DATA","AQUA","COMMON","fish_sea","otamamon","LULLABY BUBBLE",56,14,15,13,["GEKOMON","SEADRAMON","SHELLMON","OCTOMON"],"Digimon kecebong biru yang suka bernyanyi di tepi danau digital."],
    ["DRACMON","DRACMON","Dracmon",2,0,"VIRUS","DARK","UNCOMMON","demon","dracmon","EYE OF NIGHTMARE",55,18,17,11,["DEVIMON","DEVIDRAMON","VILEMON","BAKEMON"],"Digimon vampir nakal bermata di telapak tangan yang senang mengerjai lawan."],
    ["SOLARMON","SOLARMON","Solarmon",2,0,"VACCINE","COSMIC","COMMON","mecha","solarmon","SHINY RING",58,16,14,16,["MERAMON","CLOCKMON","GUARDROMON_GOLD","STARMON"],"Digimon roda gigi emas bertenaga surya yang memancarkan panas menyilaukan."],
    ["KOKUWAMON","KOKUWAMON","Kokuwamon",2,0,"DATA","MECHA","COMMON","insect","kokuwamon","MINI SCISSOR",60,16,14,16,["KUWAGAMON","GUARDROMON","TANKMON","KABUTERIMON"],"Digimon kumbang mesin berlistrik statis tinggi dengan capit pemotong baja."],
    ["KOKABUTERIMON","KOKABUTERIMON","KoKabuterimon",2,0,"VIRUS","INSECT","COMMON","insect","kokabuterimon","SCOOP SLASH",61,17,15,15,["KABUTERIMON","KUWAGAMON","FLYMON","ROACHMON"],"Digimon kumbang badak pemalu namun memiliki tenaga angkat luar biasa besar."],
    ["ESPIMON","ESPIMON","Espimon",2,0,"VACCINE","MECHA","RARE","mecha","espimon","DIVIDE BOMB",59,17,19,14,["HOVERESPIMON","GUARDROMON","HI_COMMANDRAMON","CLOCKMON"],"Digimon cyborg pengintai berteknologi siluman yang mencari partner sejatinya!"],
    ["LAVORVOMON","LAVORVOMON","Lavorvomon",2,0,"VIRUS","DRAGON","RARE","dino","lavorvomon","EARTH STAMP",60,19,14,14,["FLARERIZAMON","TYRANNOMON","GREYMON","TUSKMON"],"Digimon naga batu magma yang memakan bijih logam panas di dekat gunung berapi."],
    ["SANGOMON","SANGOMON","Sangomon",2,0,"DATA","AQUA","UNCOMMON","fish_sea","sangomon","CORAL PRESSURE",60,15,14,16,["SHELLMON","SEADRAMON","EBIDRAMON","TOBIUMON"],"Digimon terumbu karang cantik yang menyemprotkan air bertekanan tinggi."],
    ["SISTERMON_CIEL","SISTERMON CIEL","Sistermon Ciel",2,0,"VACCINE","HOLY","RARE","fairy","sistermon_ciel","SHIRO ICHIMONJI",58,18,19,14,["GATOMON","ANGEMON","GLADIMON","PETERMON"],"Digimon ksatria bertudung biru muda yang gesit bertarung dengan pedang katana."],
    ["SISTERMON_NOIR","SISTERMON NOIR","Sistermon Noir",2,0,"VIRUS","DARK","RARE","fairy","sistermon_noir","MICKEY BULLET",58,19,18,13,["DEVIMON","VILEMON","GATOMON","PORCUPAMON"],"Digimon pelindung bertudung hitam dengan senapan ganda yang sangat protektif."],
    ["GEKKOMON","GEKKOMON","Gekkomon",2,0,"DATA","DRAGON","UNCOMMON","dino","gekkomon","GECKO FLASH",57,17,18,12,["FLARERIZAMON","EXVEEMON","GEKOMON","TYRANNOMON"],"Digimon tokek lincah yang memanjat dinding data dan menyemburkan kilatan cahaya."],
    ["YAKIIMON","YAKIIMON","Yakiimon",2,0,"DATA","PLANT","COMMON","plant","yakiimon","HOT POTATO",61,15,13,15,["TOGEMON","WOODMON","VEGGIEMON","SUNFLOWMON"],"Digimon ubi panggang hangat berjiwa ceria yang melempar bara ubi panas!"],
    ["TROOPMON","TROOPMON","Troopmon",2,0,"VIRUS","DARK","COMMON","mecha","troopmon","DEATH MARCH",59,17,14,15,["HI_COMMANDRAMON","SKULLKNIGHTMON","TANKMON","GUARDROMON"],"Digimon prajurit baja gelap yang berbaris teratur dan pantang menyerah."],

    // --- STAGE 3: CHAMPION & ARMOR ---
    ["GREYMON","GREYMON","Greymon",3,0,"VACCINE","DRAGON","UNCOMMON","dino","greymon","NOVA BLAST",105,30,20,22,["METALGREYMON","SKULLGREYMON","RIZEGREYMON"],"Digimon dinosaurus bertanduk cangkang keras dengan semburan api dahsyat."],
    ["GROWLMON","GROWLMON","Growlmon",3,0,"VIRUS","DRAGON","UNCOMMON","dino","growlmon","PYRO BLASTER",102,34,21,21,["WARGROWLMON","SKULLGREYMON","MEGADRAMON"],"Digimon naga merah berbilah tajam di sikunya, dijuluki Iblis Merah."],
    ["GARURUMON","GARURUMON","Garurumon",3,0,"VACCINE","BEAST","UNCOMMON","wolf_quad","garurumon","HOWLING BLASTER",102,27,28,20,["WEREGARURUMON","MACHGAOGAMON","CERBERUMON"],"Serigala buas berbulu biru-putih sekuat baja Mithril dengan api es biru."],
    ["EXVEEMON","EXVEEMON","ExVeemon",3,0,"FREE","DRAGON","RARE","dragon_winged","exveemon","VEE LASER",104,29,27,22,["PAILDRAMON","AEROVEEDRAMON","DINOBEEMON"],"Naga biru bersayap hasil evolusi murni Veemon dengan laser X dari dada."],
    ["ANGEMON","ANGEMON","Angemon",3,0,"VACCINE","HOLY","RARE","angel","angemon","HAND OF FATE",108,28,26,23,["MAGNAANGEMON","ANGEWOMON","SHAKKOUMON"],"Malaikat bersayap enam pemegang tongkat suci penghancur kegelapan."],
    ["TYRANNOMON","TYRANNOMON","Tyrannomon",3,0,"DATA","DRAGON","COMMON","dino","tyrannomon","BLAZE BLAST",112,26,19,24,["METALTYRANNOMON","MASTERTYRANNOMON","METALGREYMON"],"Digimon dinosaurus merah klasik yang kuat dan mudah berteman."],
    ["DEVIMON","DEVIMON","Devimon",3,0,"VIRUS","DARK","UNCOMMON","demon","devimon","TOUCH OF EVIL",98,33,25,20,["MYOTISMON","LADYDEVIMON","SKULLSATAMON","WARGROWLMON"],"Malaikat jatuh bersayap kelelawar gelap dengan cakar mematikan."],
    ["NUMEMON","NUMEMON","Numemon",3,0,"VIRUS","MUTANT","COMMON","slime","numemon","POOP TOSS",88,19,16,18,["MONZAEMON","ETEMON","DIGITAMAMON"],"Digimon siput hijau kocak yang diam-diam bisa berevolusi jadi Monzaemon!"],
    ["BIRDRAMON","BIRDRAMON","Birdramon",3,0,"VACCINE","BIRD","COMMON","bird","birdramon","METEOR WING",100,29,29,19,["GARUDAMON","CROWMON","PHOENIXMON"],"Burung api raksasa yang menebarkan hujan bulu berapi dari langit."],
    ["KABUTERIMON","KABUTERIMON","Kabuterimon",3,0,"VACCINE","INSECT","COMMON","insect","kabuterimon","ELECTRO SHOCKER",108,28,24,26,["MEGAKABUTERIMON","OKUWAMON","CANNONBEEMON"],"Kumbang tanduk besar berhelm besi yang menembakkan petir raksasa."],
    ["TOGEMON","TOGEMON","Togemon",3,0,"DATA","PLANT","COMMON","plant","togemon","NEEDLE SPRAY",110,27,21,24,["LILLYMON","LILAMON","BLOSSOMON"],"Digimon kaktus petinju yang mampu menyemprotkan ribuan duri tajam."],
    ["IKKAKUMON","IKKAKUMON","Ikkakumon",3,0,"VACCINE","AQUA","COMMON","beast_biped","ikkakumon","HARPOON TORPEDO",114,28,20,25,["ZUDOMON","WHAMON","MEGASEADRAMON"],"Digimon walrus salju bertanduk torpedo yang tumbuh kembali usai ditembakkan."],
    ["GATOMON","GATOMON","Gatomon",3,0,"VACCINE","HOLY","RARE","beast_biped","gatomon","LIGHTNING PAW",98,28,30,22,["ANGEWOMON","SILPHYMON","LADYDEVIMON"],"Digimon kucing suci bercincin ekor keramat berkekuatan Champion sejati!"],
    ["STINGMON","STINGMON","Stingmon",3,0,"FREE","INSECT","UNCOMMON","insect","stingmon","SPIKING FINISH",102,31,29,21,["DINOBEEMON","PAILDRAMON","OKUWAMON"],"Digimon serangga humanoid secepat ninja dengan bilah energi hijau."],
    ["AQUILAMON","AQUILAMON","Aquilamon",3,0,"FREE","BIRD","UNCOMMON","bird","aquilamon","BLAST LASER",101,29,30,20,["SILPHYMON","GARUDAMON","CROWMON"],"Rajawali raksasa bertanduk dua yang menguasai udara dengan gelombang sonik."],
    ["ANKYLOMON","ANKYLOMON","Ankylomon",3,0,"FREE","ANCIENT","UNCOMMON","golem","ankiromon","TAIL HAMMER",122,27,18,30,["SHAKKOUMON","TRICERAMON","METALTYRANNOMON"],"Digimon lapis baja purba dengan ekor gada penghancur batu."],
    ["GARGOMON","GARGOMON","Gargomon",3,0,"VACCINE","BEAST","UNCOMMON","beast_biped","gargomon","GARGO LASER",105,31,26,22,["RAPIDMON","MACHGAOGAMON","WEREGARURUMON"],"Digimon kelinci bersenjata senapan mesin ganda di kedua tangannya."],
    ["KYUBIMON","KYUBIMON","Kyubimon",3,0,"DATA","BEAST","RARE","wolf_quad","kyubimon","FOX TAIL INFERNO",104,30,31,21,["TAOMON","CERBERUMON","CHIRINMON"],"Rubah berekor sembilan yang membakar musuh dengan api rubah biru mistis."],
    ["LEOMON","LEOMON","Leomon",3,0,"VACCINE","BEAST","RARE","beast_biped","leomon","FIST OF BEAST",112,33,26,24,["GRAPLEOMON","ICELEOMON","WEREGARURUMON"],"Raja Binatang terhormat yang selalu membela keadilan di Dunia Digital."],
    ["SEADRAMON","SEADRAMON","Seadramon",3,0,"DATA","AQUA","COMMON","serpent","seadramon","ICE ARROW",106,28,25,22,["MEGASEADRAMON","WARUSEADRAMON","DRAGOMON"],"Ular naga laut raksasa yang membekukan ombak dengan panah es."],
    ["MERAMON","MERAMON","Meramon",3,0,"DATA","DRAGON","COMMON","demon","meramon","BURNING FIST",102,32,24,19,["SKULLMERAMON","BLUE_MERAMON","WARGROWLMON"],"Digimon tubuh api murni yang membara seperti matahari kecil."],
    ["FRIGIMON","FRIGIMON","Frigimon",3,0,"VACCINE","BEAST","COMMON","golem","frigimon","SUB-ZERO PUNCH",114,26,19,26,["MONZAEMON","MAMEMON","ZUDOMON"],"Digimon manusia salju ramah berhati hangat yang kuat menahan hawa beku."],
    ["MOJYAMON","MOJYAMON","Mojyamon",3,0,"VACCINE","BEAST","COMMON","beast_biped","mojyamon","BONE BOOMERANG",108,26,22,23,["MAMEMON","MONZAEMON","WEREGARURUMON"],"Digimon yeti berbulu putih langka penjaga puncak pegunungan bersalju."],
    ["UNIMON","UNIMON","Unimon",3,0,"VACCINE","HOLY","UNCOMMON","wolf_quad","unimon","HOLY SHOT",104,27,28,22,["PIXIMON","MAGNAANGEMON","CHIRINMON"],"Digimon kuda bertanduk bersayap yang berlari melintasi pelangi data."],
    ["BAKEMON","BAKEMON","Bakemon",3,0,"VIRUS","DARK","COMMON","ghost","bakemon","EVIL CHARM",94,28,26,18,["PHANTOMON","MYOTISMON","LADYDEVIMON"],"Digimon hantu kain putih yang menghantui reruntuhan gelap."],
    ["KUWAGAMON","KUWAGAMON","Kuwagamon",3,0,"VIRUS","INSECT","COMMON","insect","kuwagamon","SCISSOR CLAW",104,32,26,21,["OKUWAMON","MEGAKABUTERIMON","SCORPIOMON"],"Digimon kumbang penjepit raksasa rival sengit Kabuterimon."],
    ["MONOCHROMON","MONOCHROMON","Monochromon",3,0,"DATA","ANCIENT","COMMON","golem","monochromon","VOLCANIC STRIKE",118,28,18,28,["TRICERAMON","METALTYRANNOMON","VERMILIMON"],"Digimon dinosaurus bertanduk batu sekeras berlian."],
    ["SHELLMON","SHELLMON","Shellmon",3,0,"DATA","AQUA","COMMON","golem","shellmon","HYDRO PRESSURE",116,26,18,27,["SCORPIOMON","DRAGOMON","WHAMON"],"Digimon moluska merah muda raksasa bercangkang keong keras."],
    ["VEGGIEMON","VEGGIEMON","Veggiemon",3,0,"VIRUS","PLANT","COMMON","plant","redvegiemon","COMPOST BOMBER",98,25,21,21,["BLOSSOMON","LILLYMON","DIGITAMAMON"],"Digimon tanaman karnivora yang suka bersembunyi di ladang."],
    ["WOODMON","WOODMON","Woodmon",3,0,"VIRUS","PLANT","COMMON","plant","woodmon","BRANCH DRAIN",110,27,19,25,["CHERRYMON","LILLYMON","BLOSSOMON"],"Digimon batang pohon tua yang menyerap energi dari tanah."],
    ["GUARDROMON","GUARDROMON","Guardromon",3,0,"VACCINE","MECHA","COMMON","mecha","guardromon","DESTRUCTION GRENADE",118,27,19,29,["ANDROMON","MEGADRAMON","DATAMON"],"Digimon robot penjaga firewall lapis baja tebal."],
    ["TANKMON","TANKMON","Tankmon",3,0,"DATA","MECHA","COMMON","mecha","tankmon","HYPER CANNON",115,31,18,28,["GIGADRAMON","ANDROMON","METALMAMEMON"],"Digimon tank tempur hidup yang menembakkan meriam berat."],
    ["CLOCKMON","CLOCKMON","Clockmon",3,0,"DATA","MECHA","UNCOMMON","mecha","clockmon","CHRONO BREAKER",104,28,27,24,["WISEMON","KNIGHTMON","ANDROMON"],"Digimon penjaga waktu dan jam sistem Dunia Digital."],
    ["SUNFLOWMON","SUNFLOWMON","Sunflowmon",3,0,"DATA","PLANT","COMMON","plant","sunflowmon","SUNSHINE BEAM",104,28,24,23,["LILAMON","LILLYMON","BLOSSOMON"],"Digimon bunga matahari yang memancarkan sinar surya berkilau."],
    ["ZUBAEAGERMON","ZUBAEAGERMON","Zubaeagermon",3,0,"VACCINE","MECHA","RARE","knight","zubaeagermon","VANGUARD EDGE",110,35,28,24,["DURAMON","KNIGHTMON","GRADEMON"],"Naga pedang emas penuh semangat pembawa keadilan."],
    ["TIALUDOMON","TIALUDOMON","TiaLudomon",3,0,"DATA","MECHA","RARE","knight","tialudomon","SHIELD BASH",122,29,22,31,["RAIJILUDOMON","ANDROMON","KNIGHTMON"],"Serigala berlapis perisai kristal emas yang sulit ditembus."],
    ["KIWIMON","KIWIMON","Kiwimon",3,0,"DATA","PLANT","COMMON","bird","kiwimon","LITTLE PECKER",102,27,25,22,["BLOSSOMON","LILLYMON","GARUDAMON"],"Burung tanaman purba yang menembakkan bom buah kecil."],
    ["FLYMON","FLYMON","Flymon",3,0,"VIRUS","INSECT","COMMON","insect","flymon","BROWN STINGER",102,30,28,20,["OKUWAMON","CANNONBEEMON","SCORPIOMON"],"Serangga penyengat bersayap dengung keras yang sangat cepat."],
    ["OCTOMON","OCTOMON","Octomon",3,0,"VIRUS","AQUA","COMMON","fish_sea","octmon","SPURTING INK",106,29,23,23,["DRAGOMON","MARINEDEVIMON","MEGASEADRAMON"],"Gurita tempur bergaya samurai penyembur tinta gelap pekat."],
    ["GESOMON","GESOMON","Gesomon",3,0,"VIRUS","AQUA","COMMON","fish_sea","gesomon","DEADLY SHADE",104,30,25,21,["DIVERMON","MEGASEADRAMON","SCORPIOMON"],"Cumi-cumi laut dalam penghuni palung gelap Samudra Net."],
    ["MEKANORIMON","MEKANORIMON","Mekanorimon",3,0,"VIRUS","MECHA","COMMON","mecha","mekanorimon","TWINKLE BEAM",114,29,20,28,["GIGADRAMON","ANDROMON","DATAMON"],"Mesin tempur berjalan berkokpit kaca yang menembakkan sinar laser."],
    ["TORTOMON","TORTOMON","Tortomon",3,0,"VACCINE","ANCIENT","COMMON","golem","tortomon","SHELL PHALANX",120,28,17,30,["TRICERAMON","ZUDOMON","METALTYRANNOMON"],"Kura-kura berduri baja yang mampu menghancurkan batu karang."],
    ["FLAMEDRAMON","FLAMEDRAMON","Flamedramon",3,1,"FREE","DRAGON","RARE","knight","flamedramon","FIRE ROCKET",128,39,33,27,["METALGREYMON","PAILDRAMON","IMPERIALDRAMON"],"Armor Courage! Naga api bertarung dengan kecepatan dan semangat membara."],
    ["DIGMON","DIGMON","Digmon",3,1,"FREE","INSECT","RARE","insect","digmon","GOLD RUSH",130,36,28,34,["SHAKKOUMON","MEGAKABUTERIMON","HERCULESKABUTERIMON"],"Armor Knowledge! Penggali bor emas berkekuatan gempa bumi."],
    ["HALSEMON","HALSEMON","Halsemon",3,1,"FREE","BIRD","RARE","bird","halsemon","TEMPEST WING",122,37,39,25,["SILPHYMON","GARUDAMON","VALKYRIMON"],"Armor Love! Burung griffin bersayap badai merah yang gagah perkasa."],
    ["PEGASUSMON","PEGASUSMON","Pegasusmon",3,1,"FREE","HOLY","RARE","angel","pegasusmon","STAR SHOWER",128,36,36,28,["MAGNAANGEMON","SERAPHIMON","CHIRINMON"],"Armor Hope! Kuda bersayap suci bermahkota emas yang menjatuhkan hujan bintang."],
    ["NEFERTIMON","NEFERTIMON","Nefertimon",3,1,"FREE","HOLY","RARE","wolf_quad","nefertimon","ROSETTA STONE",126,37,35,28,["ANGEWOMON","OPHANIMON","MAGNAANGEMON"],"Armor Light! Sphinx cahaya kuno pemanggil pilar batu bercahaya."],
    ["EBIDRAMON","EBIDRAMON","Ebidramon",3,0,"DATA","AQUA","COMMON","fish_sea","ebidramon","TWIN SCISSORS",112,29,21,26,["MEGASEADRAMON","DIVERMON","SCORPIOMON","ZUDOMON"],"Digimon lobster raksasa bercapit raksasa penguasa karang Samudra Net."],
    ["GEKOMON","GEKOMON","Gekomon",3,0,"VIRUS","AQUA","COMMON","golem","gekomon","SYMPHONY CRUSHER",106,27,23,23,["SHOGUNGEKOMON","DIVERMON","MEGASEADRAMON","ZUDOMON"],"Digimon katak musisi yang meniup terompet tanduknya dengan gelombang sonik kuat."],
    ["DEVIDRAMON","DEVIDRAMON","Devidramon",3,0,"VIRUS","DARK","UNCOMMON","dragon_winged","devidramon","CRIMSON NAIL",108,33,27,21,["MEGADRAMON","MYOTISMON","LADYDEVIMON","PHANTOMON"],"Naga iblis bermata empat dari Dark Area dengan cakar merah penyayat data."],
    ["DOKUGUMON","DOKUGUMON","Dokugumon",3,0,"VIRUS","INSECT","COMMON","insect","dokugumon","STINGER PINCER",104,31,26,21,["OKUWAMON","MEGAKABUTERIMON","MYOTISMON","PHANTOMON"],"Digimon laba-laba beracun pemburu yang menjebak lawan dengan jaring mematikan."],
    ["RAREMON","RAREMON","Raremon",3,0,"VIRUS","MUTANT","COMMON","slime","raremon","BUFFALO BREATH",114,27,17,25,["GARBAGEMON","DATAMON","ETEMON","DIGITAMAMON"],"Digimon mutan cyborg tak stabil yang menyemburkan gas korosif pekat."],
    ["STARMON","STARMON","Starmon",3,0,"DATA","COSMIC","UNCOMMON","cosmic_titan","starmon","METEOR SQUALL",108,31,27,23,["METEORMON","PIXIMON","KNIGHTMON","MAGNAANGEMON"],"Digimon bintang perak berkacamata hitam yang menjatuhkan hujan meteor dari langit!"],
    ["VILEMON","VILEMON","Vilemon",3,0,"VIRUS","DARK","COMMON","demon","vilemon","NIGHTMARE SHOCK",100,32,27,20,["MYOTISMON","PHANTOMON","LADYDEVIMON","WARUMONZAEMON"],"Digimon iblis bersayap kelam yang gemar menimbulkan mimpi buruk bagi korbannya."],
    ["ICEMON","ICEMON","Icemon",3,0,"DATA","ANCIENT","UNCOMMON","golem","icemon","ICEBALL BOMB",118,28,20,28,["METEORMON","MAMMOTHMON","ZUDOMON","POLARBEARMON"],"Gotsumon yang membeku menjadi kristal es murni sekeras berlian!"],
    ["GOLEMON","GOLEMON","Golemon",3,0,"VIRUS","ANCIENT","COMMON","golem","golemon","CRIMSON CURSE",124,29,16,31,["METEORMON","TRICERAMON","MAMMOTHMON","SHAKKOUMON"],"Digimon batu raksasa bertenaga kutukan kuno yang nyaris mustahil digoyahkan."],
    ["TUSKMON","TUSKMON","Tuskmon",3,0,"VIRUS","DRAGON","UNCOMMON","dino","tuskmon","PANZER KNUCKLE",116,33,20,25,["TRICERAMON","MEGADRAMON","METALGREYMON","WARGROWLMON"],"Dinosaurus tempur hijau bertaring bahu raksasa penghancur dinding baja."],
    ["FLARERIZAMON","FLARERIZAMON","Flarerizamon",3,0,"DATA","DRAGON","UNCOMMON","dino","flarerizamon","FIRE TOWER",106,33,25,21,["LAVOGARITAMON","METALGREYMON","MEGADRAMON","BLUE_MERAMON"],"Digimon kadal api biru-oranye yang tubuhnya diselimuti kobaran api menyala."],
    ["AKATORIMON","AKATORIMON","Akatorimon",3,0,"DATA","BIRD","COMMON","bird","akatorimon","SCAR RED EYE",104,29,26,22,["PARROTMON","GARUDAMON","HIPPOGRYPHONMON","PIXIMON"],"Digimon burung merah menyala yang membekukan lawan dengan tatapan matanya."],
    ["KOKATORIMON","KOKATORIMON","Kokatorimon",3,0,"VACCINE","BIRD","COMMON","bird","kokatorimon","PETRIFY FIRE",105,28,25,22,["PARROTMON","GARUDAMON","HIPPOGRYPHONMON","PIXIMON"],"Digimon ayam raksasa yang mampu mengubah musuh menjadi patung batu!"],
    ["ROACHMON","ROACHMON","Roachmon",3,0,"VIRUS","INSECT","COMMON","insect","roachmon","DREAM DUST",98,27,29,20,["OKUWAMON","GARBAGEMON","SCORPIOMON","DATAMON"],"Digimon serangga super gesit yang lihai melarikan diri dari bahaya."],
    ["GUARDROMON_GOLD","GUARDROMON GOLD","Guardromon (Gold)",3,0,"VACCINE","MECHA","RARE","mecha","guardromon_gold","GOLD GRENADE",124,30,21,32,["ANDROMON","RAPIDMON","KNIGHTMON","TANKDRAMON"],"Varian emas Guardromon berlapis pelindung super kuat dengan daya ledak tinggi!"],
    ["HI_COMMANDRAMON","HI-COMMANDRAMON","Hi-Commandramon",3,0,"VIRUS","MECHA","RARE","mecha","hi-commandramon","DCD BOMB",114,34,26,26,["TANKDRAMON","ANDROMON","GIGADRAMON","MEGADRAMON"],"Prajurit elit D-Brigade bersenjata peluncur granat dan kamuflase taktis."],
    ["HOVERESPIMON","HOVERESPIMON","HoverEspimon",3,0,"VACCINE","MECHA","RARE","mecha","hoverespimon","HOVER SHOT",112,32,30,25,["ANDROMON","TANKDRAMON","RAPIDMON","KNIGHTMON"],"Espimon yang melengkapi diri dengan mesin pendorong jet berkecepatan tinggi!"],
    ["GLADIMON","GLADIMON","Gladimon",3,0,"VACCINE","MECHA","UNCOMMON","knight","gladimon","WHEEL DICE",112,32,26,26,["KNIGHTMON","ANDROMON","MAGNAANGEMON","DURAMON"],"Digimon gladiator mungil ahli pedang ganda yang selalu menantang duel terhormat."],
    ["HUDIEMON","HUDIEMON","Hudiemon",3,0,"FREE","INSECT","RARE","fairy","hudiemon","INFINITY DREAM",104,31,32,23,["LILLYMON","ANGEWOMON","PIXIMON","MEGAKABUTERIMON"],"Digimon peri kupu-kupu berkilau biru yang membawa kenangan dan harapan indah."],
    ["PETERMON","PETERMON","Petermon",3,0,"DATA","HOLY","UNCOMMON","fairy","petermon","SNIPE PHANTOM",104,30,31,22,["MAGNAANGEMON","PIXIMON","TAOMON","KNIGHTMON"],"Digimon peri hijau pemakai belati angin yang tak pernah berhenti berpetualang."],
    ["SKULLKNIGHTMON","SKULLKNIGHTMON","SkullKnightmon",3,0,"VIRUS","DARK","RARE","knight","skullknightmon","SPEAR NEEDLE",114,34,26,26,["KNIGHTMON","OBOROMON","MYOTISMON","PHANTOMON"],"Ksatria tengkorak berzirah kelam yang menghunus tombak ganda mematikan."],
    ["MADLEOMON","MADLEOMON","MadLeomon",3,0,"VIRUS","DARK","UNCOMMON","beast_biped","madleomon","BEAST KING FIST",114,35,25,23,["LOADERLIOMON","WEREGARURUMON","MYOTISMON","WARUMONZAEMON"],"Leomon yang kehilangan kendali oleh energi kegelapan dengan amukan dahsyat."],
    ["PORCUPAMON","PORCUPAMON","Porcupamon",3,0,"VIRUS","DARK","UNCOMMON","beast_biped","porcupamon","SLAP AND SLASH",106,32,27,22,["WARUMONZAEMON","PHANTOMON","MYOTISMON","MONZAEMON"],"Digimon boneka landak berduri tajam yang tampak imut namun sangat berbahaya."],
    ["TOBIUMON","TOBIUMON","Tobiumon",3,0,"DATA","AQUA","COMMON","fish_sea","tobiumon","FLYING TORPEDO",104,29,30,22,["MARINBULLMON","DIVERMON","MEGASEADRAMON","ZUDOMON"],"Digimon ikan terbang bersirip lebar yang meluncur di atas ombak bagai torpedo."],
    ["YOUKOMON","YOUKOMON","Youkomon",3,0,"DATA","DARK","RARE","wolf_quad","youkomon","EVIL FLAME",106,31,31,22,["TAOMON","KYUKIMON","PHANTOMON","LADYDEVIMON"],"Varian rubah mistis berekor sembilan yang memanggil api roh penghancur."],
    ["JAZARDMON","JAZARDMON","Jazardmon",3,0,"DATA","DRAGON","RARE","dragon_winged","jazardmon","SONIC BOMBER",112,33,31,23,["JAZARICHMON","WINGDRAMON","MEGADRAMON","METALGREYMON"],"Naga mesin tempur berkecepatan supersonik yang membelah awan badai!"],
    ["MACHMON","MACHMON","Machmon",3,0,"VACCINE","MECHA","UNCOMMON","mecha","machmon","FULL THROTTLE",110,32,33,23,["ANDROMON","TANKDRAMON","LOADERLIOMON","GIGADRAMON"],"Digimon cyborg pembalap super cepat yang terus melaju tanpa rem!"],

    // --- STAGE 4: ULTIMATE ---
    ["METALGREYMON","METALGREYMON","MetalGreymon",4,0,"VACCINE","DRAGON","RARE","dragon_winged","metalgreymon","GIGA DESTROYER",178,54,35,40,["WARGREYMON","VICTORYGREYMON","BLITZGREYMON"],"Cyborg naga bertangan cakar Trident dan rudal organik Giga Destroyer!"],
    ["WARGROWLMON","WARGROWLMON","WarGrowlmon",4,0,"VIRUS","DRAGON","RARE","mecha","wargrowlmon","ATOMIC BLASTER",174,58,36,38,["GALLANTMON","MEGIDRAMON","CHAOSGALLANTMON"],"Naga cyborg merah bermeriam dada ganda dengan bilah pendulum mematikan."],
    ["WEREGARURUMON","WEREGARURUMON","WereGarurumon",4,0,"VACCINE","BEAST","RARE","beast_biped","weregarurumon","WOLF CLAW",170,50,48,36,["METALGARURUMON","CRESGARURUMON","MIRAGEGAOGAMON"],"Manusia serigala tangkas yang bertarung menggunakan tendangan dan cakar kilat."],
    ["PAILDRAMON","PAILDRAMON","Paildramon",4,0,"FREE","DRAGON","EPIC","dragon_winged","paildramon","DESPERADO BLASTER",176,53,45,38,["IMPERIALDRAMON","IMPERIALDRAMON_FM","ULFORCEVEEDRAMON"],"Hasil Jogress ExVeemon & Stingmon bersenjata meriam biologis kembar!"],
    ["MAGNAANGEMON","MAGNAANGEMON","MagnaAngemon",4,0,"VACCINE","HOLY","EPIC","angel","magnaangemon","GATE OF DESTINY",184,52,44,42,["SERAPHIMON","CLAVISANGEMON","SLASHA_ANGEMON"],"Malaikat agung bersayap delapan pembuka Gerbang Takdir penyegel kejahatan."],
    ["MONZAEMON","MONZAEMON","Monzaemon",4,0,"VACCINE","MUTANT","RARE","golem","monzaemon","HEARTS ATTACK",188,47,36,44,["WARGREYMON","SHINMONZAEMON","KINGETEMON"],"Boneka beruang raksasa baik hati yang memancarkan gelombang cinta!"],
    ["GARUDAMON","GARUDAMON","Garudamon",4,0,"VACCINE","BIRD","RARE","bird","garudamon","WING BLADE",172,52,48,35,["PHOENIXMON","VALKYRIMON","RAVEMON"],"Prajurit elang langit pemanggil bilah burung api dari langit."],
    ["MEGAKABUTERIMON","MEGAKABUTERIMON","MegaKabuterimon",4,0,"VACCINE","INSECT","RARE","insect","megakabuterimon","HORN BUSTER",184,53,36,45,["HERCULESKABUTERIMON","TYRANTKABUTERIMON","GRANKUWAGAMON"],"Kumbang merah raksasa bercangkang baja pemancar sinar tanduk dahsyat."],
    ["LILLYMON","LILLYMON","Lillymon",4,0,"DATA","PLANT","RARE","fairy","lillymon","FLOWER CANNON",168,49,47,37,["ROSEMON","LOTOSMON","BLOOMLORDMON"],"Peri bunga lembut yang menembakkan meriam kelopak energi tinggi."],
    ["ZUDOMON","ZUDOMON","Zudomon",4,0,"VACCINE","AQUA","RARE","beast_biped","zudomon","VULCAN HAMMER",188,54,35,44,["VIKEMON","PLESIOMON","NEPTUNEMON"],"Prajurit laut pemegang palu Thor dari Chrome Digizoid pemanggil petir!"],
    ["ANGEWOMON","ANGEWOMON","Angewomon",4,0,"VACCINE","HOLY","EPIC","angel","angewomon","CELESTIAL ARROW",176,52,47,40,["OPHANIMON","HOLYDRAMON","MASTEMON"],"Malaikat wanita bersayap delapan pemanah panah cahaya pemusnah kegelapan."],
    ["DINOBEEMON","DINOBEEMON","Dinobeemon",4,0,"FREE","INSECT","EPIC","insect","dinobeemon","HELL MASQUERADE",176,55,46,37,["GRANKUWAGAMON","IMPERIALDRAMON","TYRANTKABUTERIMON"],"Jogress Stingmon & ExVeemon dengan naluri pemburu serangga mematikan!"],
    ["SILPHYMON","SILPHYMON","Silphymon",4,0,"FREE","BIRD","EPIC","bird","silphymon","STATIC FORCE",172,53,50,36,["VALKYRIMON","PHOENIXMON","DYNASMON"],"Jogress Aquilamon & Gatomon dengan kecepatan supersonik!"],
    ["SHAKKOUMON","SHAKKOUMON","Shakkoumon",4,0,"FREE","HOLY","EPIC","golem","shakkoumon","JUSTICE BEAM",196,49,34,50,["VIKEMON","SERAPHIMON","CLAVISANGEMON"],"Jogress Ankylomon & Angemon menyerupai patung suci bercahaya pelangi."],
    ["RAPIDMON","RAPIDMON","Rapidmon",4,0,"VACCINE","MECHA","RARE","mecha","rapidmon","RAPID FIRE",174,54,48,38,["MEGAGARGOMON","JUSTIMON","METALGARURUMON"],"Kelinci tempur cyborg hijau secepat cahaya dengan rudal pelacak presisi."],
    ["TAOMON","TAOMON","Taomon",4,0,"DATA","HOLY","RARE","fairy","taomon","TALISMAN STAR",174,52,47,40,["SAKUYAMON","KUZUHOMON","MINERVAMON"],"Pendeta rubah ahli ilmu Yin-Yang yang menggambar jimat suci di udara."],
    ["MYOTISMON","MYOTISMON","Myotismon",4,0,"VIRUS","DARK","EPIC","demon","myotismon","GRISLY WING",176,56,43,38,["PIEDMON","DIABOROMON","APOCALYMON"],"Bangsawan vampir malam penguasa kelelawar gelap dan sihir darah."],
    ["MEGADRAMON","MEGADRAMON","MegaDramon",4,0,"VIRUS","MECHA","RARE","dragon_winged","megadramon","GENOCIDE ATTACK",176,56,42,38,["MACHINEDRAMON","DARKDRAMON","CHAOSDRAMON"],"Naga gelap setengah mesin yang dijuluki Naga Penghancur Langit."],
    ["GIGADRAMON","GIGADRAMON","GigaDramon",4,0,"DATA","MECHA","RARE","dragon_winged","gigadramon","ENERGY SHOT",180,55,41,40,["MACHINEDRAMON","CHAOSDRAMON","DARKDRAMON"],"Rekan lapis baja besi MegaDramon dengan daya ledak meriam ganda."],
    ["ANDROMON","ANDROMON","Andromon",4,0,"VACCINE","MECHA","RARE","mecha","andromon","SPIRAL SWORD",182,53,39,43,["HIANDROMON","CRANIAMON","JUSTIMON"],"Digimon android pelindung kebenaran pemakai pedang energi Spiral Sword."],
    ["ETEMON","ETEMON","Etemon",4,0,"VIRUS","MUTANT","RARE","beast_biped","etemon","DARK NETWORK",174,51,42,38,["METALETEMON","KINGETEMON","PIEDMON"],"Raja Rock Dunia Digital berkacamata hitam penuh gaya nyentrik!"],
    ["PIXIMON","PIXIMON","Piximon",4,0,"DATA","HOLY","RARE","fairy","piximon","PIT BOMB",166,48,50,38,["MARINEANGEMON","SERAPHIMON","JUPITERMON"],"Peri mungil bertombak ajaib yang ahli melatih Digimon muda."],
    ["DIGITAMAMON","DIGITAMAMON","Digitamamon",4,0,"DATA","MUTANT","RARE","golem","digitamamon","NIGHTMARE SYNDROME",188,50,36,48,["PIEDMON","MACHINEDRAMON","JIJIMON"],"Digimon misterius di dalam cangkang telur yang menyimpan kekuatan gelap."],
    ["PHANTOMON","PHANTOMON","Phantomon",4,0,"VIRUS","DARK","RARE","ghost","phantomon","SOUL CHOPPER",168,56,46,35,["PIEDMON","BEELZEMON","BARBAMON"],"Malaikat maut berjubah merah pembawa sabit penuai data."],
    ["LADYDEVIMON","LADYDEVIMON","LadyDevimon",4,0,"VIRUS","DARK","EPIC","demon","ladydevimon","DARKNESS WAVE",172,56,47,36,["PIEDMON","HOLYDRAMON","APOCALYMON"],"Malaikat kegelapan elegan rival abadi Angewomon."],
    ["INFERMON","INFERMON","Infermon",4,0,"UNKNOWN","MUTANT","EPIC","insect","infermon","SPIDER SHOOTER",176,58,47,38,["DIABOROMON","ARMAGEDDEMON","MILLENNIUMMON"],"Laba-laba jaringan misterius yang melompat menembus server dunia!"],
    ["LILAMON","LILAMON","Lilamon",4,0,"DATA","PLANT","RARE","fairy","lilamon","LILA SHOWER",170,51,48,38,["ROSEMON","LOTOSMON","BLOOMLORDMON"],"Peri lilac berkekuatan meriam kelopak indah yang memukau."],
    ["WINGDRAMON","WINGDRAMON","Wingdramon",4,0,"VACCINE","DRAGON","RARE","dragon_winged","wingdramon","BLAZE SONIC",176,55,51,38,["IMPERIALDRAMON","WARGREYMON","GALLANTMON"],"Naga bersayap biru raksasa yang terbang di lapisan stratosfer."],
    ["KNIGHTMON","KNIGHTMON","Knightmon",4,0,"DATA","MECHA","RARE","knight","knightmon","BERSERK SWORD",184,56,40,45,["CRANIAMON","CRUSADERMON","GALLANTMON"],"Ksatria besi pembawa pedang raksasa yang setia melayani raja kuat."],
    ["SHOGUNGEKOMON","SHOGUNGEKOMON","ShogunGekomon",4,0,"VIRUS","AQUA","COMMON","golem","shogungekomon","MUSICAL FIST",186,50,33,44,["PLESIOMON","VIKEMON","BACCHUSMON"],"Raja katak bersuara guntur penguasa rawa-rawa digital."],
    ["SCORPIOMON","SCORPIOMON","Scorpiomon",4,0,"DATA","AQUA","COMMON","insect","scorpiomon","TAIL BLADE",180,53,39,43,["METALSEADRAMON","HERCULESKABUTERIMON","TYRANTKABUTERIMON"],"Kalajengking laut raksasa penyergap dari dasar pasir."],
    ["MEGASEADRAMON","MEGASEADRAMON","MegaSeadramon",4,0,"DATA","AQUA","RARE","serpent","megaseadramon","LIGHTNING JAVELIN",182,55,42,41,["METALSEADRAMON","LEVIAMON","NEPTUNEMON"],"Naga laut raksasa berhelm Chrome Digizoid pemancar tombak petir!"],
    ["TRICERAMON","TRICERAMON","Triceramon",4,0,"DATA","ANCIENT","COMMON","golem","triceramon","TRI-HORN ATTACK",192,54,34,47,["WARGREYMON","MACHINEDRAMON","VIKEMON"],"Dinosaurus bertanduk tiga berkulit baja tak tertembus."],
    ["OKUWAMON","OKUWAMON","Okuwamon",4,0,"VIRUS","INSECT","RARE","insect","okuwamon","SCISSOR ARMS",180,57,43,40,["GRANKUWAGAMON","TYRANTKABUTERIMON","HERCULESKABUTERIMON"],"Kumbang pemburu berdaya jepit sanggup memotong baja murni."],
    ["DURAMON","DURAMON","Duramon",4,0,"VACCINE","MECHA","RARE","knight","duramon","BLADE QUINTET",182,60,46,41,["DURANDAMON","RAGNALOARDMON","GALLANTMON"],"Ksatria pedang emas yang seluruh lengannya berubah menjadi bilah tajam."],
    ["RAIJILUDOMON","RAIJILUDOMON","RaijiLudomon",4,0,"DATA","MECHA","RARE","knight","raijiludomon","LIGHTNING WALL",196,52,38,52,["BRYWELUDRAMON","RAGNALOARDMON","CRANIAMON"],"Benteng petir berjalan dengan perisai energi tak tergoyahkan."],
    ["CHERRYMON","CHERRYMON","Cherrymon",4,0,"VIRUS","PLANT","RARE","plant","cherrymon","ILLUSION MIST",188,52,35,45,["PUPPETMON","HYDRAMON","BLOOMLORDMON"],"Pohon tua bijak sekaligus licik penguasa kabut ilusi hutan."],
    ["DATAMON","DATAMON","Datamon",4,0,"VIRUS","MECHA","RARE","mecha","datamon","PLUG BOMB",176,54,41,42,["MACHINEDRAMON","HIANDROMON","DIABOROMON"],"Digimon mesin jenius pengendali chip dan pemrogram virus."],
    ["BLUE_MERAMON","BLUEMERAMON","BlueMeramon",4,0,"VACCINE","AQUA","RARE","demon","bluemeramon","COLD FLAME",176,56,43,39,["BOLTMON","VIKEMON","APOLLOMON"],"Api biru bersuhu ekstrem yang sanggup membakar sekaligus membekukan."],
    ["GARBAGEMON","GARBAGEMON","Garbagemon",4,0,"VIRUS","MUTANT","COMMON","slime","garbagemon","POOP BAZOOKA",174,50,38,41,["METALETEMON","KINGETEMON","PUPPETMON"],"Digimon dalam tong besi yang membawa bazoka super konyol namun sakit!"],
    ["KYUKIMON","KYUKIMON","Kyukimon",4,0,"VIRUS","BEAST","RARE","wolf_quad","kyukimon","BLADE TWISTER",176,56,49,38,["SLASHA_ANGEMON","MINERVAMON","METALGARURUMON"],"Makhluk angin berbilah sabit yang terbang memotong badai."],
    ["DIVERMON","DIVERMON","Divermon",4,0,"DATA","AQUA","UNCOMMON","fish_sea","divermon","STRIKING FISH",178,52,43,39,["METALSEADRAMON","VIKEMON","HIANDROMON"],"Prajurit penyelam laut dalam pembawa tombak harpun berkecepatan tinggi."],
    ["PUMPKINMON","PUMPKINMON","Pumpkinmon",4,0,"DATA","PLANT","RARE","ghost","pumpkinmon","TRICK OR TREAT",172,51,44,38,["ROSEMON","PIEDMON","PUPPETMON","JIJIMON"],"Digimon labu ceria dari Shibuya yang menjatuhkan labu raksasa dari langit!"],
    ["MAMMOTHMON","MAMMOTHMON","Mammothmon",4,0,"VACCINE","ANCIENT","RARE","golem","mammothmon","TUSK STRIKES",194,55,33,47,["VIKEMON","SKADIMON","HEAVYLEOMON"],"Mammoth purba berbulu tebal yang bangkit dari es abadi dengan gading raksasa."],
    ["PARROTMON","PARROTMON","Parrotmon",4,0,"VACCINE","BIRD","RARE","bird","parrotmon","MJOLNIR THUNDER",180,55,46,38,["PHOENIXMON","VALKYRIMON","SERAPHIMON"],"Burung raksasa legendaris yang melepaskan sambaran petir dahsyat dari jambulnya!"],
    ["WARUMONZAEMON","WARUMONZAEMON","WaruMonzaemon",4,0,"VIRUS","DARK","RARE","golem","warumonzaemon","HEARTBREAK ATTACK",186,54,37,42,["PIEDMON","PUPPETMON","MACHINEDRAMON"],"Boneka beruang gelap bermata merah dengan cakar besi berenergi jahat."],
    ["METEORMON","METEORMON","Meteormon",4,0,"DATA","COSMIC","RARE","cosmic_titan","meteormon","GALACTIC FLARE",192,56,37,46,["APOCALYMON","MACHINEDRAMON","HIANDROMON","VIKEMON"],"Digimon mineral kosmik dari luar angkasa yang jatuh laksana meteor membara!"],
    ["JAGAMON","JAGAMON","Jagamon",4,0,"VACCINE","PLANT","UNCOMMON","plant","jagamon","SMASH POTATO",188,51,35,45,["ROSEMON","HYDRAMON","PUPPETMON"],"Digimon kentang lapis pelindung tebal yang melontarkan hujan umbi peledak."],
    ["TANKDRAMON","TANKDRAMON","Tankdramon",4,0,"VIRUS","MECHA","RARE","mecha","tankdramon","STRIVER CANNON",192,58,36,46,["MACHINEDRAMON","HIANDROMON","MEGAGARGOMON"],"Naga tank tempur berat D-Brigade dengan meriam artileri jarak jauh mematikan."],
    ["POLARBEARMON","POLARBEARMON","PolarBearmon",4,0,"VACCINE","BEAST","RARE","beast_biped","polarbearmon","GLACIER CLAW",188,56,41,44,["SKADIMON","VIKEMON","METALGARURUMON"],"Beruang kutub raksasa berlapis es abadi yang menghancurkan lawan dengan cakar gletser!"],
    ["LOADERLIOMON","LOADERLIOMON","LoaderLiomon",4,0,"VACCINE","MECHA","RARE","mecha","loaderliomon","BORING STORM",186,57,41,44,["HEAVYLEOMON","MACHINEDRAMON","HIANDROMON"],"Singa alat berat bermesin bor raksasa yang sanggup menembus tambang Chrome Digizoid."],
    ["LAVOGARITAMON","LAVOGARITAMON","Lavogaritamon",4,0,"VIRUS","DRAGON","RARE","dragon_winged","lavogaritamon","WILD BLAST",182,58,42,40,["WARGREYMON","GALLANTMON","MACHINEDRAMON"],"Naga gunung berapi bersayap magma yang membakar langit dengan letusan lava!"],
    ["JAZARICHMON","JAZARICHMON","Jazarichmon",4,0,"DATA","MECHA","RARE","dragon_winged","jazarichmon","GENERATION LASER",184,59,46,41,["MACHINEDRAMON","WARGREYMON","IMPERIALDRAMON"],"Naga tempur supersonik lapis baja titanium dengan meriam laser orbital!"],
    ["FUMAMON","FUMAMON","Fumamon",4,0,"VIRUS","DARK","RARE","knight","fumamon","JAWBREAKER",174,57,51,37,["PIEDMON","SAKUYAMON","SLASHA_ANGEMON"],"Digimon ninja bayangan legendaris yang melenyapkan musuh dalam sekejap mata."],
    ["OBOROMON","OBOROMON","Oboromon",4,0,"VIRUS","DARK","RARE","knight","oboromon","NIGHTMARE SLASH",178,58,47,39,["PIEDMON","GALLANTMON","SLASHA_ANGEMON"],"Samurai hantu berapi biru yang mengayunkan pedang kutukan di bawah cahaya bulan."],
    ["HIPPOGRYPHONMON","HIPPOGRYPHONMON","Hippogryphonmon",4,0,"DATA","BIRD","RARE","bird","hippogryphonmon","HEAT BREATH",180,55,47,40,["PHOENIXMON","VALKYRIMON","HOLYDRAMON"],"Makhluk mitologi setengah elang dan singa penjaga kuil suci kuno di atas awan."],
    ["MARINBULLMON","MARINBULLMON","MarinBullmon",4,0,"DATA","AQUA","RARE","fish_sea","marinbullmon","ANCHOR CRUSHER",188,56,39,44,["METALSEADRAMON","VIKEMON","SKADIMON"],"Digimon pelaut tangguh yang mengayunkan jangkar baja raksasa di tengah badai laut."],

    // --- STAGE 5: MEGA ---
    ["WARGREYMON","WARGREYMON","WarGreymon",5,0,"VACCINE","DRAGON","LEGENDARY","knight","wargreymon","GAIA FORCE",265,82,56,60,["IMPERIALDRAMON_FM"],"Prajurit naga puncak berzirah Chrome Digizoid dan Dramon Killers!"],
    ["METALGARURUMON","METALGARURUMON","MetalGarurumon",5,0,"DATA","BEAST","LEGENDARY","wolf_quad","metalgarurumon","ICE WOLF CLAW",260,79,64,58,["IMPERIALDRAMON_FM"],"Serigala cyborg supersonik bersenjata rudal beku mutlak!"],
    ["IMPERIALDRAMON","IMPERIALDRAMON","Imperialdramon DM",5,0,"FREE","DRAGON","LEGENDARY","dragon_winged","imperialdramon_dragonmode","MEGA DEATH",280,84,60,62,["IMPERIALDRAMON_FM"],"Naga kaisar purba raksasa yang sanggup menyelamatkan atau menghancurkan dunia!"],
    ["GALLANTMON","GALLANTMON","Gallantmon",5,0,"VIRUS","HOLY","LEGENDARY","knight","gallantmon","LIGHTNING JOUST",270,85,59,64,["IMPERIALDRAMON_FM"],"Royal Knight pembawa tombak Gram dan perisai Aegis yang sangat terhormat!"],
    ["SERAPHIMON","SERAPHIMON","Seraphimon",5,0,"VACCINE","HOLY","LEGENDARY","angel","seraphimon","SEVEN HEAVENS",285,80,58,66,["IMPERIALDRAMON_FM"],"Malaikat Agung tertinggi bersayap sepuluh emas pemimpin pasukan langit!"],
    ["PHOENIXMON","PHOENIXMON","Phoenixmon",5,0,"VACCINE","BIRD","EPIC","bird","phoenixmon","STARLIGHT EXPLOSION",268,80,66,56,["PHOENIXMON_X","GRACENOVAMON"],"Burung suci bersayap empat emas penguasa segala Digimon burung."],
    ["HERCULESKABUTERIMON","HERCULESKABUTERI","HerculesKabuterimon",5,0,"VACCINE","INSECT","EPIC","insect","herculeskabuterimon","GIGA BLASTER",276,83,57,65,["HERCULESKABUTERI_X","TYRANTKABUTERIMON"],"Raja serangga emas bertanduk ganda penembak petir raksasa!"],
    ["ROSEMON","ROSEMON","Rosemon",5,0,"DATA","PLANT","EPIC","fairy","rosemon","THORN WHIP",262,79,65,56,["ROSEMON_BM","ROSEMON_X"],"Ratu bunga mawar pemakai cambuk duri bercahaya dan permata Tiferet!"],
    ["VIKEMON","VIKEMON","Vikemon",5,0,"FREE","AQUA","EPIC","beast_biped","vikemon","ARCTIC BLIZZARD",288,82,54,68,["OMNIMON","NEPTUNEMON"],"Kaisar lautan es pemegang gada kembar Mjolnir penghancur gunung es!"],
    ["HOLYDRAMON","MAGNADRAMON","Magnadramon",5,0,"VACCINE","HOLY","LEGENDARY","serpent","magnadramon","APOCALYPSE",282,81,61,63,["HOLYDRAMON_X","FANGLONGMON"],"Naga suci merah muda salah satu Empat Naga Agung Dunia Digital!"],
    ["VALKYRIMON","VALKYRIMON","Valkyrimon",5,0,"FREE","BIRD","EPIC","knight","valkyrimon","FENRIR SWORD",268,82,67,58,["SERAPHIMON","ALPHAMON"],"Ksatria bersayap pembawa pedang es Fenrir dan elang emas Freyja!"],
    ["MEGAGARGOMON","MEGAGARGOMON","MegaGargomon",5,0,"VACCINE","MECHA","EPIC","mecha","megagargomon","MEGA BARRAGE",292,84,52,68,["OMNIMON","HEAVYLEOMON"],"Benteng tempur raksasa penuh meriam rudal berkekuatan gunung!"],
    ["SAKUYAMON","SAKUYAMON","Sakuyamon",5,0,"DATA","HOLY","EPIC","fairy","sakuyamon","AMETHYST MANDALA",268,81,66,59,["SAKUYAMON_X","KUZUHOMON"],"Pendeta rubah agung berzirah emas pemurni segala kegelapan."],
    ["MACHINEDRAMON","MACHINEDRAMON","Machinedramon",5,0,"VIRUS","MECHA","LEGENDARY","mecha","machinedramon","GIGA CANNON",295,88,52,70,["APOCALYMON"],"Salah satu Dark Masters! Naga mesin murni tersusun dari bagian cyborg terkuat!"],
    ["PIEDMON","PIEDMON","Piedmon",5,0,"VIRUS","DARK","LEGENDARY","demon","piedmon","TRUMP SWORD",265,87,66,56,["APOCALYMON"],"Pemimpin Dark Masters! Badut penyihir pemegang empat pedang sakti!"],
    ["PUPPETMON","PUPPETMON","Puppetmon",5,0,"VIRUS","PLANT","EPIC","golem","puppetmon","BULLET HAMMER",264,82,61,58,["APOCALYMON"],"Salah satu Dark Masters yang mengendalikan boneka dan palu peledak!"],
    ["METALSEADRAMON","METALSEADRAMON","MetalSeadramon",5,0,"DATA","AQUA","LEGENDARY","serpent","metalseadramon","RIVER OF POWER",278,85,60,64,["APOCALYMON"],"Salah satu Dark Masters berlapis Chrome Digizoid penguasa Samudra Net!"],
    ["DIABOROMON","DIABOROMON","Diaboromon",5,0,"UNKNOWN","MUTANT","LEGENDARY","demon","diablomon","WEB WRECKER",272,90,69,56,["ARMAGEDDEMON"],"Virus internet legendaris yang menggandakan diri dengan kecepatan gila!"],
    ["DURANDAMON","DURANDAMON","Durandamon",5,0,"VACCINE","MECHA","LEGENDARY","knight","durandamon","ZWEI GLANZ",280,91,66,62,["RAGNALOARDMON"],"Puncak evolusi Zubamon: pedang suci emas pemotong segala materi!"],
    ["BRYWELUDRAMON","BRYWELUDRAMON","BryweLudramon",5,0,"DATA","MECHA","LEGENDARY","dragon_winged","bryweludramon","BLAST FIREWALL",306,84,56,78,["RAGNALOARDMON"],"Puncak evolusi Ludomon: perisai api naga yang tak tertembus!"],
    ["HEAVYLEOMON","HEAVYLEOMON","HeavyLeomon",5,0,"VACCINE","MECHA","EPIC","mecha","heavyleomon","BARRAGE SWEEP",296,86,54,70,["CHAOSMON"],"Singa lapis baja tempur berat berkekuatan benteng baja!"],
    ["HYDRAMON","HYDRAMON","Hydramon",5,0,"VIRUS","PLANT","EPIC","serpent","hydramon","CORRUPT FRUIT",286,86,58,64,["BLOOMLORDMON"],"Naga tumbuhan berkepala banyak penguasa hutan purba!"],
    ["HIANDROMON","HIANDROMON","HiAndromon",5,0,"VACCINE","MECHA","EPIC","mecha","hiandromon","ATOMIC RAY",284,84,60,67,["CRANIAMON"],"Evolusi sempurna Andromon berlapis Chrome Digizoid hitam!"],
    ["SLASHA_ANGEMON","SLASHANGEMON","SlashAngemon",5,0,"VACCINE","HOLY","EPIC","angel","slashangemon","HEAVEN RIPPER",274,89,68,60,["SERAPHIMON"],"Malaikat pedang bersayap pisau baja pemotong pasukan virus!"],
    ["JIJIMON","JIJIMON","Jijimon",5,0,"VACCINE","ANCIENT","LEGENDARY","golem","jijimon","HUNG ON DEATH",282,80,56,66,["ARMAGEDDEMON"],"Tetua bijak Dunia Digital berjenggot putih panjang dengan kekuatan tongkat tak terduga!"],
    ["SKADIMON","SKADIMON","Skadimon",5,0,"VACCINE","BEAST","LEGENDARY","knight","skadimon","ABSOLUTE ZERO",286,86,62,64,["ARMAGEDDEMON"],"Dewi salju legendaris penguasa badai es abadi dengan cakar dan tombak gletser!"],

    // --- STAGE 6: ULTRA ---
    ["APOCALYMON","APOCALYMON","Apocalymon",6,0,"UNKNOWN","COSMIC","MYTHIC","cosmic_titan","apocalymon","DARKNESS ZONE",360,108,72,76,[],"Entitas kegelapan puncak yang lahir dari data Digimon yang gagal berevolusi!"],
    ["IMPERIALDRAMON_FM","IMPERIALDRA FM","Imperialdramon FM",6,0,"FREE","DRAGON","MYTHIC","knight","imperialdramon_fightermode","POSITRON LASER",355,110,78,74,[],"Fighter Mode! Wujud tempur humanoid Imperialdramon pembawa Positron Laser!"],
    ["ARMAGEDDEMON","ARMAGEDDEMON","Armageddemon",6,0,"UNKNOWN","DARK","MYTHIC","cosmic_titan","armageddemon","DESTINY DESTROYER",382,118,74,84,[],"Raksasa mutan yang lahir dari jutaan salinan Diaboromon!"]
  ];

  // ==========================================================================
  // 2. CATALOG STORAGE & INDEXES
  // ==========================================================================
  const DB = {};
  const LIST = [];
  const USED_NAMES = new Set();

  function addEntry(entry) {
    if (DB[entry.id]) return false;
    const normName = entry.fullName.toUpperCase();
    if (USED_NAMES.has(normName)) return false;
    USED_NAMES.add(normName);
    entry.dexNo = LIST.length + 1;
    DB[entry.id] = entry;
    LIST.push(entry);
    return true;
  }

  CANON_SPECS.forEach((s) => {
    const [id, name, fullName, stage, isArmor, attr, family, rarity, archetype, spriteKey, skill, hp, atk, spd, def, evolvesTo, lore] = s;
    const famObj = FAMILIES[family] || FAMILIES.DRAGON;
    const seed = hashStr(id);
    const pal = famObj.palettes[seed % famObj.palettes.length];
    addEntry({
      id,
      name: name.toUpperCase().slice(0, 15),
      fullName,
      stage,
      isArmor: Boolean(isArmor),
      stageName: isArmor ? 'ARMOR' : STAGE_INFO[stage].name,
      attr,
      family,
      element: famObj.element,
      rarity,
      category: isArmor ? 'ARMOR' : (stage === 6 ? 'JOGRESS' : 'CANON'),
      archetype,
      spriteKey: spriteKey || null,
      seed,
      palette: pal,
      hp, atk, spd, def,
      skill: skill.toUpperCase(),
      evolvesTo: Array.isArray(evolvesTo) ? evolvesTo.slice() : [],
      evolvesFrom: [],
      lore
    });
  });

  // ==========================================================================
  // 3. NORMALIZE EVOLUTION GRAPH & BUILD FAST INDEXES
  // ==========================================================================
  const BY_STAGE = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  const BY_FAMILY = {};
  const BY_RARITY = {};
  const BY_CATEGORY = {};
  FAMILY_KEYS.forEach(k => BY_FAMILY[k] = []);
  Object.keys(RARITIES).forEach(k => BY_RARITY[k] = []);

  LIST.forEach((d) => {
    d.evolvesTo = (d.evolvesTo || []).filter(tid => Boolean(DB[tid]));
    if (!BY_STAGE[d.stage]) BY_STAGE[d.stage] = [];
    BY_STAGE[d.stage].push(d);
    if (BY_FAMILY[d.family]) BY_FAMILY[d.family].push(d);
    if (BY_RARITY[d.rarity]) BY_RARITY[d.rarity].push(d);
    if (!BY_CATEGORY[d.category]) BY_CATEGORY[d.category] = [];
    BY_CATEGORY[d.category].push(d);
  });

  // Ensure every stage 1..4 Digimon has at least 2 valid sprite-verified evolution targets!
  LIST.forEach((d) => {
    if (d.stage >= 1 && d.stage <= 4 && d.evolvesTo.length === 0) {
      const nextStage = d.stage + 1;
      const sameFamNext = BY_STAGE[nextStage].filter(c => c.family === d.family && !c.isArmor);
      const pool = sameFamNext.length > 0 ? sameFamNext : BY_STAGE[nextStage];
      if (pool.length > 0) {
        const pick1 = pool[d.seed % pool.length];
        const pick2 = pool[(d.seed + 7) % pool.length];
        d.evolvesTo.push(pick1.id);
        if (pick2 && pick2.id !== pick1.id) d.evolvesTo.push(pick2.id);
      }
    }
  });

  // Populate reverse evolvesFrom links cleanly
  LIST.forEach((d) => {
    d.evolvesTo.forEach((tid) => {
      const target = DB[tid];
      if (target && !target.evolvesFrom.includes(d.id)) {
        target.evolvesFrom.push(d.id);
      }
    });
  });

  // ==========================================================================
  // 4. ICONIC CANON JOGRESS RECIPES + UNIVERSAL DETERMINISTIC FUSION MATRIX
  // ==========================================================================
  const CANON_JOGRESS = [
    ['EXVEEMON', 'STINGMON', 'PAILDRAMON'],
    ['STINGMON', 'EXVEEMON', 'DINOBEEMON'],
    ['AQUILAMON', 'GATOMON', 'SILPHYMON'],
    ['ANKYLOMON', 'ANGEMON', 'SHAKKOUMON'],
    ['PAILDRAMON', 'DINOBEEMON', 'IMPERIALDRAMON'],
    ['IMPERIALDRAMON', 'WARGREYMON', 'IMPERIALDRAMON_FM'],
    ['IMPERIALDRAMON', 'SERAPHIMON', 'IMPERIALDRAMON_FM'],
    ['WARGREYMON', 'METALGARURUMON', 'IMPERIALDRAMON_FM'],
    ['DIABOROMON', 'INFERMON', 'ARMAGEDDEMON'],
    ['DIABOROMON', 'APOCALYMON', 'ARMAGEDDEMON'],
    ['DURANDAMON', 'BRYWELUDRAMON', 'ARMAGEDDEMON'],
    ['PIEDMON', 'MACHINEDRAMON', 'APOCALYMON'],
    ['METALSEADRAMON', 'PUPPETMON', 'APOCALYMON'],
    ['ANGEWOMON', 'MAGNAANGEMON', 'SERAPHIMON'],
    ['MYOTISMON', 'LADYDEVIMON', 'PIEDMON'],
    ['GARUDAMON', 'SILPHYMON', 'VALKYRIMON'],
    ['ZUDOMON', 'SHAKKOUMON', 'VIKEMON'],
    ['WARGROWLMON', 'KNIGHTMON', 'GALLANTMON']
  ];

  function resolveJogress(idA, idB) {
    const a = DB[idA];
    const b = DB[idB];
    if (!a || !b) return null;

    // 1A. Prioritaskan urutan persis (misal ExVeemon+Stingmon=Paildramon, Stingmon+ExVeemon=Dinobeemon)
    for (let i = 0; i < CANON_JOGRESS.length; i++) {
      const [r1, r2, res] = CANON_JOGRESS[i];
      if (r1 === idA && r2 === idB && DB[res]) {
        return { result: DB[res], isCanonRecipe: true };
      }
    }
    // 1B. Cek urutan terbalik untuk resep simetris
    for (let i = 0; i < CANON_JOGRESS.length; i++) {
      const [r1, r2, res] = CANON_JOGRESS[i];
      if (r1 === idB && r2 === idA && DB[res]) {
        return { result: DB[res], isCanonRecipe: true };
      }
    }

    const targetStage = Math.min(6, Math.max(a.stage, b.stage) + 1);
    const pairKey = [idA, idB].sort().join('+');
    const h = hashStr('JOGRESS_' + pairKey);
    const stagePool = BY_STAGE[targetStage] && BY_STAGE[targetStage].length > 0 ? BY_STAGE[targetStage] : BY_STAGE[5];
    const pool = stagePool.filter(d => d.family === a.family || d.family === b.family);
    const finalPool = pool.length > 0 ? pool : stagePool;
    const chosen = finalPool[h % finalPool.length];
    return { result: chosen, isCanonRecipe: false };
  }

  // ==========================================================================
  // 5. SMART BRANCHING EVOLUTION, WILD ENCOUNTER & GACHA HELPERS
  // ==========================================================================
  function determineNextEvolution(pet, ctx) {
    const isNight = Boolean(ctx && ctx.isNight);
    const weather = (ctx && ctx.weather) || 'SUNNY';
    const winRate = pet.battles > 0 ? (pet.wins / pet.battles) * 100 : 100;
    const bondLv = pet.bondLevel || 1;

    if (pet.stage === 0) {
      if (pet.eggType === 'BOSS' && pet.bossHatchId && DB[pet.bossHatchId]) return pet.bossHatchId;
      const eggCfg = EGG_TYPES[pet.eggType] || EGG_TYPES.PYRO;
      const starters = eggCfg.starters.filter(id => DB[id]);
      if (starters.length > 0) {
        if (pet.eggType === 'PYRO' && !isNight && !pet.eggSeed) return 'KOROMON';
        if (pet.eggType === 'AQUA' && !isNight && !pet.eggSeed) return 'TSUNOMON';
        if (pet.eggType === 'MECHA' && !isNight && !pet.eggSeed) return 'MOTIMON';
        const idx = Math.abs(pet.eggSeed || 0) % starters.length;
        return starters[idx];
      }
      return 'KOROMON';
    }

    const cur = DB[pet.speciesId];
    if (!cur || !cur.evolvesTo || cur.evolvesTo.length === 0) return null;

    if (pet.stage === 2 && pet.careMistakes >= 4 && pet.trainCount < 2 && DB.NUMEMON) {
      return 'NUMEMON';
    }

    const candidates = cur.evolvesTo.map(id => DB[id]).filter(Boolean);
    if (candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0].id;

    let best = candidates[0];
    let bestScore = -999;
    candidates.forEach((cand, idx) => {
      let score = 10 - idx;
      if (isNight && (cand.attr === 'VIRUS' || cand.family === 'DARK' || cand.family === 'COSMIC')) score += 14;
      if (!isNight && (cand.attr === 'VACCINE' || cand.family === 'HOLY' || cand.family === 'DRAGON')) score += 10;
      if (pet.trainCount >= 3 && (cand.rarity === 'RARE' || cand.rarity === 'EPIC' || cand.rarity === 'LEGENDARY')) score += 12;
      if (bondLv >= 3 && (cand.rarity === 'LEGENDARY' || cand.rarity === 'MYTHIC' || cand.category === 'JOGRESS')) score += 18;
      if (winRate >= 70 && cand.atk >= 50) score += 8;
      if (weather === 'METEOR' && (cand.family === 'COSMIC' || cand.family === 'HOLY')) score += 15;
      if (weather === 'DATA_STORM' && (cand.family === 'MECHA' || cand.rarity === 'LEGENDARY')) score += 16;
      if (weather === 'RAIN' && (cand.family === 'AQUA' || cand.family === 'PLANT')) score += 12;
      if (cand.isArmor) score -= 25;
      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    });
    return best.id;
  }

  // Overclock / X-Program Evolution -> jumps to a rare/legendary sprite-verified form of higher stage!
  function findXAntibodyForm(speciesId) {
    if (!speciesId || !DB[speciesId]) return null;
    const cur = DB[speciesId];
    // 1. If already has rare/legendary/mythic direct evolution, prefer highest rarity target
    const direct = (cur.evolvesTo || []).map(id => DB[id]).filter(Boolean);
    const rareOrder = { MYTHIC: 6, LEGENDARY: 5, EPIC: 4, RARE: 3, UNCOMMON: 2, COMMON: 1 };
    if (direct.length > 0) {
      direct.sort((a, b) => (rareOrder[b.rarity] || 0) - (rareOrder[a.rarity] || 0));
      return direct[0];
    }
    // 2. Otherwise pick a high-stage Legendary/Mythic of same family (or Ultra Stage 6)
    const targetStage = Math.min(6, Math.max(4, cur.stage + 1));
    const sameFam = LIST.filter(d => d.id !== cur.id && d.family === cur.family && d.stage >= targetStage);
    const pool = sameFam.length > 0 ? sameFam : (BY_STAGE[6].length > 0 ? BY_STAGE[6] : BY_STAGE[5]);
    if (!pool || pool.length === 0) return null;
    return pool[cur.seed % pool.length];
  }

  function pickWildForBiome(areaIndex, weather, playerStage) {
    const biome = BIOMES[Math.min(BIOMES.length - 1, Math.max(0, areaIndex - 1))];
    const [minS, maxS] = biome.stageRange;
    const pool = LIST.filter(d =>
      d.stage >= minS && d.stage <= Math.min(6, maxS + (weather === 'DATA_STORM' ? 1 : 0)) &&
      biome.families.includes(d.family)
    );
    const finalPool = pool.length > 0 ? pool : BY_STAGE[Math.min(5, Math.max(1, playerStage))];
    const rarityBoost = (weather === 'DATA_STORM' || weather === 'METEOR') ? 1.8 : 1.0;
    const picked = weightedRandomPick(finalPool, (d) => {
      const r = RARITIES[d.rarity] || RARITIES.COMMON;
      return d.rarity === 'COMMON' ? r.weight : r.weight * rarityBoost;
    });
    return picked || finalPool[0];
  }

  function weightedRandomPick(items, weightFn) {
    if (!items || items.length === 0) return null;
    let total = 0;
    for (let i = 0; i < items.length; i++) total += Math.max(0.05, weightFn(items[i]));
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
      r -= Math.max(0.05, weightFn(items[i]));
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  function rollGachaDigimon(bannerType = 'STANDARD') {
    let pool = LIST;
    if (bannerType === 'X_BANNER') {
      pool = LIST.filter(d => d.rarity === 'EPIC' || d.rarity === 'LEGENDARY' || d.rarity === 'MYTHIC');
    } else if (bannerType === 'LEGEND_BANNER') {
      pool = LIST.filter(d => d.stage >= 3 && (d.rarity === 'RARE' || d.rarity === 'EPIC' || d.rarity === 'LEGENDARY' || d.rarity === 'MYTHIC'));
    } else if (bannerType === 'CANON_BANNER') {
      pool = LIST.filter(d => d.category === 'CANON' || d.category === 'ARMOR' || d.category === 'JOGRESS');
    }
    if (!pool || pool.length === 0) pool = LIST;
    return weightedRandomPick(pool, (d) => {
      const w = (RARITIES[d.rarity] || RARITIES.COMMON).weight;
      return bannerType === 'LEGEND_BANNER' ? Math.pow(w, 0.72) : w;
    });
  }

  function pickFromBarcodeHash(codeStr) {
    const h = hashStr(String(codeStr || '').toUpperCase().trim());
    return LIST[h % LIST.length];
  }

  const exported = {
    TOTAL_COUNT: LIST.length,
    FAMILIES,
    FAMILY_KEYS,
    RARITIES,
    STAGE_INFO,
    DIGI_MENTALS,
    EGG_TYPES,
    BIOMES,
    DB,
    LIST,
    BY_STAGE,
    BY_FAMILY,
    BY_RARITY,
    BY_CATEGORY,
    CANON_JOGRESS,
    hashStr,
    resolveJogress,
    determineNextEvolution,
    findXAntibodyForm,
    pickWildForBiome,
    rollGachaDigimon,
    pickFromBarcodeHash
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.DIGI_CATALOG = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
