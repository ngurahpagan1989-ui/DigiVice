/**
 * ============================================================================
 * DIGI-PULSE D3 ULTIMATE — 2,048 DIGIMON ENCYCLOPEDIA & WORLD CATALOG
 * ============================================================================
 * Menyediakan 2.048 Digimon unik (Canon Ikonik, 12 Keluarga Garis Evolusi,
 * Varian X-Antibody, Shadow/Black, Elemental Subspecies, Armor & Jogress Ultra)
 * lengkap dengan pohon evolusi bercabang, resep Jogress DNA, dan 12 Zona Dunia Digital.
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

  function makeRng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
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
    COURAGE:    { id: 'COURAGE',    name: 'Digi-Mental Courage',    icon: '☀️', color: 'orange', armorTargets: ['FLAMEDRAMON','ALLOMON','SHADRAMON','LYNXMON'], desc: 'Armor Evolve Rookie menjadi ksatria api!' },
    FRIENDSHIP: { id: 'FRIENDSHIP', name: 'Digi-Mental Friendship', icon: '⚡', color: 'sky',    armorTargets: ['RAIDRAMON','LIGHDRAMON','RINKMON','BULLMON'], desc: 'Armor Evolve Rookie menjadi pelari petir!' },
    LOVE:       { id: 'LOVE',       name: 'Digi-Mental Love',       icon: '❤️', color: 'rose',   armorTargets: ['HALSEMON','OWLMON','SWANMON','SETHMON'], desc: 'Armor Evolve Rookie menjadi penguasa langit!' },
    KNOWLEDGE:  { id: 'KNOWLEDGE',  name: 'Digi-Mental Knowledge',  icon: '📚', color: 'purple', armorTargets: ['DIGMON','HONEYBEEMON','MOTHMON','BUTTERFLYMON'], desc: 'Armor Evolve Rookie menjadi penggali & serangga!' },
    HOPE:       { id: 'HOPE',       name: 'Digi-Mental Hope',       icon: '🌟', color: 'amber',  armorTargets: ['PEGASUSMON','SAGITTARIMON','MOOSEMON','BULLMON'], desc: 'Armor Evolve Rookie menjadi penjaga harapan!' },
    LIGHT:      { id: 'LIGHT',      name: 'Digi-Mental Light',      icon: '✨', color: 'yellow', armorTargets: ['NEFERTIMON','GARGOYLEMON','QUARTZMON_A','PEACOCKMON'], desc: 'Armor Evolve Rookie menjadi penjaga cahaya!' },
    MIRACLE:    { id: 'MIRACLE',    name: 'Digi-Mental Miracle',    icon: '👑', color: 'gold',   armorTargets: ['MAGNAMON','RAPIDMON_ARMOR'], desc: 'Armor Keajaiban Emas atau Evolusi Instan +1 Stage!' },
    X_PROGRAM:  { id: 'X_PROGRAM',  name: 'X-Antibody Serum',       icon: '🧬', color: 'cyan',   armorTargets: [], desc: 'Membangkitkan wujud X-Antibody pada Digimon aktif!' }
  };

  const EGG_TYPES = {
    PYRO:    { id: 'PYRO',    name: 'Pyro-Dragon Egg',    icon: '🔥', family: 'DRAGON',  color: 'orange', starters: ['KOROMON','GIGIMON','BABYDMON'], desc: 'Jalur Naga Api • ATK Tinggi' },
    AQUA:    { id: 'AQUA',    name: 'Aqua-Beast Egg',     icon: '💧', family: 'BEAST',   color: 'sky',    starters: ['TSUNOMON','BUKAMON','DEMIVEEMON'], desc: 'Jalur Binatang & Samudra • SPD & HP' },
    MECHA:   { id: 'MECHA',   name: 'Mecha-Spirit Egg',   icon: '⚡', family: 'HOLY',    color: 'purple', starters: ['MOTIMON','TOKOMON','KAPURIMON'], desc: 'Jalur Malaikat, Serangga & Mecha' },
    FLORA:   { id: 'FLORA',   name: 'Verdant Flora Egg',  icon: '🌿', family: 'PLANT',   color: 'emerald',starters: ['TANEMON','YOKOMON','MINOMON'], desc: 'Jalur Rimba & Langit • Pemulihan Tinggi' },
    SHADOW:  { id: 'SHADOW',  name: 'Eclipse Dark Egg',   icon: '🌙', family: 'DARK',    color: 'violet', starters: ['PAGUMON','YAAMON','TSUMEMON'], desc: 'Jalur Kegelapan & Virus • Crit Mematikan' },
    ANCIENT: { id: 'ANCIENT', name: 'Relic Ancient Egg',  icon: '🗿', family: 'ANCIENT', color: 'amber',  starters: ['DORIMON','UPAMON','POROMON'], desc: 'Jalur Purba & Armor • DEF Tebal' },
    X_EGG:   { id: 'X_EGG',   name: 'X-Antibody Egg',     icon: '🧬', family: 'MECHA',   color: 'cyan',   starters: ['DORIMON','WANYAMON','KOKOMON'], desc: 'Digitama Langka Berenergi X-Antibody!' },
    COSMIC:  { id: 'COSMIC',  name: 'Astral Cosmic Egg',  icon: '🌌', family: 'COSMIC',  color: 'indigo', starters: ['SUNMON','MOONMON','CALUMON'], desc: 'Digitama Kosmik • Jalur Legendaris!' },
    BOSS:    { id: 'BOSS',    name: 'Boss Core Digitama', icon: '👑', family: 'DRAGON',  color: 'rose',   starters: ['KOROMON'], desc: 'Digitama Khusus Hasil Data Boss!' }
  };

  const BIOMES = [
    { area: 1,  id: 'FILE_ISLAND',   name: 'FILE ISLAND',   label: 'Pulau File',       icon: '🌴', sky: ['#38bdf8','#bae6fd'], ground: '#4ade80', groundDark: '#166534', stepsNeeded: 8,  families: ['DRAGON','BEAST','PLANT','BIRD'],   stageRange: [1,2], bossId: 'TYRANNOMON',     bossName: 'DARK TYRANNO',  bitsReward: 140 },
    { area: 2,  id: 'SERVER_DESERT', name: 'SERVER DESERT', label: 'Gurun Server',     icon: '🏜️', sky: ['#fb923c','#fef08a'], ground: '#eab308', groundDark: '#854d0e', stepsNeeded: 10, families: ['DRAGON','INSECT','ANCIENT'],       stageRange: [2,3], bossId: 'DEVIMON',        bossName: 'DEVIMON LORD',  bitsReward: 220 },
    { area: 3,  id: 'ABYSS_OCEAN',   name: 'ABYSS OCEAN',   label: 'Samudra Abyss',    icon: '🌊', sky: ['#0284c7','#67e8f9'], ground: '#06b6d4', groundDark: '#164e63', stepsNeeded: 12, families: ['AQUA','MUTANT','BEAST'],           stageRange: [2,3], bossId: 'MEGASEADRAMON',  bossName: 'ABYSS LEVIATH', bitsReward: 300 },
    { area: 4,  id: 'WIND_CANYON',   name: 'WIND CANYON',   label: 'Ngarai Angin',     icon: '🌪️', sky: ['#60a5fa','#e0f2fe'], ground: '#a3e635', groundDark: '#3f6212', stepsNeeded: 12, families: ['BIRD','HOLY','DRAGON'],            stageRange: [2,3], bossId: 'GARUDAMON',      bossName: 'SKY GARUDA',    bitsReward: 360 },
    { area: 5,  id: 'CYBER_CITY',    name: 'CYBER CITY',    label: 'Metropolis Siber', icon: '🏙️', sky: ['#1e1b4b','#312e81'], ground: '#38bdf8', groundDark: '#0f172a', stepsNeeded: 14, families: ['MECHA','MUTANT','INSECT'],         stageRange: [3,4], bossId: 'ANDROMON',       bossName: 'CYBER GUARD',   bitsReward: 440 },
    { area: 6,  id: 'FROST_GLACIER', name: 'FROST GLACIER', label: 'Gletser Es',       icon: '❄️', sky: ['#7dd3fc','#f0f9ff'], ground: '#e0f2fe', groundDark: '#0369a1', stepsNeeded: 14, families: ['BEAST','AQUA','ANCIENT'],          stageRange: [3,4], bossId: 'WEREGARURUMON',  bossName: 'FROST ALPHA',   bitsReward: 500 },
    { area: 7,  id: 'MAGMA_CORE',    name: 'MAGMA CORE',    label: 'Inti Magma',       icon: '🌋', sky: ['#7f1d1d','#f97316'], ground: '#dc2626', groundDark: '#450a0a', stepsNeeded: 15, families: ['DRAGON','DARK','ANCIENT'],         stageRange: [3,4], bossId: 'SKULLGREYMON',   bossName: 'MAGMA SKULL',   bitsReward: 580 },
    { area: 8,  id: 'VENOM_JUNGLE',  name: 'VENOM JUNGLE',  label: 'Hutan Beracun',    icon: '🍄', sky: ['#14532d','#4d7c0f'], ground: '#84cc16', groundDark: '#1a2e05', stepsNeeded: 15, families: ['PLANT','INSECT','MUTANT'],         stageRange: [3,4], bossId: 'LILLYMON',       bossName: 'TOXIC QUEEN',   bitsReward: 640 },
    { area: 9,  id: 'DARK_AREA',     name: 'DARK AREA',     label: 'Zona Gelap',       icon: '🕳️', sky: ['#090d16','#3b0764'], ground: '#7e22ce', groundDark: '#1e1b4b', stepsNeeded: 16, families: ['DARK','MUTANT','DRAGON'],          stageRange: [4,5], bossId: 'BEELZEMON',      bossName: 'DARK OVERLORD', bitsReward: 780 },
    { area: 10, id: 'CELESTIAL_SKY', name: 'CELESTIAL SKY', label: 'Menara Langit',    icon: '⛅', sky: ['#fde047','#fef9c3'], ground: '#f8fafc', groundDark: '#ca8a04', stepsNeeded: 18, families: ['HOLY','BIRD','COSMIC'],            stageRange: [4,5], bossId: 'SERAPHIMON',     bossName: 'ARCH SERAPH',   bitsReward: 920 },
    { area: 11, id: 'ANCIENT_RUINS', name: 'ANCIENT RUINS', label: 'Reruntuhan Purba', icon: '🏛️', sky: ['#92400e','#fcd34d'], ground: '#d97706', groundDark: '#451a03', stepsNeeded: 18, families: ['ANCIENT','MECHA','DRAGON','HOLY'], stageRange: [4,5], bossId: 'ALPHAMON',       bossName: 'ROYAL KNIGHT',  bitsReward: 1100 },
    { area: 12, id: 'QUANTUM_NEXUS', name: 'QUANTUM NEXUS', label: 'Nexus Kuantum',    icon: '🌌', sky: ['#0f172a','#4338ca'], ground: '#6366f1', groundDark: '#1e1b4b', stepsNeeded: 20, families: FAMILY_KEYS,                         stageRange: [5,6], bossId: 'OMNIMON',        bossName: 'OMEGA GUARDIAN',bitsReward: 1500 }
  ];

  // ==========================================================================
  // 1. CURATED CANON ROSTER (~240+ ICONIC DIGIMON WITH REAL LINEAGES)
  // Format: [id, displayName, fullName, stage, isArmor, attr, family, rarity, archetype, spriteKey, skill, hp, atk, spd, def, evolvesTo, lore]
  // ==========================================================================
  const CANON_SPECS = [
    // --- STAGE 1: BABY / IN-TRAINING ---
    ['KOROMON','KOROMON','Koromon',1,0,'DATA','DRAGON','COMMON','baby_round','koromon','BUBBLE BLOW',28,8,7,6,['AGUMON','GUILMON','BLACKAGUMON','TOYAGUMON'],'Digimon bayi merah muda bertelinga panjang yang ceria dan suka melompat.'],
    ['TSUNOMON','TSUNOMON','Tsunomon',1,0,'DATA','BEAST','COMMON','baby_spiky','tsunomon','BUBBLE HORN',30,7,9,6,['GABUMON','VEEMON','GAOMON','ELECMON'],'Digimon kecil berbulu lembut dengan tanduk keras di atas kepalanya.'],
    ['MOTIMON','MOTIMON','Motimon',1,0,'DATA','INSECT','COMMON','baby_blob','motimon','ELASTIC BUBBLE',32,7,8,7,['TENTOMON','PATAMON','HAGURUMON','FANBEEMON'],'Digimon kenyal seperti mochi yang cerdas dan suka menganalisis data.'],
    ['TOKOMON','TOKOMON','Tokomon',1,0,'DATA','HOLY','COMMON','baby_round',null,'BUBBLE BITE',29,8,9,6,['PATAMON','SALAMON','LUCEMON','FALCOMON'],'Digimon imut berkaki kecil yang menyembunyikan taring tajam saat marah.'],
    ['YOKOMON','YOKOMON','Yokomon',1,0,'DATA','BIRD','COMMON','baby_round',null,'PETAL BUBBLE',28,7,10,6,['BIYOMON','HAWKMON','PENGUINMON','PTEROMON'],'Digimon kuncup bunga yang melayang ringan mengikuti hembusan angin.'],
    ['TANEMON','TANEMON','Tanemon',1,0,'DATA','PLANT','COMMON','baby_blob',null,'SPROUT POP',31,7,8,7,['PALMON','LALAMON','FLORAMON','MUSHROOMON'],'Digimon tunas hijau yang senang berjemur di bawah sinar matahari digital.'],
    ['BUKAMON','BUKAMON','Bukamon',1,0,'DATA','AQUA','COMMON','baby_blob',null,'FOAM JET',30,8,9,6,['GOMAMON','BETAMON','CRABMON','SYAKOMON'],'Digimon laut kecil yang meluncur lincah seperti anjing laut mini.'],
    ['DEMIVEEMON','DEMIVEEMON','DemiVeemon',1,0,'FREE','DRAGON','UNCOMMON','baby_round',null,'HOP ATTACK',32,9,10,7,['VEEMON','DRACOMON','MONODRAMON','SHOUTMON'],'Digimon naga biru mungil penuh semangat yang gemar makan buah digital.'],
    ['MINOMON','MINOMON','Minomon',1,0,'FREE','INSECT','COMMON','baby_blob',null,'PINECONE',33,7,7,9,['WORMMON','KUNEMON','TENTOMON','FANBEEMON'],'Digimon kepompong kecil yang pendiam namun menyimpan potensi kuat.'],
    ['POROMON','POROMON','Poromon',1,0,'FREE','BIRD','COMMON','baby_round',null,'BABY BREEZE',28,8,11,6,['HAWKMON','BIYOMON','FALCOMON','PTEROMON'],'Digimon burung bulat berjambul bulu yang sangat cepat terbang.'],
    ['UPAMON','UPAMON','Upamon',1,0,'FREE','ANCIENT','COMMON','baby_spiky',null,'SHOCK SHOUT',34,8,7,9,['ARMADILLOMON','KAMEMON','KOTEMON','LUDOMON'],'Digimon amfibi kecil berperisai tipis yang tangguh menghadapi guncangan.'],
    ['GIGIMON','GIGIMON','Gigimon',1,0,'VIRUS','DRAGON','UNCOMMON','baby_spiky',null,'HOT BITE',31,10,9,6,['GUILMON','AGUMON','GAMMAMON','GUMDRAMON'],'Digimon naga merah garang yang selalu bersemangat untuk bertarung.'],
    ['GUMMYMON','GUMMYMON','Gummymon',1,0,'DATA','BEAST','COMMON','baby_round',null,'DOUBLE BUBBLE',30,8,10,7,['TERRIERMON','LOPMON','PULSEMOM','BEARMON'],'Digimon hijau ceria bertelinga panjang yang ramah terhadap Tamer.'],
    ['VIXIMON','VIXIMON','Viximon',1,0,'DATA','BEAST','UNCOMMON','baby_spiky',null,'KILLING STONE',29,9,11,6,['RENAMON','LOOGAMON','LABRAMON','KUDAMON'],'Digimon rubah mini misterius yang lebih aktif saat bulan purnama.'],
    ['YAAMON','YAAMON','Yaamon',1,0,'VIRUS','DARK','UNCOMMON','baby_spiky',null,'PAINT SPLASH',28,10,10,5,['IMPMON','DEMIDEVIMON','GHOSTMON','TSUKAIMON'],'Digimon nakal berwarna ungu yang suka mengejutkan Digimon lain.'],
    ['PAGUMON','PAGUMON','Pagumon',1,0,'VIRUS','DARK','COMMON','baby_blob',null,'POISON BUBBLE',29,9,8,6,['DEMIDEVIMON','GAZIMON','GOBLIMON','GIZAMON'],'Digimon jahil yang sering bersembunyi di bayangan dan gua gelap.'],
    ['TSUMEMON','TSUMEMON','Tsumemon',1,0,'UNKNOWN','MUTANT','RARE','baby_spiky',null,'NAIL SCRATCH',30,11,10,6,['KERAMON','HAGURUMON','IMPMON','GHOSTMON'],'Digimon mutan bermata satu yang memakan paket data jaringan.'],
    ['DORIMON','DORIMON','Dorimon',1,0,'DATA','ANCIENT','RARE','baby_spiky',null,'METAL DROP',35,10,9,8,['DORUMON','RYUDAMON','ZUBAMON','HACKMON'],'Digimon purba berpermata merah di dahi dengan gen X-Antibody alami.'],
    ['KAPURIMON','KAPURIMON','Kapurimon',1,0,'DATA','MECHA','UNCOMMON','baby_spiky',null,'HOWLING WAVE',34,9,8,9,['HAGURUMON','KOTEMON','ZUBAMON','LUDOMON'],'Digimon berhelm baja kecil yang mampu mendeteksi gelombang elektromagnetik.'],
    ['WANYAMON','WANYAMON','Wanyamon',1,0,'DATA','BEAST','COMMON','baby_round',null,'SMILE FANG',31,9,10,7,['GAOMON','BEARMON','LABRAMON','HERISSMON'],'Digimon kucing-anjing biru menggemaskan yang sangat setia pada partnernya.'],
    ['SUNMON','SUNMON','Sunmon',1,0,'DATA','COSMIC','RARE','baby_round',null,'STARLIGHT',32,11,10,7,['CORONAMON','AGUMON','PATAMON','HACKMON'],'Digimon bara matahari mungil yang memancarkan kehangatan fajar.'],
    ['MOONMON','MOONMON','Moonmon',1,0,'DATA','COSMIC','RARE','baby_blob',null,'LUNAR DROP',32,10,11,8,['LUNAMON','GABUMON','RENAMON','BLUCOMON'],'Digimon tetesan cahaya bulan yang tenang dan menyimpan kekuatan bintang.'],
    ['CALUMON','CALUMON','Calumon',1,0,'FREE','HOLY','EPIC','baby_round',null,'SHINING EVO',38,10,12,10,['PATAMON','SALAMON','LUCEMON','TERRIERMON'],'Digimon suci pembawa cahaya evolusi yang penuh rasa ingin tahu!'],
    ['BABYDMON','BABYDMON','Babydmon',1,0,'DATA','DRAGON','UNCOMMON','baby_spiky',null,'HOT GAS',33,10,9,7,['DRACOMON','BLUCOMON','GAMMAMON','VEEMON'],'Bayi naga purba yang kelak dapat tumbuh menjadi naga raksasa legendaris.'],
    ['KOKOMON','KOKOMON','Kokomon',1,0,'VIRUS','BEAST','UNCOMMON','baby_round',null,'CHOCO BUBBLE',31,9,9,7,['LOPMON','TERRIERMON','PSYCHEMON','GAZIMON'],'Kembaran cokelat Gummymon yang pendiam namun sangat menyayangi teman.'],

    // --- STAGE 2: ROOKIE ---
    ['AGUMON','AGUMON','Agumon',2,0,'VACCINE','DRAGON','COMMON','dino','agumon','PEPPER BREATH',55,16,12,12,['GREYMON','TYRANNOMON','GEOGREYMON','NUMEMON'],'Digimon reptil pemberani yang menembakkan bola api panas dari mulutnya.'],
    ['GUILMON','GUILMON','Guilmon',2,0,'VIRUS','DRAGON','UNCOMMON','dino','guilmon','PYRO SPHERE',54,19,13,11,['GROWLMON','DEVIMON','TYRANNOMON','DARKTYRANNOMON'],'Digimon naga merah bertanda Digital Hazard yang sangat kuat dan polos.'],
    ['GABUMON','GABUMON','Gabumon',2,0,'DATA','BEAST','COMMON','beast_biped','gabumon','BLUE BLASTER',58,14,16,13,['GARURUMON','GAOGAMON','FRIGIMON','NUMEMON'],'Digimon pemalu yang selalu mengenakan mantel bulu Garurumon.'],
    ['VEEMON','VEEMON','Veemon',2,0,'FREE','DRAGON','UNCOMMON','dino','veemon','VEE HEADBUTT',56,17,17,12,['EXVEEMON','VEEDRAMON','FLAMEDRAMON','RAIDRAMON'],'Digimon naga biru dari ras purba yang bisa melakukan Armor Evolution.'],
    ['PATAMON','PATAMON','Patamon',2,0,'DATA','HOLY','COMMON','fairy','patamon','BOOM BUBBLE',60,14,15,13,['ANGEMON','DEVIMON','UNIMON','PEGASUSMON'],'Digimon bertelinga sayap besar yang menyembunyikan kekuatan malaikat suci.'],
    ['TENTOMON','TENTOMON','Tentomon',2,0,'VACCINE','INSECT','COMMON','insect','tentomon','SUPER SHOCKER',62,15,14,15,['KABUTERIMON','KUWAGAMON','TYRANNOMON','STINGMON'],'Digimon kumbang elektrik cerdas yang gemar mempelajari dunia digital.'],
    ['BIYOMON','BIYOMON','Biyomon',2,0,'VACCINE','BIRD','COMMON','bird',null,'SPIRAL TWISTER',54,15,18,11,['BIRDRAMON','AQUILAMON','AIRDRAMON','SABERDRAMON'],'Digimon burung merah muda yang menembakkan api hijau berputar.'],
    ['PALMON','PALMON','Palmon',2,0,'DATA','PLANT','COMMON','plant',null,'POISON IVY',58,14,13,14,['TOGEMON','WOODMON','VEGGIEMON','SUNFLOWMON'],'Digimon tanaman berbunga tropis dengan sulur menjalar panjang.'],
    ['GOMAMON','GOMAMON','Gomamon',2,0,'VACCINE','AQUA','COMMON','fish_sea',null,'MARCHING FISH',60,15,14,14,['IKKAKUMON','SEADRAMON','COELAMON','FRIGIMON'],'Digimon laut ceria yang mampu memanggil kawanan ikan untuk membantu.'],
    ['SALAMON','SALAMON','Salamon',2,0,'VACCINE','HOLY','UNCOMMON','wolf_quad',null,'PUPPY HOWLING',56,14,16,14,['GATOMON','ANGEMON','DOBERMON','NEFERTIMON'],'Digimon anak anjing suci yang memiliki potensi evolusi malaikat agung.'],
    ['WORMMON','WORMMON','Wormmon',2,0,'FREE','INSECT','COMMON','insect',null,'STICKY NET',55,14,15,13,['STINGMON','KABUTERIMON','KUWAGAMON','SHADRAMON'],'Digimon ulat hijau baik hati yang mampu menembakkan jaring sutra kuat.'],
    ['HAWKMON','HAWKMON','Hawkmon',2,0,'FREE','BIRD','COMMON','bird',null,'FEATHER SLASH',54,16,18,12,['AQUILAMON','BIRDRAMON','PECKMON','HALSEMON'],'Digimon elang sopan berbulu merah dengan ikat kepala ksatria.'],
    ['ARMADILLOMON','ARMADILLOMON','Armadillomon',2,0,'FREE','ANCIENT','COMMON','golem',null,'DIAMOND SHELL',66,14,11,18,['ANKYLOMON','MONOCHROMON','TORTOMON','DIGMON'],'Digimon berlapis tempurung keras yang bisa menggulung menjadi bola.'],
    ['TERRIERMON','TERRIERMON','Terriermon',2,0,'VACCINE','BEAST','UNCOMMON','beast_biped',null,'BLAZING FIRE',56,16,17,13,['GARGOMON','GARURUMON','TURUIEMON','RAPIDMON_ARMOR'],'Digimon bertelinga super panjang yang santai namun lincah bertarung.'],
    ['LOPMON','LOPMON','Lopmon',2,0,'DATA','BEAST','UNCOMMON','beast_biped',null,'BLAZING ICE',56,15,17,13,['TURUIEMON','WENDIGOMON','GARGOMON','ANGEMON'],'Digimon bertanduk tiga yang menembakkan semburan es dingin.'],
    ['RENAMON','RENAMON','Renamon',2,0,'DATA','BEAST','RARE','beast_biped',null,'DIAMOND STORM',55,18,20,12,['KYUBIMON','GARURUMON','REPPAMON','SANGLOUPMON'],'Digimon rubah ninja yang tenang, anggun, dan secepat kilat.'],
    ['IMPMON','IMPMON','Impmon',2,0,'VIRUS','DARK','RARE','demon',null,'BADA BOOM',52,19,18,10,['WIZARDMON','DEVIMON','ICEDEVIMON','BAKEMON'],'Digimon iblis kecil bengal yang melempar bola api dan es gelap.'],
    ['DORUMON','DORUMON','Dorumon',2,0,'DATA','ANCIENT','RARE','dragon_winged',null,'METAL CANNON',62,18,16,15,['DORUGAMON','RAPTORDRAMON','GREYMON','EXVEEMON'],'Digimon prototipe X-Antibody yang menyimpan gen naga kuno langka.'],
    ['RYUDAMON','RYUDAMON','Ryudamon',2,0,'VACCINE','ANCIENT','RARE','dino',null,'IAI BLADE',60,19,16,15,['GINRYUMON','GREYMON','DINOHUMON','EXVEEMON'],'Digimon naga samurai berlapis zirah besi tradisional Jepang.'],
    ['GAOMON','GAOMON','Gaomon',2,0,'DATA','BEAST','UNCOMMON','beast_biped',null,'ROLLING UPPER',57,17,18,12,['GAOGAMON','GARURUMON','LEOMON','GRIZZLYMON'],'Digimon serigala petinju bersarung tinju merah yang sangat disiplin.'],
    ['LALAMON','LALAMON','Lalamon',2,0,'DATA','PLANT','COMMON','plant',null,'NUT SHOOT',56,14,15,14,['SUNFLOWMON','TOGEMON','WOODMON','KIWIMON'],'Digimon kuncup melayang yang menembakkan biji keras secara beruntun.'],
    ['KUDAMON','KUDAMON','Kudamon',2,0,'VACCINE','HOLY','UNCOMMON','serpent',null,'BULLET WHIRL',55,16,19,13,['REPPAMON','ANGEMON','UNIMON','KYUBIMON'],'Digimon suci mirip musang putih yang membawa selongsong peluru sakral.'],
    ['FALCOMON','FALCOMON','Falcomon',2,0,'VACCINE','BIRD','UNCOMMON','bird',null,'SHURIKEN WING',55,17,19,12,['PECKMON','AQUILAMON','SABERDRAMON','BIRDRAMON'],'Digimon burung hantu ninja yang ahli menyelinap di kegelapan malam.'],
    ['KAMEMON','KAMEMON','Kamemon',2,0,'DATA','AQUA','COMMON','golem',null,'POINTER ARROW',64,14,12,18,['GAWAPPAMON','IKKAKUMON','SHELLMON','COELAMON'],'Digimon kura-kura cyber yang berkamuflase seperti tetikus komputer.'],
    ['CORONAMON','CORONAMON','Coronamon',2,0,'VACCINE','COSMIC','RARE','beast_biped',null,'CORONA FLAME',59,19,17,13,['FIRAMON','GREYMON','LEOMON','MERAMON'],'Digimon singa api lahir dari data observasi matahari!'],
    ['LUNAMON','LUNAMON','Lunamon',2,0,'DATA','COSMIC','RARE','fairy',null,'LUNAR CLAW',58,17,19,14,['LEKISMON','GARURUMON','FRIGIMON','GATOMON'],'Digimon kelinci cahaya bulan yang lahir dari data observasi rembulan!'],
    ['HACKMON','HACKMON','Hackmon',2,0,'DATA','DRAGON','RARE','dino',null,'FIFTH RUSH',60,19,18,14,['BAOHACKMON','GREYMON','EXVEEMON','DORUGAMON'],'Digimon naga putih calon anggota Royal Knights masa depan!'],
    ['GAMMAMON','GAMMAMON','Gammamon',2,0,'VIRUS','COSMIC','RARE','dino',null,'HORN ATTACK',58,19,18,13,['BETELGAMMAMON','GULUSGAMMAMON','KAUSGAMMAMON','WEZENGAMMAMON'],'Digimon naga putih bertanduk unik yang memiliki banyak jalur evolusi cahaya & gelap.'],
    ['PULSEMOM','PULSEMOM','Pulsemon',2,0,'VACCINE','INSECT','RARE','beast_biped',null,'ELEC RUSH',58,18,20,12,['BULKMON','EXVEEMON','LEOMON','GARGOMON'],'Digimon energik yang kuat seiring detak jantung & latihan Tamer!'],
    ['SHOUTMON','SHOUTMON','Shoutmon',2,0,'DATA','DRAGON','RARE','dino',null,'ROCK DAMASHII',57,19,18,12,['OMNISHOUTMON','GREYMON','GROWLMON','FLAMEDRAMON'],'Digimon naga merah pembawa mikrofon yang bermimpi menjadi Raja Digimon!'],
    ['GUMDRAMON','GUMDRAMON','Gumdramon',2,0,'VACCINE','DRAGON','UNCOMMON','dragon_winged',null,'RAN-GUN BREAK',56,18,19,12,['ARRESTERDRAMON','EXVEEMON','GROWLMON','AIRDRAMON'],'Digimon naga ungu yang sangat lincah dan penuh gaya akrobatik.'],
    ['BETAMON','BETAMON','Betamon',2,0,'VIRUS','AQUA','COMMON','fish_sea',null,'ELECTRIC SHOCK',58,15,13,14,['SEADRAMON','COELAMON','SHELLMON','DEVIMON'],'Digimon amfibi hijau bersirip merah yang mampu mengalirkan listrik.'],
    ['ELECMON','ELECMON','Elecmon',2,0,'DATA','BEAST','COMMON','wolf_quad',null,'SUPER THUNDER',56,16,17,12,['LEOMON','GARURUMON','TYRANNOMON','CENTARUMON'],'Digimon mamalia berekor sembilan yang memancarkan percikan petir.'],
    ['GOBLIMON','GOBLIMON','Goblimon',2,0,'VIRUS','DARK','COMMON','demon',null,'GOBLIN STRIKE',55,17,13,12,['OGREMON','DEVIMON','TYRANNOMON','NUMEMON'],'Digimon goblin bertongkat gada yang suka menantang lawan kuat.'],
    ['GAZIMON','GAZIMON','Gazimon',2,0,'VIRUS','DARK','COMMON','wolf_quad',null,'PARALYZE BREATH',54,17,16,11,['DEVIMON','DOBERMON','SANGLOUPMON','DARKTYRANNOMON'],'Digimon kelinci liar bermata tajam yang jarang tunduk pada siapa pun.'],
    ['DEMIDEVIMON','DEMIDEVIMON','DemiDevimon',2,0,'VIRUS','DARK','COMMON','ghost',null,'DEMI DART',52,16,18,11,['DEVIMON','BAKEMON','ICEDEVIMON','WIZARDMON'],'Digimon kelelawar licik pengantar pesan bagi penguasa kegelapan.'],
    ['KERAMON','KERAMON','Keramon',2,0,'UNKNOWN','MUTANT','RARE','ghost',null,'CRAZY GIGGLE',55,20,18,11,['CHRYSALIMON','DEVIMON','BAKEMON','CLOCKMON'],'Digimon anomali jaringan yang terus berevolusi sangat cepat.'],
    ['LUCEMON','LUCEMON','Lucemon',2,0,'VACCINE','HOLY','LEGENDARY','angel',null,'GRAND CROSS',88,30,26,22,['ANGEMON','DEVIMON','LUCEMON_FM','SERAPHIMON'],'Digimon malaikat kuno berkekuatan setara Ultimate meski masih Rookie!'],
    ['DRACOMON','DRACOMON','Dracomon',2,0,'DATA','DRAGON','RARE','dragon_winged',null,'BABY BREATH',60,18,16,14,['COREDRAMON_B','COREDRAMON_G','GREYMON','AIRDRAMON'],'Leluhur murni seluruh spesies Dramon di Dunia Digital!'],
    ['MONODRAMON','MONODRAMON','Monodramon',2,0,'VACCINE','DRAGON','UNCOMMON','dragon_winged',null,'BEAT KNUCKLE',57,18,17,13,['STRIKEDRAMON','EXVEEMON','GREYMON','DEVIMON'],'Digimon naga ungu berjiwa petarung yang suka bertarung jarak dekat.'],
    ['BEARMON','BEARMON','Bearmon',2,0,'VACCINE','BEAST','COMMON','beast_biped',null,'BEAR FIST',61,17,14,15,['GRIZZLYMON','LEOMON','FRIGIMON','MOJYAMON'],'Digimon beruang bertopi terbalik yang menguasai seni bela diri.'],
    ['KOTEMON','KOTEMON','Kotemon',2,0,'DATA','ANCIENT','UNCOMMON','knight',null,'HOT HEAD',58,18,16,14,['DINOHUMON','MUSYAMON','KNIGHTMON','GREYMON'],'Digimon pendekar Kendo bermasker yang tak pernah melepas pedang bambunya.'],
    ['BLACKAGUMON','BLACKAGUMON','BlackAgumon',2,0,'VIRUS','DARK','UNCOMMON','dino',null,'DARK PEPPER',56,18,13,12,['BLACKGREYMON','DARKTYRANNOMON','DEVIMON','GROWLMON'],'Varian Virus Agumon berwarna hitam pekat dengan insting tempur buas.'],
    ['TOYAGUMON','TOYAGUMON','ToyAgumon',2,0,'VACCINE','MECHA','UNCOMMON','mecha',null,'TOY FLAME',58,15,13,16,['GUARDROMON','GREYMON','TANKMON','CLOCKMON'],'Digimon Agumon yang tersusun dari balok mainan plastik berwarna cerah.'],
    ['SNOWAGUMON','SNOWAGUMON','SnowAgumon',2,0,'VACCINE','BEAST','UNCOMMON','dino',null,'LITTLE BLIZZARD',56,15,14,14,['FRIGIMON','GARURUMON','SEADRAMON','GREYMON'],'Varian salju Agumon yang hidup di pegunungan es dan menyemburkan salju.'],
    ['LABRAMON','LABRAMON','Labramon',2,0,'VACCINE','BEAST','COMMON','wolf_quad',null,'RETRIEVE BARK',59,15,16,14,['DOBERMON','SEASARMON','GARURUMON','LEOMON'],'Digimon anjing pelacak setia dengan lolongan pemulih data.'],
    ['TSUKAIMON','TSUKAIMON','Tsukaimon',2,0,'VIRUS','DARK','COMMON','fairy',null,'BAD MESSAGE',56,16,15,12,['DEVIMON','BAKEMON','WIZARDMON','ICEDEVIMON'],'Varian ungu Patamon yang suka berdebat dan melontarkan bola kabut gelap.'],
    ['PSYCHEMON','PSYCHEMON','Psychemon',2,0,'DATA','MUTANT','UNCOMMON','beast_biped',null,'COLORFUL SPARK',58,16,16,13,['GARURUMON','GURURUMON','NUMEMON','SUKAMON'],'Varian warna-warni Gabumon yang mencolok dan penuh kejutan.'],
    ['HAGURUMON','HAGURUMON','Hagurumon',2,0,'VIRUS','MECHA','COMMON','mecha',null,'DARKNESS GEAR',60,15,13,17,['GUARDROMON','CLOCKMON','TANKMON','MEKANORIMON'],'Digimon roda gigi mesin yang bisa mengendalikan komputer lain.'],
    ['KUNEMON','KUNEMON','Kunemon',2,0,'VIRUS','INSECT','COMMON','insect',null,'ELECTRIC THREAD',55,15,14,13,['KUWAGAMON','FLYMON','STINGMON','VEGGIEMON'],'Digimon ulat kuning bermotif petir yang memintal benang listrik.'],
    ['MUSHROOMON','MUSHROOMON','Mushroomon',2,0,'VIRUS','PLANT','COMMON','plant',null,'POISON SMASH',57,16,13,13,['WOODMON','VEGGIEMON','TOGEMON','NUMEMON'],'Digimon jamur beracun pembuat onar di hutan belantara digital.'],
    ['CANDLEMON','CANDLEMON','Candlemon',2,0,'DATA','DRAGON','COMMON','ghost',null,'BONFIRE',54,17,15,12,['MERAMON','WIZARDMON','BAKEMON','DEVIMON'],'Digimon lilin hidup dengan api biru-oranye yang tak pernah padam.'],
    ['PENGUINMON','PENGUINMON','Penguinmon',2,0,'DATA','AQUA','COMMON','bird',null,'SLIDING SLAP',57,15,15,14,['FRIGIMON','IKKAKUMON','MOJYAMON','BIRDRAMON'],'Digimon penguin dari wilayah kutub yang jago meluncur di atas es.'],
    ['CRABMON','CRABMON','Crabmon',2,0,'DATA','AQUA','COMMON','fish_sea',null,'SCISSORS MAGIC',60,16,13,16,['COELAMON','SHELLMON','SEADRAMON','EBI_DRAMON'],'Digimon kepiting bercapit besi yang menguasai pesisir berkarang.'],
    ['SYAKOMON','SYAKOMON','Syakomon',2,0,'VIRUS','AQUA','COMMON','fish_sea',null,'BLACK PEARL',62,15,12,17,['OCTOMON','GESOMON','SHELLMON','SEADRAMON'],'Digimon kerang bercangkang keras yang menembakkan mutiara hitam.'],
    ['FLORAMON','FLORAMON','Floramon',2,0,'DATA','PLANT','COMMON','plant',null,'RAIN OF POLLEN',57,14,15,14,['KIWIMON','SUNFLOWMON','TOGEMON','WOODMON'],'Digimon bunga ramah yang melepaskan serbuk sari penenang.'],
    ['FANBEEMON','FANBEEMON','FanBeemon',2,0,'VIRUS','INSECT','UNCOMMON','insect',null,'GEAR STINGER',55,17,19,12,['WASPMON','STINGMON','KABUTERIMON','GUARDROMON'],'Digimon lebah mekanis pekerja keras penjaga Pangkalan Royal Base.'],
    ['GIZAMON','GIZAMON','Gizamon',2,0,'VIRUS','AQUA','COMMON','fish_sea',null,'SPIRAL EDGE',56,17,15,13,['CYCLONEMON','DEVIMON','SEADRAMON','COELAMON'],'Digimon amfibi berduri punggung tajam yang berenang sangat cepat.'],
    ['ZUBAMON','ZUBAMON','Zubamon',2,0,'VACCINE','MECHA','RARE','knight',null,'TWENTY DIVE',59,20,17,14,['ZUBAEAGERMON','GREYMON','GUARDROMON','ANGEMON'],'Digimon Legend-Arms yang tubuhnya dapat berubah menjadi pedang emas!'],
    ['LUDOMON','LUDOMON','Ludomon',2,0,'DATA','MECHA','RARE','knight',null,'WALL CRACK',66,15,13,20,['TIALUDOMON','GUARDROMON','ANKYLOMON','MONOCHROMON'],'Digimon Legend-Arms yang tubuhnya dapat berubah menjadi perisai mutlak!'],
    ['GHOSTMON','GHOSTMON','Ghostmon',2,0,'DATA','DARK','UNCOMMON','ghost',null,'LITTLE PHANTOM',54,17,18,12,['WIZARDMON','BAKEMON','DEVIMON','ICEDEVIMON'],'Digimon hantu mungil pemakai jubah penyihir yang menyukai lelucon.'],
    ['HERISSMON','HERISSMON','Herissmon',2,0,'DATA','BEAST','RARE','beast_biped',null,'LIGHTNING FUR',58,18,19,13,['FILMON','GARURUMON','LEOMON','GAOGAMON'],'Digimon landak ceria berduri petir yang ramah dan pemberani.'],
    ['BLUCOMON','BLUCOMON','Blucomon',2,0,'DATA','DRAGON','RARE','dragon_winged',null,'BABY HAIL',58,18,17,14,['PAILDRAMON','COREDRAMON_B','FRIGIMON','EXVEEMON'],'Digimon naga es langka yang mampu membekukan udara di sekitarnya.'],
    ['LOOGAMON','LOOGAMON','Loogamon',2,0,'VIRUS','BEAST','RARE','wolf_quad',null,'HOWLING FIRE',59,19,19,12,['LOOGARMON','GARURUMON','DOBERMON','SANGLOUPMON'],'Digimon serigala iblis berkristal antarmuka di dahinya!'],
    ['PTEROMON','PTEROMON','Pteromon',2,0,'DATA','BIRD','RARE','bird',null,'WIND CLAW',57,18,20,12,['GALEMON','AQUILAMON','BIRDRAMON','AIRDRAMON'],'Digimon naga burung hijau penunggang angin kencang!'],

    // --- STAGE 3: CHAMPION ---
    ['GREYMON','GREYMON','Greymon',3,0,'VACCINE','DRAGON','UNCOMMON','dino','greymon','NOVA BLAST',105,30,20,22,['METALGREYMON','SKULLGREYMON','RIZEGREYMON'],'Digimon dinosaurus bertanduk cangkang keras dengan semburan api dahsyat.'],
    ['GROWLMON','GROWLMON','Growlmon',3,0,'VIRUS','DRAGON','UNCOMMON','dino','growlmon','PYRO BLASTER',102,34,21,21,['WARGROWLMON','SKULLGREYMON','MEGADRAMON'],'Digimon naga merah berbilah tajam di sikunya, dijuluki Iblis Merah.'],
    ['GARURUMON','GARURUMON','Garurumon',3,0,'VACCINE','BEAST','UNCOMMON','wolf_quad','garurumon','HOWLING BLASTER',102,27,28,20,['WEREGARURUMON','MACHGAOGAMON','CERBERUMON'],'Serigala buas berbulu biru-putih sekuat baja Mithril dengan api es biru.'],
    ['EXVEEMON','EXVEEMON','ExVeemon',3,0,'FREE','DRAGON','RARE','dragon_winged','exveemon','VEE LASER',104,29,27,22,['PAILDRAMON','AEROVEEDRAMON','DINOBEEMON'],'Naga biru bersayap hasil evolusi murni Veemon dengan laser X dari dada.'],
    ['ANGEMON','ANGEMON','Angemon',3,0,'VACCINE','HOLY','RARE','angel','angemon','HAND OF FATE',108,28,26,23,['MAGNAANGEMON','ANGEWOMON','SHAKKOUMON'],'Malaikat bersayap enam pemegang tongkat suci penghancur kegelapan.'],
    ['TYRANNOMON','TYRANNOMON','Tyrannomon',3,0,'DATA','DRAGON','COMMON','dino','tyrannomon','BLAZE BLAST',112,26,19,24,['METALTYRANNOMON','MASTERTYRANNOMON','METALGREYMON'],'Digimon dinosaurus merah klasik yang kuat dan mudah berteman.'],
    ['DEVIMON','DEVIMON','Devimon',3,0,'VIRUS','DARK','UNCOMMON','demon','devimon','TOUCH OF EVIL',98,33,25,20,['MYOTISMON','LADYDEVIMON','SKULLSATAMON','WARGROWLMON'],'Malaikat jatuh bersayap kelelawar gelap dengan cakar mematikan.'],
    ['NUMEMON','NUMEMON','Numemon',3,0,'VIRUS','MUTANT','COMMON','slime','numemon','POOP TOSS',88,19,16,18,['MONZAEMON','ETEMON','DIGITAMAMON'],'Digimon siput hijau kocak yang diam-diam bisa berevolusi jadi Monzaemon!'],
    ['BIRDRAMON','BIRDRAMON','Birdramon',3,0,'VACCINE','BIRD','COMMON','bird',null,'METEOR WING',100,29,29,19,['GARUDAMON','CROWMON','PHOENIXMON'],'Burung api raksasa yang menebarkan hujan bulu berapi dari langit.'],
    ['KABUTERIMON','KABUTERIMON','Kabuterimon',3,0,'VACCINE','INSECT','COMMON','insect',null,'ELECTRO SHOCKER',108,28,24,26,['MEGAKABUTERIMON','OKUWAMON','CANNONBEEMON'],'Kumbang tanduk besar berhelm besi yang menembakkan petir raksasa.'],
    ['TOGEMON','TOGEMON','Togemon',3,0,'DATA','PLANT','COMMON','plant',null,'NEEDLE SPRAY',110,27,21,24,['LILLYMON','LILAMON','BLOSSOMON'],'Digimon kaktus petinju yang mampu menyemprotkan ribuan duri tajam.'],
    ['IKKAKUMON','IKKAKUMON','Ikkakumon',3,0,'VACCINE','AQUA','COMMON','beast_biped',null,'HARPOON TORPEDO',114,28,20,25,['ZUDOMON','WHAMON','MEGASEADRAMON'],'Digimon walrus salju bertanduk torpedo yang tumbuh kembali usai ditembakkan.'],
    ['GATOMON','GATOMON','Gatomon',3,0,'VACCINE','HOLY','RARE','beast_biped',null,'LIGHTNING PAW',98,28,30,22,['ANGEWOMON','SILPHYMON','LADYDEVIMON'],'Digimon kucing suci bercincin ekor keramat berkekuatan Champion sejati!'],
    ['STINGMON','STINGMON','Stingmon',3,0,'FREE','INSECT','UNCOMMON','insect',null,'SPIKING FINISH',102,31,29,21,['DINOBEEMON','PAILDRAMON','OKUWAMON'],'Digimon serangga humanoid secepat ninja dengan bilah energi hijau.'],
    ['AQUILAMON','AQUILAMON','Aquilamon',3,0,'FREE','BIRD','UNCOMMON','bird',null,'BLAST LASER',101,29,30,20,['SILPHYMON','GARUDAMON','CROWMON'],'Rajawali raksasa bertanduk dua yang menguasai udara dengan gelombang sonik.'],
    ['ANKYLOMON','ANKYLOMON','Ankylomon',3,0,'FREE','ANCIENT','UNCOMMON','golem',null,'TAIL HAMMER',122,27,18,30,['SHAKKOUMON','TRICERAMON','METALTYRANNOMON'],'Digimon lapis baja purba dengan ekor gada penghancur batu.'],
    ['GARGOMON','GARGOMON','Gargomon',3,0,'VACCINE','BEAST','UNCOMMON','beast_biped',null,'GARGO LASER',105,31,26,22,['RAPIDMON','MACHGAOGAMON','WEREGARURUMON'],'Digimon kelinci bersenjata senapan mesin ganda di kedua tangannya.'],
    ['KYUBIMON','KYUBIMON','Kyubimon',3,0,'DATA','BEAST','RARE','wolf_quad',null,'FOX TAIL INFERNO',104,30,31,21,['TAOMON','CERBERUMON','CHIRINMON'],'Rubah berekor sembilan yang membakar musuh dengan api rubah biru mistis.'],
    ['LEOMON','LEOMON','Leomon',3,0,'VACCINE','BEAST','RARE','beast_biped',null,'FIST OF BEAST',112,33,26,24,['GRAPLEOMON','ICELEOMON','WEREGARURUMON'],'Raja Binatang terhormat yang selalu membela keadilan di Dunia Digital.'],
    ['OGREMON','OGREMON','Ogremon',3,0,'VIRUS','DARK','COMMON','demon',null,'PUMMEL WHACK',108,32,22,22,['DIGITAMAMON','ETEMON','SKULLSATAMON'],'Rival abadi Leomon yang mengayunkan gada tulang raksasa.'],
    ['AIRDRAMON','AIRDRAMON','Airdramon',3,0,'VACCINE','DRAGON','UNCOMMON','serpent',null,'SPINNING NEEDLE',102,29,28,21,['MEGADRAMON','AEROVEEDRAMON','WINGDRAMON'],'Naga langit bersayap yang mengendalikan badai di atas awan.'],
    ['SEADRAMON','SEADRAMON','Seadramon',3,0,'DATA','AQUA','COMMON','serpent',null,'ICE ARROW',106,28,25,22,['MEGASEADRAMON','WARUSEADRAMON','DRAGOMON'],'Ular naga laut raksasa yang membekukan ombak dengan panah es.'],
    ['MERAMON','MERAMON','Meramon',3,0,'DATA','DRAGON','COMMON','demon',null,'BURNING FIST',102,32,24,19,['SKULLMERAMON','BLUE_MERAMON','WARGROWLMON'],'Digimon tubuh api murni yang membara seperti matahari kecil.'],
    ['FRIGIMON','FRIGIMON','Frigimon',3,0,'VACCINE','BEAST','COMMON','golem',null,'SUB-ZERO PUNCH',114,26,19,26,['MONZAEMON','MAMEMON','ZUDOMON'],'Digimon manusia salju ramah berhati hangat yang kuat menahan hawa beku.'],
    ['MOJYAMON','MOJYAMON','Mojyamon',3,0,'VACCINE','BEAST','COMMON','beast_biped',null,'BONE BOOMERANG',108,26,22,23,['MAMEMON','MONZAEMON','WEREGARURUMON'],'Digimon yeti berbulu putih langka penjaga puncak pegunungan bersalju.'],
    ['CENTARUMON','CENTARUMON','Centarumon',3,0,'DATA','ANCIENT','UNCOMMON','beast_biped',null,'SOLAR RAY',106,29,27,23,['KNIGHTMON','CHIRINMON','ANDROMON'],'Digimon manusia-kuda bermeriam surya yang menjaga labirin suci.'],
    ['UNIMON','UNIMON','Unimon',3,0,'VACCINE','HOLY','UNCOMMON','wolf_quad',null,'HOLY SHOT',104,27,28,22,['PIXIMON','MAGNAANGEMON','CHIRINMON'],'Digimon kuda bertanduk bersayap yang berlari melintasi pelangi data.'],
    ['BAKEMON','BAKEMON','Bakemon',3,0,'VIRUS','DARK','COMMON','ghost',null,'EVIL CHARM',94,28,26,18,['PHANTOMON','MYOTISMON','LADYDEVIMON'],'Digimon hantu kain putih yang menghantui reruntuhan gelap.'],
    ['WIZARDMON','WIZARDMON','Wizardmon',3,0,'DATA','DARK','RARE','ghost',null,'THUNDER CLOUD',100,32,27,21,['MISTYMON','WISEMON','PHANTOMON'],'Penyihir mulia dari Witchelny yang rela berkorban demi sahabatnya.'],
    ['SUKAMON','SUKAMON','Sukamon',3,0,'VIRUS','MUTANT','COMMON','slime',null,'GARBAGE THROW',90,21,18,19,['ETEMON','METALETEMON','GARBAGEMON'],'Digimon kuning jenaka yang sering ditemani tikus kecil Chuumon.'],
    ['KUWAGAMON','KUWAGAMON','Kuwagamon',3,0,'VIRUS','INSECT','COMMON','insect',null,'SCISSOR CLAW',104,32,26,21,['OKUWAMON','MEGAKABUTERIMON','SCORPIOMON'],'Digimon kumbang penjepit raksasa rival sengit Kabuterimon.'],
    ['MONOCHROMON','MONOCHROMON','Monochromon',3,0,'DATA','ANCIENT','COMMON','golem',null,'VOLCANIC STRIKE',118,28,18,28,['TRICERAMON','METALTYRANNOMON','VERMILIMON'],'Digimon dinosaurus bertanduk batu sekeras berlian.'],
    ['COELAMON','COELAMON','Coelamon',3,0,'DATA','AQUA','COMMON','fish_sea',null,'VARIABLE DART',108,26,23,24,['MEGASEADRAMON','DRAGOMON','SCORPIOMON'],'Ikan purba bercangkang baja yang berhasil bertahan sejak zaman kuno.'],
    ['SHELLMON','SHELLMON','Shellmon',3,0,'DATA','AQUA','COMMON','golem',null,'HYDRO PRESSURE',116,26,18,27,['SCORPIOMON','DRAGOMON','WHAMON'],'Digimon moluska merah muda raksasa bercangkang keong keras.'],
    ['WHAMON','WHAMON','Whamon',3,0,'VACCINE','AQUA','UNCOMMON','fish_sea',null,'TIDAL WAVE',130,27,19,27,['MEGASEADRAMON','MARINEANGEMON','PLESIOMON'],'Paus digital raksasa baik hati yang mengarungi samudra terdalam.'],
    ['VEGGIEMON','VEGGIEMON','Veggiemon',3,0,'VIRUS','PLANT','COMMON','plant',null,'COMPOST BOMBER',98,25,21,21,['BLOSSOMON','LILLYMON','DIGITAMAMON'],'Digimon tanaman karnivora yang suka bersembunyi di ladang.'],
    ['WOODMON','WOODMON','Woodmon',3,0,'VIRUS','PLANT','COMMON','plant',null,'BRANCH DRAIN',110,27,19,25,['CHERRYMON','LILLYMON','BLOSSOMON'],'Digimon batang pohon tua yang menyerap energi dari tanah.'],
    ['GUARDROMON','GUARDROMON','Guardromon',3,0,'VACCINE','MECHA','COMMON','mecha',null,'DESTRUCTION GRENADE',118,27,19,29,['ANDROMON','MEGADRAMON','DATAMON'],'Digimon robot penjaga firewall lapis baja tebal.'],
    ['TANKMON','TANKMON','Tankmon',3,0,'DATA','MECHA','COMMON','mecha',null,'HYPER CANNON',115,31,18,28,['GIGADRAMON','ANDROMON','METALMAMEMON'],'Digimon tank tempur hidup yang menembakkan meriam berat.'],
    ['CLOCKMON','CLOCKMON','Clockmon',3,0,'DATA','MECHA','UNCOMMON','mecha',null,'CHRONO BREAKER',104,28,27,24,['WISEMON','KNIGHTMON','ANDROMON'],'Digimon penjaga waktu dan jam sistem Dunia Digital.'],
    ['BLACKGREYMON','BLACKGREYMON','Greymon (Virus)',3,0,'VIRUS','DARK','UNCOMMON','dino',null,'DARK NOVA',106,33,21,22,['METALGREYMON_V','SKULLGREYMON','BLACKWARGREYMON'],'Greymon biru-hitam yang jauh lebih agresif dan berbahaya.'],
    ['DARKTYRANNOMON','DARKTYRANNOMON','DarkTyrannomon',3,0,'VIRUS','DARK','UNCOMMON','dino',null,'FIRE BLAST',110,32,20,23,['METALTYRANNOMON','SKULLGREYMON','EXTYRANNOMON'],'Tyrannomon yang terinfeksi virus ganas sehingga tubuhnya menggelap.'],
    ['SABERDRAMON','SABERDRAMON','Saberdramon',3,0,'VIRUS','DARK','UNCOMMON','bird',null,'NIGHT ROAR',100,31,30,19,['CROWMON','GARUDAMON','MYOTISMON'],'Burung gagak api hitam pekat pemburu mangsa di malam hari.'],
    ['DORUGAMON','DORUGAMON','Dorugamon',3,0,'DATA','ANCIENT','RARE','dragon_winged',null,'POWER METAL',112,32,26,25,['DORUGREYMON','GRADEMON','HISYARYUMON'],'Naga binatang buas bertanduk baja pembawa X-Antibody kuat.'],
    ['GEOGREYMON','GEOGREYMON','GeoGreymon',3,0,'VACCINE','DRAGON','UNCOMMON','dino',null,'MEGA FLAME',108,33,22,22,['RIZEGREYMON','METALGREYMON','WARGROWLMON'],'Subspesies Greymon dengan cangkang kepala tajam dan serangan api super.'],
    ['GAOGAMON','GAOGAMON','Gaogamon',3,0,'DATA','BEAST','UNCOMMON','wolf_quad',null,'SPIRAL BLOW',104,30,30,21,['MACHGAOGAMON','WEREGARURUMON','CERBERUMON'],'Serigala cepat berlari dengan cakar angin dan syal merah menyala.'],
    ['SUNFLOWMON','SUNFLOWMON','Sunflowmon',3,0,'DATA','PLANT','COMMON','plant',null,'SUNSHINE BEAM',104,28,24,23,['LILAMON','LILLYMON','BLOSSOMON'],'Digimon bunga matahari yang memancarkan sinar surya berkilau.'],
    ['PECKMON','PECKMON','Peckmon',3,0,'VACCINE','BIRD','UNCOMMON','bird',null,'KUNAI WING',102,30,31,20,['CROWMON','GARUDAMON','VALKYRIMON'],'Digimon burung pelari ninja dengan tendangan kilat dan pisau sayap.'],
    ['REPPAMON','REPPAMON','Reppamon',3,0,'VACCINE','HOLY','UNCOMMON','wolf_quad',null,'RAZOR WIND',104,31,30,22,['CHIRINMON','MAGNAANGEMON','KYUBIMON'],'Digimon rubah berekor bilah sabit tajam penjaga kuil suci.'],
    ['FIRAMON','FIRAMON','Firamon',3,0,'VACCINE','COSMIC','RARE','wolf_quad',null,'FLAME DIVE',108,33,28,22,['FLAREMON','METALGREYMON','APOLLOMON'],'Singa api surya dengan surai membara dan sayap bara api.'],
    ['LEKISMON','LEKISMON','Lekismon',3,0,'DATA','COSMIC','RARE','beast_biped',null,'MOON NIGHT BOMB',106,30,32,23,['CRESCEMON','ANGEWOMON','DIANAMON'],'Kelinci cahaya bulan gesit yang melompat menembus bayangan.'],
    ['BAOHACKMON','BAOHACKMON','BaoHackmon',3,0,'DATA','DRAGON','RARE','dino',null,'FIFTH CROSS',110,34,27,24,['SAVIORHACKMON','METALGREYMON','PAILDRAMON'],'Naga putih berjubah merah muda yang ditempa lewat banyak pertempuran.'],
    ['BETELGAMMAMON','BETELGAMMAMON','BetelGammamon',3,0,'VIRUS','DRAGON','RARE','dino',null,'SOL SHOT',108,34,27,23,['CANOWEISSMON','WARGROWLMON','METALGREYMON'],'Wujud api membara Gammamon yang melepaskan tinju plasma merah.'],
    ['GULUSGAMMAMON','GULUSGAMMAMON','GulusGammamon',3,0,'VIRUS','DARK','EPIC','dragon_winged',null,'DARK DESDEMONA',114,38,30,24,['REGULUSMON','SKULLGREYMON','MYOTISMON'],'Wujud kegelapan misterius Gammamon dengan kekuatan luar biasa!'],
    ['KAUSGAMMAMON','KAUSGAMMAMON','KausGammamon',3,0,'DATA','BIRD','RARE','dragon_winged',null,'URDA IMPULSE',104,31,33,22,['CANOWEISSMON','AEROVEEDRAMON','WINGDRAMON'],'Wujud langit biru Gammamon yang terbang meluncur secepat kilat.'],
    ['WEZENGAMMAMON','WEZENGAMMAMON','WezenGammamon',3,0,'DATA','MECHA','RARE','golem',null,'ALBION CANNON',118,32,21,29,['CANOWEISSMON','METALTYRANNOMON','GIGADRAMON'],'Wujud meriam lapis baja hijau Gammamon berdaya tembak masif.'],
    ['BULKMON','BULKMON','Bulkmon',3,0,'VACCINE','INSECT','RARE','beast_biped',null,'THUNDER FIST',110,34,28,23,['BOUTMON','WEREGARURUMON','PAILDRAMON'],'Digimon naga-petir berotot hasil latihan keras bersama Tamer!'],
    ['CHRYSALIMON','CHRYSALIMON','Chrysalimon',3,0,'UNKNOWN','MUTANT','RARE','ghost',null,'DATA CRUSHER',108,33,25,26,['INFERMON','PHANTOMON','MYOTISMON'],'Wujud kepompong bertentakel yang terus menyerap jaringan internet.'],
    ['ICEDEVIMON','ICEDEVIMON','IceDevimon',3,0,'VIRUS','DARK','UNCOMMON','demon',null,'ZERO FREEZE',102,33,27,21,['MYOTISMON','LADYDEVIMON','SKULLSATAMON'],'Devimon bersayap es putih berhati dingin tanpa ampun.'],
    ['WENDIGOMON','WENDIGOMON','Wendigomon',3,0,'VIRUS','DARK','UNCOMMON','beast_biped',null,'KOKO CRUSHER',112,34,23,23,['ANTYLAMON','SKULLGREYMON','CERBERUMON'],'Wujud buas Lopmon ketika dikuasai amarah gelap.'],
    ['TURUIEMON','TURUIEMON','Turuiemon',3,0,'DATA','BEAST','UNCOMMON','beast_biped',null,'GAUNTLET CLAW',105,31,30,22,['ANTYLAMON','RAPIDMON','WEREGARURUMON'],'Kelinci bela diri pemakai cakar ninja yang gesit dan terampil.'],
    ['SANGLOUPMON','SANGLOUPMON','Sangloupmon',3,0,'VIRUS','DARK','UNCOMMON','wolf_quad',null,'STICKER BLADE',102,33,31,20,['MATADORMON','CERBERUMON','WEREGARURUMON'],'Serigala vampir yang menyamar menjadi ribuan bilah pisau.'],
    ['COREDRAMON_B','COREDRAMON B','Coredramon (Blue)',3,0,'VACCINE','DRAGON','RARE','dragon_winged',null,'BLUE FLARE',110,32,27,24,['WINGDRAMON','AEROVEEDRAMON','PAILDRAMON'],'Naga biru bersayap besar pewaris darah langit Dracomon.'],
    ['COREDRAMON_G','COREDRAMON G','Coredramon (Green)',3,0,'VIRUS','ANCIENT','RARE','dino',null,'GREEN FLARE',116,33,22,27,['GROUNDRAMON','METALTYRANNOMON','WARGROWLMON'],'Naga hijau bersisik berat pewaris darah bumi Dracomon.'],
    ['STRIKEDRAMON','STRIKEDRAMON','Strikedramon',3,0,'VACCINE','DRAGON','UNCOMMON','beast_biped',null,'STRIKE FANG',108,33,28,23,['CYBERDRAMON','PAILDRAMON','METALGREYMON'],'Naga petarung bela diri dengan sarung cakar logam menyala.'],
    ['GRIZZLYMON','GRIZZLYMON','Grizzlymon',3,0,'VACCINE','BEAST','COMMON','beast_biped',null,'CRESCENT DAWN',116,32,22,25,['GRAPLEOMON','WEREGARURUMON','MONZAEMON'],'Beruang raksasa bertanda bulan sabit penguasa pegunungan.'],
    ['DINOHUMON','DINOHUMON','Dinohumon',3,0,'DATA','ANCIENT','UNCOMMON','knight',null,'LIZARD DANCE',108,32,26,23,['KNIGHTMON','MASTERTYRANNOMON','KYUKIMON'],'Ksatria kadal penjaga perbatasan yang mahir pedang ganda.'],
    ['DOBERMON','DOBERMON','Dobermon',3,0,'VACCINE','BEAST','UNCOMMON','wolf_quad',null,'GRAU LARM',105,31,30,22,['CERBERUMON','WEREGARURUMON','ANUBISMON'],'Anjing pemburu virus berkekuatan lolongan penyegel kemampuan lawan.'],
    ['VEEDRAMON','VEEDRAMON','Veedramon',3,0,'VACCINE','DRAGON','RARE','dino',null,'V-BREATH ARROW',112,33,28,24,['AEROVEEDRAMON','PAILDRAMON','METALGREYMON'],'Naga biru legendaris bertanda V di dada yang sangat langka!'],
    ['WASPMON','WASPMON','Waspmon',3,0,'VIRUS','INSECT','UNCOMMON','insect',null,'TURBO STINGER',104,31,30,22,['CANNONBEEMON','OKUWAMON','MEGAKABUTERIMON'],'Lebah tempur siber bersenjata laser kecepatan tinggi.'],
    ['ZUBAEAGERMON','ZUBAEAGERMON','Zubaeagermon',3,0,'VACCINE','MECHA','RARE','knight',null,'VANGUARD EDGE',110,35,28,24,['DURAMON','KNIGHTMON','GRADEMON'],'Naga pedang emas penuh semangat pembawa keadilan.'],
    ['TIALUDOMON','TIALUDOMON','TiaLudomon',3,0,'DATA','MECHA','RARE','knight',null,'SHIELD BASH',122,29,22,31,['RAIJILUDOMON','ANDROMON','KNIGHTMON'],'Serigala berlapis perisai kristal emas yang sulit ditembus.'],
    ['LOOGARMON','LOOGARMON','Loogarmon',3,0,'VIRUS','BEAST','RARE','wolf_quad',null,'FLAME HOWL',110,34,30,23,['SOLOOGARMON','CERBERUMON','WEREGARURUMON'],'Serigala api gelap bertaring menyala yang melesat laksana meteor.'],
    ['GALEMON','GALEMON','Galemon',3,0,'DATA','BIRD','RARE','bird',null,'GALE TORNADO',106,32,33,22,['GRANDGALEMON','GARUDAMON','WINGDRAMON'],'Naga burung hijau bersayap pusaran badai topan.'],
    ['OMNISHOUTMON','OMNISHOUTMON','OmniShoutmon',3,0,'DATA','DRAGON','EPIC','knight',null,'HARD ROCK SOUL',124,39,32,27,['WARGREYMON','GALLANTMON','SHOUTMON_X7'],'Shoutmon yang dibalut cahaya keemasan evolusi sejati!'],
    ['ARRESTERDRAMON','ARRESTERDRAMON','Arresterdramon',3,0,'VACCINE','DRAGON','RARE','dragon_winged',null,'MACH FLICKER',112,35,31,23,['PAILDRAMON','CYBERDRAMON','IMPERIALDRAMON'],'Naga ungu berkaret super lentur dengan ekor jangkar tajam.'],
    ['GINRYUMON','GINRYUMON','Ginryumon',3,0,'VACCINE','ANCIENT','RARE','serpent',null,'ARMOR PIERCER',114,34,26,26,['HISYARYUMON','DORUGREYMON','GRADEMON'],'Naga samurai lapis baja kuno yang melayang menembus awan.'],
    ['RAPTORDRAMON','RAPTORDRAMON','Raptordramon',3,0,'VACCINE','MECHA','RARE','dino',null,'AMBUSH CRUNCH',112,34,29,25,['GRADEMON','DORUGREYMON','METALGREYMON'],'Naga cyborg pemburu yang bergerak senyap sebelum menerkam.'],
    ['FILMON','FILMON','Filmon',3,0,'DATA','BEAST','RARE','beast_biped',null,'LIGHTNING STING',108,33,31,23,['STIFILMON','WEREGARURUMON','BOUTMON'],'Landak petarung lincah berdurikan kilat kuning menyilaukan.'],
    ['SEASARMON','SEASARMON','Seasarmon',3,0,'VACCINE','HOLY','UNCOMMON','wolf_quad',null,'TIIDA IYA',112,30,27,25,['CHIRINMON','CERBERUMON','MAGNAANGEMON'],'Singa penjaga kuil suci penghalau roh jahat dan virus gelap.'],
    ['GAWAPPAMON','GAWAPPAMON','Gawappamon',3,0,'DATA','AQUA','COMMON','beast_biped',null,'DJ SHOOTER',106,28,26,24,['SHOGUNGEKOMON','ZUDOMON','DRAGOMON'],'Digimon kappa musik yang memakai CD tajam di kepalanya.'],
    ['KIWIMON','KIWIMON','Kiwimon',3,0,'DATA','PLANT','COMMON','bird',null,'LITTLE PECKER',102,27,25,22,['BLOSSOMON','LILLYMON','GARUDAMON'],'Burung tanaman purba yang menembakkan bom buah kecil.'],
    ['FLYMON','FLYMON','Flymon',3,0,'VIRUS','INSECT','COMMON','insect',null,'BROWN STINGER',102,30,28,20,['OKUWAMON','CANNONBEEMON','SCORPIOMON'],'Serangga penyengat bersayap dengung keras yang sangat cepat.'],
    ['CYCLONEMON','CYCLONEMON','Cyclonemon',3,0,'VIRUS','DRAGON','COMMON','dino',null,'HYPER HEAT',112,33,21,23,['MEGADRAMON','SKULLGREYMON','METALTYRANNOMON'],'Naga bermata satu dengan lengan kanan raksasa yang brutal.'],
    ['OCTOMON','OCTOMON','Octomon',3,0,'VIRUS','AQUA','COMMON','fish_sea',null,'SPURTING INK',106,29,23,23,['DRAGOMON','MARINEDEVIMON','MEGASEADRAMON'],'Gurita tempur bergaya samurai penyembur tinta gelap pekat.'],
    ['GESOMON','GESOMON','Gesomon',3,0,'VIRUS','AQUA','COMMON','fish_sea',null,'DEADLY SHADE',104,30,25,21,['MARINEDEVIMON','DRAGOMON','WARUSEADRAMON'],'Cumi-cumi laut dalam penghuni palung gelap Samudra Net.'],
    ['MUSYAMON','MUSYAMON','Musyamon',3,0,'VIRUS','ANCIENT','UNCOMMON','knight',null,'SHIRATORI MARU',108,34,27,23,['ASURAMON','KNIGHTMON','MISTYMON'],'Samurai iblis pengembara yang mencari lawan pedang sepadan.'],
    ['GURURUMON','GURURUMON','Gururumon',3,0,'VIRUS','DARK','UNCOMMON','wolf_quad',null,'CHAOS BLASTER',104,31,28,21,['WEREGARURUMON','CERBERUMON','MATADORMON'],'Kerabat gelap Garurumon yang berburu dalam gelap tanpa suara.'],
    ['MEKANORIMON','MEKANORIMON','Mekanorimon',3,0,'VIRUS','MECHA','COMMON','mecha',null,'TWINKLE BEAM',114,29,20,28,['GIGADRAMON','ANDROMON','DATAMON'],'Mesin tempur berjalan berkokpit kaca yang menembakkan sinar laser.'],
    ['TORTOMON','TORTOMON','Tortomon',3,0,'VACCINE','ANCIENT','COMMON','golem',null,'SHELL PHALANX',120,28,17,30,['TRICERAMON','ZUDOMON','METALTYRANNOMON'],'Kura-kura berduri baja yang mampu menghancurkan batu karang.'],

    // --- STAGE 3.5: ARMOR EVOLUTIONS (isArmor=1, stage=3) ---
    ['FLAMEDRAMON','FLAMEDRAMON','Flamedramon',3,1,'FREE','DRAGON','RARE','knight','flamedramon','FIRE ROCKET',128,39,33,27,['METALGREYMON','PAILDRAMON','IMPERIALDRAMON'],'Armor Courage! Naga api bertarung dengan kecepatan dan semangat membara.'],
    ['RAIDRAMON','RAIDRAMON','Raidramon',3,1,'FREE','BEAST','RARE','wolf_quad','raidramon','LIGHTNING BLADE',124,36,40,26,['WEREGARURUMON','PAILDRAMON','METALGARURUMON'],'Armor Friendship! Serigala petir biru yang melesat bagai halilintar.'],
    ['MAGNAMON','MAGNAMON','Magnamon',3,1,'FREE','HOLY','LEGENDARY','knight',null,'PLASMA SHOOT',195,62,48,54,['MAGNAMON_X','IMPERIALDRAMON_PM','ULFORCEVEEDRAMON'],'Armor Miracle! Salah satu Royal Knights berlapis Chrome Digizoid Emas!'],
    ['DIGMON','DIGMON','Digmon',3,1,'FREE','INSECT','RARE','insect',null,'GOLD RUSH',130,36,28,34,['SHAKKOUMON','MEGAKABUTERIMON','HERCULESKABUTERIMON'],'Armor Knowledge! Penggali bor emas berkekuatan gempa bumi.'],
    ['SUBMARIMON','SUBMARIMON','Submarimon',3,1,'FREE','AQUA','RARE','fish_sea',null,'OXYGEN HOMING',132,35,31,32,['ZUDOMON','MEGASEADRAMON','VIKEMON'],'Armor Reliability! Kapal selam hidup penjelajah palung samudra.'],
    ['HALSEMON','HALSEMON','Halsemon',3,1,'FREE','BIRD','RARE','bird',null,'TEMPEST WING',122,37,39,25,['SILPHYMON','GARUDAMON','VALKYRIMON'],'Armor Love! Burung griffin bersayap badai merah yang gagah perkasa.'],
    ['SHURIMON','SHURIMON','Shurimon',3,1,'FREE','PLANT','RARE','knight',null,'KUSANAGI',120,38,38,25,['LILLYMON','ROSEMON','VALKYRIMON'],'Armor Sincerity! Ninja dedaunan pemakai shuriken raksasa super cepat.'],
    ['PEGASUSMON','PEGASUSMON','Pegasusmon',3,1,'FREE','HOLY','RARE','angel',null,'STAR SHOWER',128,36,36,28,['MAGNAANGEMON','SERAPHIMON','CHIRINMON'],'Armor Hope! Kuda bersayap suci bermahkota emas yang menjatuhkan hujan bintang.'],
    ['NEFERTIMON','NEFERTIMON','Nefertimon',3,1,'FREE','HOLY','RARE','wolf_quad',null,'ROSETTA STONE',126,37,35,28,['ANGEWOMON','OPHANIMON','MAGNAANGEMON'],'Armor Light! Sphinx cahaya kuno pemanggil pilar batu bercahaya.'],
    ['RAPIDMON_ARMOR','RAPIDMON GOLD','Rapidmon (Armor)',3,1,'VACCINE','HOLY','LEGENDARY','mecha',null,'GOLDEN TRIANGLE',190,60,52,48,['MEGAGARGOMON','MAGNAMON_X','CHERUBIMON'],'Armor Fate! Wujud emas Rapidmon berkekuatan setara Mega sejati!'],
    ['LIGHDRAMON','LIGHDRAMON','Lighdramon',3,1,'FREE','BEAST','RARE','wolf_quad',null,'BLUE THUNDER',125,37,39,26,['WEREGARURUMON','PAILDRAMON','KAZUCHIMON'],'Wujud kilat biru bertanduk petir pengoyak badai digital.'],
    ['SAGITTARIMON','SAGITTARIMON','Sagittarimon',3,1,'FREE','HOLY','RARE','knight',null,'JUDGEMENT ARROW',130,38,36,27,['MAGNAANGEMON','PAILDRAMON','KENTAUROSMON'],'Ksatria centaur pemanah cahaya pembawa panah keadilan.'],
    ['SHADRAMON','SHADRAMON','Shadramon',3,1,'VIRUS','DRAGON','RARE','demon',null,'FLARE BUSTER',126,39,34,25,['DINOBEEMON','WARGROWLMON','BEELZEMON'],'Armor Courage Wormmon: ksatria serangga api bayangan!'],
    ['GARGOYLEMON','GARGOYLEMON','Gargoylemon',3,1,'VACCINE','HOLY','RARE','dragon_winged',null,'STATUE FLAME',132,37,31,32,['MAGNAANGEMON','CYBERDRAMON','SERAPHIMON'],'Penjaga kuil bersayap batu putih yang menyegel kekuatan iblis.'],
    ['ALLOMON','ALLOMON','Allomon',3,1,'FREE','DRAGON','RARE','dino',null,'DINO BURST',128,40,32,25,['METALTYRANNOMON','METALGREYMON','RUSTTYRANNOMON'],'Dinosaurus api kecepatan tinggi berlapis helm perang merah.'],
    ['RINKMON','RINKMON','Rinkmon',3,1,'FREE','MECHA','RARE','mecha',null,'SPINNING CUTTER',120,36,42,24,['CYBERDRAMON','JUSTIMON','METALGARURUMON'],'Armor Friendship berkecepatan 98% kecepatan cahaya di atas es!'],
    ['HONEYBEEMON','HONEYBEEMON','Honeybeemon',3,1,'FREE','INSECT','UNCOMMON','insect',null,'PARALYZE POWDER',118,34,36,25,['CANNONBEEMON','MEGAKABUTERIMON','TIGERBESPAMON'],'Serangga madu mungil super gesit dengan jarum pembuat lumpuh.'],
    ['MOTHMON','MOTHMON','Mothmon',3,1,'FREE','INSECT','UNCOMMON','insect',null,'MORPHON GUN',122,36,33,26,['OKUWAMON','CANNONBEEMON','GRANKUWAGAMON'],'Ngengat tempur bersenjata senapan serbuk peledak.'],
    ['BUTTERFLYMON','BUTTERFLYMON','Butterflymon',3,1,'FREE','INSECT','UNCOMMON','fairy',null,'SWEET PHEROMONE',120,34,37,25,['LILLYMON','ROSEMON','MAGNAANGEMON'],'Kupu-kupu indah penyebar badai serbuk bercahaya.'],
    ['OWLMON','OWLMON','Owlmon',3,1,'FREE','BIRD','UNCOMMON','bird',null,'MIDNIGHT RING',122,35,36,26,['CROWMON','GARUDAMON','RAVEMON'],'Burung hantu malam pengintai tanpa suara dengan cincin sonik.'],
    ['SWANMON','SWANMON','Swanmon',3,1,'FREE','BIRD','UNCOMMON','bird',null,'DOWN TORNADO',124,34,35,27,['GARUDAMON','PHOENIXMON','VALKYRIMON'],'Angsa anggun bertopi besi yang memanggil badai bulu putih.'],
    ['SETHMON','SETHMON','Sethmon',3,1,'FREE','DARK','RARE','beast_biped',null,'TUSK DRIVER',128,39,34,26,['CERBERUMON','WARGROWLMON','ANUBISMON'],'Binatang mitologi merah bertaring badai api dari gurun kuno.'],
    ['LYNXMON','LYNXMON','Lynxmon',3,1,'FREE','DRAGON','RARE','wolf_quad',null,'THERMAL MANE',124,38,38,24,['FLAREMON','WEREGARURUMON','APOLLOMON'],'Kucing buas bersurai kobaran api abadi yang berlari secepat angin.'],
    ['MOOSEMON','MOOSEMON','Moosemon',3,1,'FREE','BEAST','UNCOMMON','wolf_quad',null,'HORN BLADE',130,36,33,28,['ZUDOMON','WEREGARURUMON','VIKEMON'],'Rusa bertanduk kristal tajam penjaga lembah bersalju.'],
    ['BULLMON','BULLMON','Bullmon',3,1,'FREE','BEAST','UNCOMMON','golem',null,'MATADOR DASH',134,38,30,29,['TRICERAMON','MONZAEMON','TITAMON'],'Banteng lapis baja yang menyeruduk musuh dengan tenaga luar biasa.'],
    ['PEACOCKMON','PEACOCKMON','Peacockmon',3,1,'FREE','HOLY','RARE','bird',null,'RAINBOW SHOWER',124,37,37,26,['GARUDAMON','PHOENIXMON','SERAPHIMON'],'Merak cahaya berkilau pelangi pemancar sinar pemurnian.'],
    ['QUARTZMON_A','QUETZALMON','Quetzalmon',3,1,'FREE','ANCIENT','RARE','serpent',null,'FREEZING WAVE',128,36,36,28,['WINGDRAMON','MAGNAANGEMON','HOLYDRAMON'],'Naga ular bersayap emas dari mitologi kuno penjaga angin suci.'],

    // --- STAGE 4: ULTIMATE ---
    ['METALGREYMON','METALGREYMON','MetalGreymon',4,0,'VACCINE','DRAGON','RARE','dragon_winged','metalgreymon','GIGA DESTROYER',178,54,35,40,['WARGREYMON','VICTORYGREYMON','BLITZGREYMON'],'Cyborg naga bertangan cakar Trident dan rudal organik Giga Destroyer!'],
    ['WARGROWLMON','WARGROWLMON','WarGrowlmon',4,0,'VIRUS','DRAGON','RARE','mecha','wargrowlmon','ATOMIC BLASTER',174,58,36,38,['GALLANTMON','MEGIDRAMON','CHAOSGALLANTMON'],'Naga cyborg merah bermeriam dada ganda dengan bilah pendulum mematikan.'],
    ['WEREGARURUMON','WEREGARURUMON','WereGarurumon',4,0,'VACCINE','BEAST','RARE','beast_biped','weregarurumon','WOLF CLAW',170,50,48,36,['METALGARURUMON','CRESGARURUMON','MIRAGEGAOGAMON'],'Manusia serigala tangkas yang bertarung menggunakan tendangan dan cakar kilat.'],
    ['PAILDRAMON','PAILDRAMON','Paildramon',4,0,'FREE','DRAGON','EPIC','dragon_winged','paildramon','DESPERADO BLASTER',176,53,45,38,['IMPERIALDRAMON','IMPERIALDRAMON_FM','ULFORCEVEEDRAMON'],'Hasil Jogress ExVeemon & Stingmon bersenjata meriam biologis kembar!'],
    ['MAGNAANGEMON','MAGNAANGEMON','MagnaAngemon',4,0,'VACCINE','HOLY','EPIC','angel','magnaangemon','GATE OF DESTINY',184,52,44,42,['SERAPHIMON','CLAVISANGEMON','SLASHA_ANGEMON'],'Malaikat agung bersayap delapan pembuka Gerbang Takdir penyegel kejahatan.'],
    ['MONZAEMON','MONZAEMON','Monzaemon',4,0,'VACCINE','MUTANT','RARE','golem','monzaemon','HEARTS ATTACK',188,47,36,44,['WARGREYMON','SHINMONZAEMON','KINGETEMON'],'Boneka beruang raksasa baik hati yang memancarkan gelombang cinta!'],
    ['GARUDAMON','GARUDAMON','Garudamon',4,0,'VACCINE','BIRD','RARE','bird',null,'WING BLADE',172,52,48,35,['PHOENIXMON','VALKYRIMON','RAVEMON'],'Prajurit elang langit pemanggil bilah burung api dari langit.'],
    ['MEGAKABUTERIMON','MEGAKABUTERIMON','MegaKabuterimon',4,0,'VACCINE','INSECT','RARE','insect',null,'HORN BUSTER',184,53,36,45,['HERCULESKABUTERIMON','TYRANTKABUTERIMON','GRANKUWAGAMON'],'Kumbang merah raksasa bercangkang baja pemancar sinar tanduk dahsyat.'],
    ['LILLYMON','LILLYMON','Lillymon',4,0,'DATA','PLANT','RARE','fairy',null,'FLOWER CANNON',168,49,47,37,['ROSEMON','LOTOSMON','BLOOMLORDMON'],'Peri bunga lembut yang menembakkan meriam kelopak energi tinggi.'],
    ['ZUDOMON','ZUDOMON','Zudomon',4,0,'VACCINE','AQUA','RARE','beast_biped',null,'VULCAN HAMMER',188,54,35,44,['VIKEMON','PLESIOMON','NEPTUNEMON'],'Prajurit laut pemegang palu Thor dari Chrome Digizoid pemanggil petir!'],
    ['ANGEWOMON','ANGEWOMON','Angewomon',4,0,'VACCINE','HOLY','EPIC','angel',null,'CELESTIAL ARROW',176,52,47,40,['OPHANIMON','HOLYDRAMON','MASTEMON'],'Malaikat wanita bersayap delapan pemanah panah cahaya pemusnah kegelapan.'],
    ['DINOBEEMON','DINOBEEMON','Dinobeemon',4,0,'FREE','INSECT','EPIC','insect',null,'HELL MASQUERADE',176,55,46,37,['GRANKUWAGAMON','IMPERIALDRAMON','TYRANTKABUTERIMON'],'Jogress Stingmon & ExVeemon dengan naluri pemburu serangga mematikan!'],
    ['SILPHYMON','SILPHYMON','Silphymon',4,0,'FREE','BIRD','EPIC','bird',null,'STATIC FORCE',172,53,50,36,['VALKYRIMON','PHOENIXMON','DYNASMON'],'Jogress Aquilamon & Gatomon dengan kecepatan supersonik!'],
    ['SHAKKOUMON','SHAKKOUMON','Shakkoumon',4,0,'FREE','HOLY','EPIC','golem',null,'JUSTICE BEAM',196,49,34,50,['VIKEMON','SERAPHIMON','CLAVISANGEMON'],'Jogress Ankylomon & Angemon menyerupai patung suci bercahaya pelangi.'],
    ['RAPIDMON','RAPIDMON','Rapidmon',4,0,'VACCINE','MECHA','RARE','mecha',null,'RAPID FIRE',174,54,48,38,['MEGAGARGOMON','JUSTIMON','METALGARURUMON'],'Kelinci tempur cyborg hijau secepat cahaya dengan rudal pelacak presisi.'],
    ['TAOMON','TAOMON','Taomon',4,0,'DATA','HOLY','RARE','fairy',null,'TALISMAN STAR',174,52,47,40,['SAKUYAMON','KUZUHOMON','MINERVAMON'],'Pendeta rubah ahli ilmu Yin-Yang yang menggambar jimat suci di udara.'],
    ['MYOTISMON','MYOTISMON','Myotismon',4,0,'VIRUS','DARK','EPIC','demon',null,'GRISLY WING',176,56,43,38,['VENOMMYOTISMON','MALOMYOTISMON','BEELZEMON'],'Bangsawan vampir malam penguasa kelelawar gelap dan sihir darah.'],
    ['SKULLGREYMON','SKULLGREYMON','SkullGreymon',4,0,'VIRUS','DARK','RARE','dino',null,'DARK SHOT',178,60,34,36,['MACHINEDRAMON','BLACKWARGREYMON','TITAMON'],'Kerangka naga haus pertarungan yang hanya mengandalkan insting tempur.'],
    ['METALTYRANNOMON','METALTYRANNOMON','MetalTyrannomon',4,0,'VIRUS','MECHA','RARE','mecha',null,'GIGA DESTROYER II',186,54,34,44,['RUSTTYRANNOMON','MACHINEDRAMON','CHAOSDRAMON'],'Dinosaurus lapis baja lengkap yang dibangun untuk menembus pertahanan lawan.'],
    ['MEGADRAMON','MEGADRAMON','MegaDramon',4,0,'VIRUS','MECHA','RARE','dragon_winged',null,'GENOCIDE ATTACK',176,56,42,38,['MACHINEDRAMON','DARKDRAMON','CHAOSDRAMON'],'Naga gelap setengah mesin yang dijuluki Naga Penghancur Langit.'],
    ['GIGADRAMON','GIGADRAMON','GigaDramon',4,0,'DATA','MECHA','RARE','dragon_winged',null,'ENERGY SHOT',180,55,41,40,['MACHINEDRAMON','CHAOSDRAMON','DARKDRAMON'],'Rekan lapis baja besi MegaDramon dengan daya ledak meriam ganda.'],
    ['ANDROMON','ANDROMON','Andromon',4,0,'VACCINE','MECHA','RARE','mecha',null,'SPIRAL SWORD',182,53,39,43,['HIANDROMON','CRANIAMON','JUSTIMON'],'Digimon android pelindung kebenaran pemakai pedang energi Spiral Sword.'],
    ['ETEMON','ETEMON','Etemon',4,0,'VIRUS','MUTANT','RARE','beast_biped',null,'DARK NETWORK',174,51,42,38,['METALETEMON','KINGETEMON','PIEDMON'],'Raja Rock Dunia Digital berkacamata hitam penuh gaya nyentrik!'],
    ['PIXIMON','PIXIMON','Piximon',4,0,'DATA','HOLY','RARE','fairy',null,'PIT BOMB',166,48,50,38,['MARINEANGEMON','SERAPHIMON','JUPITERMON'],'Peri mungil bertombak ajaib yang ahli melatih Digimon muda.'],
    ['MAMEMON','MAMEMON','Mamemon',4,0,'DATA','MUTANT','RARE','baby_round',null,'SMILEY BOMB',168,54,47,39,['PRINCEMAMEMON','BANCHOMAMEMON','METALGARURUMON'],'Digimon kecil bulat tersenyum dengan tinju sekuat meriam raksasa!'],
    ['METALMAMEMON','METALMAMEMON','MetalMamemon',4,0,'DATA','MECHA','RARE','mecha',null,'ENERGETIC BOMB',172,56,46,41,['PRINCEMAMEMON','HIANDROMON','BANCHOMAMEMON'],'Mamemon berlapis Chrome Digizoid dengan meriam tangan Psycho Blaster.'],
    ['DIGITAMAMON','DIGITAMAMON','Digitamamon',4,0,'DATA','MUTANT','RARE','golem',null,'NIGHTMARE SYNDROME',188,50,36,48,['TITAMON','DEVITAMAMON','BELPHEMON'],'Digimon misterius di dalam cangkang telur yang menyimpan kekuatan gelap.'],
    ['PHANTOMON','PHANTOMON','Phantomon',4,0,'VIRUS','DARK','RARE','ghost',null,'SOUL CHOPPER',168,56,46,35,['PIEDMON','BEELZEMON','BARBAMON'],'Malaikat maut berjubah merah pembawa sabit penuai data.'],
    ['LADYDEVIMON','LADYDEVIMON','LadyDevimon',4,0,'VIRUS','DARK','EPIC','demon',null,'DARKNESS WAVE',172,56,47,36,['LILITHMON','MASTEMON','BEELSTARMON'],'Malaikat kegelapan elegan rival abadi Angewomon.'],
    ['SKULLSATAMON','SKULLSATAMON','SkullSatamon',4,0,'VIRUS','DARK','EPIC','demon',null,'NAIL BONE',170,60,48,35,['DAEMON','BEELZEMON','BARBAMON'],'Iblis tengkorak super cepat dengan kekuatan penghancur luar biasa!'],
    ['INFERMON','INFERMON','Infermon',4,0,'UNKNOWN','MUTANT','EPIC','insect',null,'SPIDER SHOOTER',176,58,47,38,['DIABOROMON','ARMAGEDDEMON','MILLENNIUMMON'],'Laba-laba jaringan misterius yang melompat menembus server dunia!'],
    ['LUCEMON_FM','LUCEMON FM','Lucemon Chaos Mode',4,0,'VIRUS','DARK','LEGENDARY','angel',null,'DEAD OR ALIVE',230,76,58,52,['LUCEMON_SM','LUCEMON_X','OGUDOMON'],'Wujud malaikat separuh cahaya & kegelapan, salah satu Seven Great Demon Lords!'],
    ['DORUGREYMON','DORUGREYMON','DoruGreymon',4,0,'DATA','ANCIENT','EPIC','dragon_winged',null,'METAL METEOR',186,58,42,44,['DORUGORAMON','ALPHAMON','EXA_DRAGON'],'Naga merah besar pembawa X-Antibody yang menggetarkan langit.'],
    ['RIZEGREYMON','RIZEGREYMON','RizeGreymon',4,0,'VACCINE','DRAGON','RARE','dragon_winged',null,'TRIDENT REVOLVER',178,56,42,40,['SHINEGREYMON','WARGREYMON','GAIOMON'],'Naga cyborg bersayap merah dan revolver raksasa berlapis baja.'],
    ['MACHGAOGAMON','MACHGAOGAMON','MachGaogamon',4,0,'DATA','BEAST','RARE','beast_biped',null,'WINNING KNUCKLE',174,54,50,37,['MIRAGEGAOGAMON','METALGARURUMON','HEAVYLEOMON'],'Serigala jet berroket punggung dengan pukulan berkecepatan Mach!'],
    ['LILAMON','LILAMON','Lilamon',4,0,'DATA','PLANT','RARE','fairy',null,'LILA SHOWER',170,51,48,38,['ROSEMON','LOTOSMON','BLOOMLORDMON'],'Peri lilac berkekuatan meriam kelopak indah yang memukau.'],
    ['CROWMON','CROWMON','Crowmon',4,0,'VACCINE','BIRD','RARE','bird',null,'SAVAGE EMPEROR',172,54,50,36,['RAVEMON','VALKYRIMON','PHOENIXMON'],'Gagak suci berkaki tiga penguasa bayangan dan petir langit.'],
    ['CHIRINMON','CHIRINMON','Chirinmon',4,0,'VACCINE','HOLY','RARE','wolf_quad',null,'WAVE OF LIGHT',178,53,49,40,['KENTAUROSMON','SERAPHIMON','MITAMAMON'],'Makhluk mitologi qilin emas yang memancarkan aura pemurnian.'],
    ['FLAREMON','FLAREMON','Flaremon',4,0,'VACCINE','COSMIC','EPIC','beast_biped',null,'CRIMSON LION',182,58,46,39,['APOLLOMON','GRACENOVAMON','BANCHOLEOMON'],'Prajurit singa api surya berkecepatan luar biasa dengan tinju membara!'],
    ['CRESCEMON','CRESCEMON','Crescemon',4,0,'DATA','COSMIC','EPIC','beast_biped',null,'LUNATIC DANCE',178,55,51,40,['DIANAMON','GRACENOVAMON','MINERVAMON'],'Prajurit bulan sabit lincah pemakai tombak cahaya bulan biru.'],
    ['SAVIORHACKMON','SAVIORHACKMON','SaviorHackmon',4,0,'DATA','DRAGON','EPIC','knight',null,'TRIDENT SABER',184,59,48,41,['JESMON','ALPHAMON','GALLANTMON'],'Naga pedang merah-putih yang hampir menyandang gelar Royal Knight!'],
    ['CANOWEISSMON','CANOWEISSMON','Canoweissmon',4,0,'VACCINE','COSMIC','EPIC','dragon_winged',null,'METEOR LUX',186,60,48,42,['SIRIUSMON','PROXIMAMON','WARGREYMON'],'Naga bintang putih berkilau seperti gugusan galaksi di angkasa!'],
    ['REGULUSMON','REGULUSMON','Regulusmon',4,0,'VIRUS','DARK','EPIC','dragon_winged',null,'GRAN TRES',188,63,47,41,['ARCTURUSMON','PROXIMAMON','MEGIDRAMON'],'Naga virus merah-hitam bertaring ganas setara kekuatan Mega!'],
    ['BOUTMON','BOUTMON','Boutmon',4,0,'VACCINE','INSECT','RARE','beast_biped',null,'RAIKOU KEN',178,56,49,38,['KAZUCHIMON','ACHILLESMON','JUSTIMON'],'Prajurit petir berbulu kuning yang bertarung dengan tendangan kilat!'],
    ['ANTYLAMON','ANTYLAMON','Antylamon',4,0,'DATA','HOLY','RARE','beast_biped',null,'TREASURE AXE',180,55,47,40,['CHERUBIMON','CHERUBIMON_V','DIANAMON'],'Salah satu Deva pelindung yang tangannya berubah menjadi kapak tajam.'],
    ['CYBERDRAMON','CYBERDRAMON','Cyberdramon',4,0,'VACCINE','MECHA','RARE','dragon_winged',null,'ERASE CLAW',176,58,47,39,['JUSTIMON','DARKDRAMON','ULFORCEVEEDRAMON'],'Pemburu virus berzirah hitam dengan cakar penghapus data!'],
    ['WINGDRAMON','WINGDRAMON','Wingdramon',4,0,'VACCINE','DRAGON','RARE','dragon_winged',null,'BLAZE SONIC',176,55,51,38,['SLAYERDRAMON','EXAMON','ULFORCEVEEDRAMON'],'Naga bersayap biru raksasa yang terbang di lapisan stratosfer.'],
    ['GROUNDRAMON','GROUNDRAMON','Groundramon',4,0,'VIRUS','ANCIENT','RARE','dino',null,'SCRAPELESS CLAW',192,58,34,46,['BREAKDRAMON','EXAMON','RUSTTYRANNOMON'],'Naga penggali raksasa dengan lengan penghancur gunung.'],
    ['KNIGHTMON','KNIGHTMON','Knightmon',4,0,'DATA','MECHA','RARE','knight',null,'BERSERK SWORD',184,56,40,45,['CRANIAMON','CRUSADERMON','GALLANTMON'],'Ksatria besi pembawa pedang raksasa yang setia melayani raja kuat.'],
    ['WISEMON','WISEMON','Wisemon',4,0,'VIRUS','COSMIC','RARE','ghost',null,'PANDORA DIALOGUE',174,54,44,41,['ANCIENTWISEMON','PIEDMON','BARBAMON'],'Cendekiawan misterius penjaga buku ruang dan waktu.'],
    ['MISTYMON','MISTYMON','Mistymon',4,0,'VIRUS','HOLY','RARE','knight',null,'CORE DART',176,56,45,40,['DYNASMON','CRANIAMON','GALLANTMON'],'Ksatria penyihir dari Witchelny yang memadukan pedang dan sihir.'],
    ['CERBERUMON','CERBERUMON','Cerberumon',4,0,'VACCINE','DARK','RARE','wolf_quad',null,'EMERALD BLAZE',180,57,46,39,['ANUBISMON','PLUTOMON','METALGARURUMON'],'Anjing penjaga gerbang Dark Area berkepala tiga api zamrud.'],
    ['MATADORMON','MATADORMON','Matadormon',4,0,'VIRUS','DARK','RARE','demon',null,'THOUSAND ARROW',172,56,49,36,['GRANDRACMON','BEELZEMON','PIEDMON'],'Vampir penari berjubah merah yang menghindari serangan sambil menari.'],
    ['SHOGUNGEKOMON','SHOGUNGEKOMON','ShogunGekomon',4,0,'VIRUS','AQUA','COMMON','golem',null,'MUSICAL FIST',186,50,33,44,['PLESIOMON','VIKEMON','BACCHUSMON'],'Raja katak bersuara guntur penguasa rawa-rawa digital.'],
    ['DRAGOMON','DRAGOMON','Dragomon',4,0,'VIRUS','AQUA','RARE','demon',null,'FORBIDDEN TRIDENT',184,55,40,42,['LEVIAMON','NEPTUNEMON','METALSEADRAMON'],'Makhluk laut dalam misterius pembawa trisula kegelapan samudra.'],
    ['MARINEDEVIMON','MARINEDEVIMON','MarineDevimon',4,0,'VIRUS','AQUA','RARE','demon',null,'GUILTY BLACK',178,54,43,39,['LEVIAMON','VENOMMYOTISMON','METALSEADRAMON'],'Iblis laut bertentakel yang menghuni palung hitam Samudra Net.'],
    ['SCORPIOMON','SCORPIOMON','Scorpiomon',4,0,'DATA','AQUA','COMMON','insect',null,'TAIL BLADE',180,53,39,43,['METALSEADRAMON','HERCULESKABUTERIMON','TYRANTKABUTERIMON'],'Kalajengking laut raksasa penyergap dari dasar pasir.'],
    ['MEGASEADRAMON','MEGASEADRAMON','MegaSeadramon',4,0,'DATA','AQUA','RARE','serpent',null,'LIGHTNING JAVELIN',182,55,42,41,['METALSEADRAMON','LEVIAMON','NEPTUNEMON'],'Naga laut raksasa berhelm Chrome Digizoid pemancar tombak petir!'],
    ['WARUSEADRAMON','WARUSEADRAMON','WaruSeadramon',4,0,'VIRUS','DARK','RARE','serpent',null,'DARK STORM',180,57,42,40,['METALSEADRAMON','LEVIAMON','CHAOSDRAMON'],'Varian jahat MegaSeadramon yang memanggil badai kegelapan laut.'],
    ['TRICERAMON','TRICERAMON','Triceramon',4,0,'DATA','ANCIENT','COMMON','golem',null,'TRI-HORN ATTACK',192,54,34,47,['SPINOMON','DINOREXMON','ULTIMATEBRACHIOMON'],'Dinosaurus bertanduk tiga berkulit baja tak tertembus.'],
    ['MASTERTYRANNOMON','MASTERTYRANNOMON','MasterTyrannomon',4,0,'VACCINE','DRAGON','RARE','dino',null,'MASTER FIRE',186,57,39,43,['WARGREYMON','DINOREXMON','GAIOMON'],'Tyrannomon veteran yang berhasil selamat dari ribuan pertempuran.'],
    ['OKUWAMON','OKUWAMON','Okuwamon',4,0,'VIRUS','INSECT','RARE','insect',null,'SCISSOR ARMS',180,57,43,40,['GRANKUWAGAMON','TYRANTKABUTERIMON','HERCULESKABUTERIMON'],'Kumbang pemburu berdaya jepit sanggup memotong baja murni.'],
    ['CANNONBEEMON','CANNONBEEMON','CannonBeemon',4,0,'VIRUS','INSECT','RARE','insect',null,'NITRO STINGER',184,56,42,43,['TIGERBESPAMON','HERCULESKABUTERIMON','MACHINEDRAMON'],'Benteng terbang lebah siber bersenjata meriam kaliber besar.'],
    ['AEROVEEDRAMON','AEROVEEDRAMON','AeroVeedramon',4,0,'VACCINE','DRAGON','EPIC','dragon_winged',null,'V-WING BLADE',184,58,50,41,['ULFORCEVEEDRAMON','IMPERIALDRAMON','WARGREYMON'],'Naga biru bersayap super cepat yang melesat menembus langit!'],
    ['GRADEMON','GRADEMON','Grademon',4,0,'VACCINE','HOLY','EPIC','knight',null,'CROSS BLADE',184,59,47,42,['ALPHAMON','DURANDAMON','GALLANTMON'],'Ksatria pedang kembar berzirah emas pelindung kedamaian.'],
    ['HISYARYUMON','HISYARYUMON','Hisyaryumon',4,0,'VACCINE','ANCIENT','EPIC','serpent',null,'SEIRYUU BLADE',186,57,46,43,['OURYUMON','ALPHAMON_OURYUKEN','FANGLONGMON'],'Naga langit legendaris bersisik baja samurai pelindung kaisar.'],
    ['DURAMON','DURAMON','Duramon',4,0,'VACCINE','MECHA','RARE','knight',null,'BLADE QUINTET',182,60,46,41,['DURANDAMON','RAGNALOARDMON','GALLANTMON'],'Ksatria pedang emas yang seluruh lengannya berubah menjadi bilah tajam.'],
    ['RAIJILUDOMON','RAIJILUDOMON','RaijiLudomon',4,0,'DATA','MECHA','RARE','knight',null,'LIGHTNING WALL',196,52,38,52,['BRYWELUDRAMON','RAGNALOARDMON','CRANIAMON'],'Benteng petir berjalan dengan perisai energi tak tergoyahkan.'],
    ['SOLOOGARMON','SOLOOGARMON','Soloogarmon',4,0,'VIRUS','BEAST','EPIC','wolf_quad',null,'CRIMSON HOWL',182,59,50,39,['FENRILOOGAMON','METALGARURUMON','PLUTOMON'],'Serigala iblis api merah yang terbakar oleh energi pertempuran.'],
    ['GRANDGALEMON','GRANDGALEMON','GrandGalemon',4,0,'DATA','BIRD','EPIC','bird',null,'GRAND TEMPEST',180,57,52,39,['ZEPHAGAMON','VALKYRIMON','PHOENIXMON'],'Naga burung raksasa pengendali angin topan raksasa!'],
    ['GRAPLEOMON','GRAPLEOMON','GrapLeomon',4,0,'VACCINE','BEAST','RARE','beast_biped',null,'TURBINE FIST',184,57,45,41,['SABERLEOMON','BANCHOLEOMON','HEAVYLEOMON'],'Leomon petarung bela diri berturbin di tangan dan kakinya.'],
    ['ICELEOMON','ICELEOMON','IceLeomon',4,0,'DATA','BEAST','RARE','beast_biped',null,'FIST OF ICE',182,56,45,42,['SABERLEOMON','BANCHOLEOMON','VIKEMON'],'Singa salju berhati dingin dengan pukulan es pembeku.'],
    ['BLOSSOMON','BLOSSOMON','Blossomon',4,0,'DATA','PLANT','COMMON','plant',null,'THORN WHIP',178,51,40,40,['ROSEMON','HYDRAMON','BLOOMLORDMON'],'Bunga raksasa bertentakel sulur dengan kelopak penuh energi.'],
    ['CHERRYMON','CHERRYMON','Cherrymon',4,0,'VIRUS','PLANT','RARE','plant',null,'ILLUSION MIST',188,52,35,45,['PUPPETMON','HYDRAMON','BLOOMLORDMON'],'Pohon tua bijak sekaligus licik penguasa kabut ilusi hutan.'],
    ['DATAMON','DATAMON','Datamon',4,0,'VIRUS','MECHA','RARE','mecha',null,'PLUG BOMB',176,54,41,42,['MACHINEDRAMON','HIANDROMON','DIABOROMON'],'Digimon mesin jenius pengendali chip dan pemrogram virus.'],
    ['METALGREYMON_V','METALGREY V','MetalGreymon (Virus)',4,0,'VIRUS','DARK','RARE','dragon_winged',null,'GIGA DARKNESS',178,57,36,39,['BLACKWARGREYMON','MACHINEDRAMON','CHAOSDRAMON'],'Varian biru-virus MetalGreymon dengan daya hancur lebih liar!'],
    ['EXTYRANNOMON','EXTYRANNOMON','ExTyrannomon',4,0,'VACCINE','MUTANT','RARE','dino',null,'DARK MATTER',184,52,38,44,['WARGREYMON','RUSTTYRANNOMON','KINGETEMON'],'Boneka dinosaurus misterius yang diisi energi gelap dari dalam.'],
    ['SKULLMERAMON','SKULLMERAMON','SkullMeramon',4,0,'DATA','DARK','RARE','demon',null,'HEAVY METAL FIRE',178,58,42,38,['BOLTMON','BEELZEMON','GALLANTMON'],'Raksasa api biru berantai besi yang membakar segala penghalang.'],
    ['BLUE_MERAMON','BLUEMERAMON','BlueMeramon',4,0,'VACCINE','AQUA','RARE','demon',null,'COLD FLAME',176,56,43,39,['BOLTMON','VIKEMON','APOLLOMON'],'Api biru bersuhu ekstrem yang sanggup membakar sekaligus membekukan.'],
    ['GARBAGEMON','GARBAGEMON','Garbagemon',4,0,'VIRUS','MUTANT','COMMON','slime',null,'POOP BAZOOKA',174,50,38,41,['METALETEMON','KINGETEMON','PUPPETMON'],'Digimon dalam tong besi yang membawa bazoka super konyol namun sakit!'],
    ['VERMILIMON','VERMILIMON','Vermilimon',4,0,'DATA','DRAGON','COMMON','dino',null,'VOLCANO SHOT',186,55,36,44,['SPINOMON','RUSTTYRANNOMON','WARGREYMON'],'Kerabat merah menyala Monochromon penghuni kawah gunung berapi.'],
    ['KYUKIMON','KYUKIMON','Kyukimon',4,0,'VIRUS','BEAST','RARE','wolf_quad',null,'BLADE TWISTER',176,56,49,38,['SLASHA_ANGEMON','MINERVAMON','METALGARURUMON'],'Makhluk angin berbilah sabit yang terbang memotong badai.'],
    ['ASURAMON','ASURAMON','Asuramon',4,0,'VACCINE','DRAGON','RARE','demon',null,'ASURA FLAME',182,58,44,41,['VULCANUSMON','MARSMON','TITAMON'],'Prajurit berwajah tiga penguasa api murka, kasih, dan berkah.'],
    ['STIFILMON','STIFILMON','Stefilmon',4,0,'DATA','BEAST','RARE','beast_biped',null,'VERMILION SIGN',178,57,50,39,['RASENMON','BANCHOLEOMON','MIRAGEGAOGAMON'],'Prajurit landak berjubah petir yang melesat secepat sinar!'],

    // --- STAGE 5: MEGA ---
    ['WARGREYMON','WARGREYMON','WarGreymon',5,0,'VACCINE','DRAGON','LEGENDARY','knight','wargreymon','GAIA FORCE',265,82,56,60,['OMNIMON','WARGREYMON_X','OMNIMON_ALTER'],'Prajurit naga puncak berzirah Chrome Digizoid dan Dramon Killers!'],
    ['METALGARURUMON','METALGARURUMON','MetalGarurumon',5,0,'DATA','BEAST','LEGENDARY','wolf_quad','metalgarurumon','ICE WOLF CLAW',260,79,64,58,['OMNIMON','METALGARURUMON_X','OMNIMON_ZWART'],'Serigala cyborg supersonik bersenjata rudal beku mutlak!'],
    ['IMPERIALDRAMON','IMPERIALDRAMON','Imperialdramon DM',5,0,'FREE','DRAGON','LEGENDARY','dragon_winged','imperialdramon','MEGA DEATH',280,84,60,62,['IMPERIALDRAMON_FM','IMPERIALDRAMON_PM'],'Naga kaisar purba raksasa yang sanggup menyelamatkan atau menghancurkan dunia!'],
    ['GALLANTMON','GALLANTMON','Gallantmon',5,0,'VIRUS','HOLY','LEGENDARY','knight','gallantmon','LIGHTNING JOUST',270,85,59,64,['GALLANTMON_CM','GALLANTMON_X'],'Royal Knight pembawa tombak Gram dan perisai Aegis yang sangat terhormat!'],
    ['SERAPHIMON','SERAPHIMON','Seraphimon',5,0,'VACCINE','HOLY','LEGENDARY','angel','seraphimon','SEVEN HEAVENS',285,80,58,66,['SERAPHIMON_X','SHADOWSERAPHIMON'],'Malaikat Agung tertinggi bersayap sepuluh emas pemimpin pasukan langit!'],
    ['PHOENIXMON','PHOENIXMON','Phoenixmon',5,0,'VACCINE','BIRD','EPIC','bird',null,'STARLIGHT EXPLOSION',268,80,66,56,['PHOENIXMON_X','GRACENOVAMON'],'Burung suci bersayap empat emas penguasa segala Digimon burung.'],
    ['HERCULESKABUTERIMON','HERCULESKABUTERI','HerculesKabuterimon',5,0,'VACCINE','INSECT','EPIC','insect',null,'GIGA BLASTER',276,83,57,65,['HERCULESKABUTERI_X','TYRANTKABUTERIMON'],'Raja serangga emas bertanduk ganda penembak petir raksasa!'],
    ['ROSEMON','ROSEMON','Rosemon',5,0,'DATA','PLANT','EPIC','fairy',null,'THORN WHIP',262,79,65,56,['ROSEMON_BM','ROSEMON_X'],'Ratu bunga mawar pemakai cambuk duri bercahaya dan permata Tiferet!'],
    ['VIKEMON','VIKEMON','Vikemon',5,0,'FREE','AQUA','EPIC','beast_biped',null,'ARCTIC BLIZZARD',288,82,54,68,['OMNIMON','NEPTUNEMON'],'Kaisar lautan es pemegang gada kembar Mjolnir penghancur gunung es!'],
    ['OPHANIMON','OPHANIMON','Ophanimon',5,0,'VACCINE','HOLY','LEGENDARY','angel',null,'EDEN JAVELIN',275,80,62,64,['OPHANIMON_FM','OPHANIMON_X','MASTEMON'],'Malaikat wanita agung pembawa kasih sayang dan perisai cahaya suci!'],
    ['HOLYDRAMON','MAGNADRAMON','Magnadramon',5,0,'VACCINE','HOLY','LEGENDARY','serpent',null,'APOCALYPSE',282,81,61,63,['HOLYDRAMON_X','FANGLONGMON'],'Naga suci merah muda salah satu Empat Naga Agung Dunia Digital!'],
    ['GRANKUWAGAMON','GRANKUWAGAMON','GranKuwagamon',5,0,'FREE','INSECT','EPIC','insect',null,'DIMENSION SCISSOR',274,85,60,60,['GRANDISKUWAGAMON','TYRANTKABUTERIMON'],'Kumbang raksasa pemotong dimensi yang menghuni hutan terdalam.'],
    ['VALKYRIMON','VALKYRIMON','Valkyrimon',5,0,'FREE','BIRD','EPIC','knight',null,'FENRIR SWORD',268,82,67,58,['SERAPHIMON','ALPHAMON'],'Ksatria bersayap pembawa pedang es Fenrir dan elang emas Freyja!'],
    ['MEGAGARGOMON','MEGAGARGOMON','MegaGargomon',5,0,'VACCINE','MECHA','EPIC','mecha',null,'MEGA BARRAGE',292,84,52,68,['OMNIMON','HEAVYLEOMON'],'Benteng tempur raksasa penuh meriam rudal berkekuatan gunung!'],
    ['SAKUYAMON','SAKUYAMON','Sakuyamon',5,0,'DATA','HOLY','EPIC','fairy',null,'AMETHYST MANDALA',268,81,66,59,['SAKUYAMON_X','KUZUHOMON'],'Pendeta rubah agung berzirah emas pemurni segala kegelapan.'],
    ['BEELZEMON','BEELZEMON','Beelzemon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'DOUBLE IMPACT',266,89,67,55,['BEELZEMON_BM','BEELZEMON_X'],'Iblis penunggang motor Behemoth, salah satu Seven Great Demon Lords!'],
    ['VENOMMYOTISMON','VENOMMYOTISMON','VenomMyotismon',5,0,'VIRUS','DARK','EPIC','demon',null,'VENOM INFUSE',286,86,54,60,['MALOMYOTISMON','OGUDOMON'],'Wujud monster raksasa Myotismon yang dikuasai naluri kehancuran!'],
    ['MALOMYOTISMON','MALOMYOTISMON','MaloMyotismon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'CRIMSON MIST',282,88,60,62,['OGUDOMON','ARMAGEDDEMON'],'Wujud sejati Myotismon bermeriam bahu Sodom & Gomorrah!'],
    ['MACHINEDRAMON','MACHINEDRAMON','Machinedramon',5,0,'VIRUS','MECHA','LEGENDARY','mecha',null,'GIGA CANNON',295,88,52,70,['CHAOSDRAMON','MILLENNIUMMON'],'Salah satu Dark Masters! Naga mesin murni tersusun dari bagian cyborg terkuat!'],
    ['PIEDMON','PIEDMON','Piedmon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'TRUMP SWORD',265,87,66,56,['APOCALYMON','OGUDOMON'],'Pemimpin Dark Masters! Badut penyihir pemegang empat pedang sakti!'],
    ['PUPPETMON','PUPPETMON','Puppetmon',5,0,'VIRUS','PLANT','EPIC','golem',null,'BULLET HAMMER',264,82,61,58,['APOCALYMON','BLOOMLORDMON'],'Salah satu Dark Masters yang mengendalikan boneka dan palu peledak!'],
    ['METALSEADRAMON','METALSEADRAMON','MetalSeadramon',5,0,'DATA','AQUA','LEGENDARY','serpent',null,'RIVER OF POWER',278,85,60,64,['GIGASEADRAMON','APOCALYMON'],'Salah satu Dark Masters berlapis Chrome Digizoid penguasa Samudra Net!'],
    ['DIABOROMON','DIABOROMON','Diaboromon',5,0,'UNKNOWN','MUTANT','LEGENDARY','demon',null,'WEB WRECKER',272,90,69,56,['ARMAGEDDEMON','DIABOROMON_X'],'Virus internet legendaris yang menggandakan diri dengan kecepatan gila!'],
    ['APOCALYMON','APOCALYMON','Apocalymon',5,0,'UNKNOWN','DARK','MYTHIC','cosmic_titan',null,'DARKNESS ZONE',315,94,60,68,['OMNIMON_MERCIFUL','OGUDOMON'],'Entitas kegelapan puncak yang lahir dari data Digimon yang gagal berevolusi!'],
    ['ALPHAMON','ALPHAMON','Alphamon',5,0,'VACCINE','HOLY','MYTHIC','knight',null,'DIGITALIZE SOUL',300,94,68,70,['ALPHAMON_OURYUKEN'],'Pemimpin misterius Royal Knights pemilik kekuatan Alpha inForce!'],
    ['SHINEGREYMON','SHINEGREYMON','ShineGreymon',5,0,'VACCINE','DRAGON','LEGENDARY','knight',null,'GLORIOUS BURST',274,86,62,60,['SHINEGREYMON_BM','SHINEGREYMON_RM'],'Naga ksatria pembawa Pedang GeoGrey berkekuatan panas matahari!'],
    ['MIRAGEGAOGAMON','MIRAGEGAOGAMON','MirageGaogamon',5,0,'DATA','BEAST','LEGENDARY','knight',null,'FULL MOON BLASTER',268,83,69,58,['MIRAGEGAOGAMON_BM'],'Ksatria serigala biru secepat fatamorgana berzirah Chrome Digizoid!'],
    ['RAVEMON','RAVEMON','Ravemon',5,0,'VACCINE','BIRD','EPIC','bird',null,'BLAST WING',262,84,72,55,['RAVEMON_BM'],'Ninja gagak hitam berkecepatan tinggi dengan pedang Chououmaru!'],
    ['KENTAUROSMON','KENTAUROSMON','Kentaurosmon',5,0,'VACCINE','HOLY','LEGENDARY','knight',null,'BIFROST',278,84,68,66,['ALPHAMON_OURYUKEN'],'Royal Knight berkaki enam penjaga es abadi berzirah Red Digizoid!'],
    ['APOLLOMON','APOLLOMON','Apollomon',5,0,'VACCINE','COSMIC','LEGENDARY','beast_biped',null,'SOLBLASTER',280,88,63,62,['GRACENOVAMON'],'Anggota Olympus XII dewa matahari yang membakar dengan api surya!'],
    ['DIANAMON','DIANAMON','Dianamon',5,0,'DATA','COSMIC','LEGENDARY','fairy',null,'CRESCENT HAKEN',276,84,68,62,['GRACENOVAMON'],'Anggota Olympus XII dewi rembulan penguasa es dan ilusi bulan!'],
    ['JESMON','JESMON','Jesmon',5,0,'DATA','HOLY','LEGENDARY','knight',null,'OS GENERICS',278,90,68,62,['JESMON_GX','JESMON_X'],'Royal Knight termuda yang ditemani tiga roh pedang Atho, René & Por!'],
    ['SIRIUSMON','SIRIUSMON','Siriusmon',5,0,'VACCINE','COSMIC','LEGENDARY','knight',null,'PHOTON BLASTER',276,88,67,60,['PROXIMAMON'],'Naga bintang cahaya berpedang foton ganda penghancur kegelapan!'],
    ['ARCTURUSMON','ARCTURUSMON','Arcturusmon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'BLACK DEATH',280,91,65,60,['PROXIMAMON'],'Wujud puncak kegelapan Gammamon bersenjata meriam bor hitam!'],
    ['KAZUCHIMON','KAZUCHIMON','Kazuchimon',5,0,'VACCINE','INSECT','EPIC','knight',null,'SHIDEN HAKKAI',272,86,68,58,['OMNIMON','JESMON_GX'],'Dewa petir pembawa pedang ganda berkekuatan halilintar langit!'],
    ['CHERUBIMON','CHERUBIMON','Cherubimon (Virtue)',5,0,'VACCINE','HOLY','LEGENDARY','angel',null,'HEAVEN JUDGMENT',285,82,62,66,['CHERUBIMON_X'],'Salah satu Tiga Malaikat Agung penjaga kebijaksanaan Dunia Digital!'],
    ['CHERUBIMON_V','CHERUBIMON VICE','Cherubimon (Vice)',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'LIGHTNING SPEAR',282,87,63,61,['OGUDOMON'],'Sisi gelap Cherubimon yang memanggil tombak petir kehancuran!'],
    ['JUSTIMON','JUSTIMON','Justimon',5,0,'VACCINE','MECHA','EPIC','knight',null,'JUSTICE KICK',272,85,65,60,['ALPHAMON','OMNIMON'],'Pahlawan bertopeng bersyal merah berkekuatan lengan Trinity Arm!'],
    ['SLAYERDRAMON','SLAYERDRAMON','Slayerdramon',5,0,'VACCINE','DRAGON','LEGENDARY','knight',null,'TENRYU ZAN',274,88,68,60,['EXAMON'],'Ksatria naga biru pemakai pedang cambuk raksasa Fragarach!'],
    ['BREAKDRAMON','BREAKDRAMON','Breakdramon',5,0,'VIRUS','MECHA','LEGENDARY','mecha',null,'DESTROY RUSH',298,89,50,70,['EXAMON'],'Naga mesin buldoser raksasa yang meruntuhkan pegunungan dalam sekejap!'],
    ['ULFORCEVEEDRAMON','ULFORCEVEEDRA','UlforceVeedramon',5,0,'VACCINE','DRAGON','LEGENDARY','knight',null,'SHINING V-FORCE',278,87,74,62,['ULFORCE_FM','ULFORCE_X'],'Royal Knight tercepat di dunia dengan kemampuan regenerasi instan Ulforce!'],
    ['CRANIAMON','CRANIAMON','Craniamon',5,0,'VACCINE','MECHA','LEGENDARY','knight',null,'END WALTZ',292,85,59,74,['CRANIAMON_X'],'Royal Knight paling disiplin pemegang perisai absolut Avalon!'],
    ['DYNASMON','DYNASMON','Dynasmon',5,0,'DATA','DRAGON','LEGENDARY','dragon_winged',null,'DRAGON COLLIDER',278,89,65,61,['DYNASMON_X'],'Royal Knight naga bersayap wyvern dengan kekuatan roh naga dahsyat!'],
    ['CRUSADERMON','CRUSADERMON','Crusadermon',5,0,'VIRUS','HOLY','LEGENDARY','knight',null,'SPIRAL MASQUERADE',268,85,69,60,['CRUSADERMON_X'],'Royal Knight anggun berzirah merah muda pemakai pita pedang tajam!'],
    ['LEOPARDMON','LEOPARDMON','Leopardmon',5,0,'DATA','BEAST','LEGENDARY','knight',null,'ERNST WELLER',272,85,71,61,['LEOPARDMON_LM','LEOPARDMON_X'],'Ahli strategi terhebat Royal Knights yang mampu berubah ke Leopard Mode!'],
    ['GANKOOMON','GANKOOMON','Gankoomon',5,0,'DATA','HOLY','LEGENDARY','knight',null,'TABLE FLIP',286,89,62,65,['GANKOOMON_X'],'Royal Knight guru Jesmon yang ditemani roh api Hinukamuy!'],
    ['EXAMON','EXAMON','Examon',5,0,'DATA','DRAGON','MYTHIC','dragon_winged',null,'PENDRAGON GLORY',325,96,64,72,['EXAMON_X'],'Kaisar Naga Terbesar dan Royal Knight paling kolosal di Dunia Digital!'],
    ['CHAOSDRAMON','CHAOSDRAMON','Chaosdramon',5,0,'VIRUS','MECHA','LEGENDARY','mecha',null,'HYPER MUGEN',296,90,56,70,['CHAOSDRAMON_X','MILLENNIUMMON'],'Evolusi merah Chrome Digizoid dari Machinedramon berkekuatan mengerikan!'],
    ['BLACKWARGREYMON','BLKWARGREYMON','BlackWarGreymon',5,0,'VIRUS','DARK','LEGENDARY','knight',null,'TERRA DESTROYER',272,88,59,62,['BLACKWARGREY_X','OMNIMON_ZWART'],'Prajurit naga hitam yang mencari makna keberadaannya di dunia!'],
    ['METALETEMON','METALETEMON','MetalEtemon',5,0,'VIRUS','MECHA','EPIC','mecha',null,'DARK SPIRITS',282,82,58,68,['KINGETEMON'],'Etemon yang tubuhnya dilapisi Chrome Digizoid sehingga super keras!'],
    ['SABERLEOMON','SABERLEOMON','SaberLeomon',5,0,'DATA','BEAST','EPIC','wolf_quad',null,'INFINITE ARROW',272,86,68,58,['BANCHOLEOMON','HEAVYLEOMON'],'Singa bertaring pedang purba super cepat pemangsa virus jahat!'],
    ['BANCHOLEOMON','BANCHOLEOMON','BanchoLeomon',5,0,'VACCINE','BEAST','LEGENDARY','knight',null,'FLASH BANCHO',280,89,66,62,['CHAOSMON'],'Singa berjaket Gakuran pemimpin geng keadilan para Bancho!'],
    ['BANCHOSTINGMON','BANCHOSTING','BanchoStingmon',5,0,'FREE','INSECT','EPIC','insect',null,'BLOODY FINISH',268,88,69,57,['CHAOSMON'],'Anggota Bancho serangga berjaket merah yang bertarung penuh harga diri!'],
    ['BANCHOLILLYMON','BANCHOLILLY','BanchoLillymon',5,0,'DATA','PLANT','EPIC','fairy',null,'TWIN YO-YO',266,85,68,58,['BLOOMLORDMON'],'Anggota Bancho bunga pemakai yoyo raksasa pembela yang lemah!'],
    ['BANCHOMAMEMON','BANCHOMAMEMON','BanchoMamemon',5,0,'DATA','MUTANT','EPIC','baby_round',null,'GOLD RUSH BAT',270,86,66,60,['CHAOSMON'],'Anggota Bancho kecil bersenjata pemukul bisbol baja!'],
    ['BOLTMON','BOLTMON','Boltmon',5,0,'DATA','MECHA','EPIC','golem',null,'TOMAHAWK STEINER',286,86,55,64,['HIANDROMON','CHAOSDRAMON'],'Raksasa cyborg hijau berkapak tempur yang berhati lembut.'],
    ['MARINEANGEMON','MARINEANGEMON','MarineAngemon',5,0,'VACCINE','AQUA','EPIC','fairy',null,'OCEAN LOVE',265,76,66,64,['NEPTUNEMON','SERAPHIMON'],'Malaikat laut mungil pemancar gelembung kasih penyembuh luka!'],
    ['PLESIOMON','PLESIOMON','Plesiomon',5,0,'DATA','AQUA','EPIC','serpent',null,'SORROW BLUE',282,81,62,64,['AEGISDRAMON','NEPTUNEMON'],'Naga laut putih legendaris yang hanya muncul di lautan berkabut.'],
    ['PRINCEMAMEMON','PRINCEMAMEMON','PrinceMamemon',5,0,'DATA','MUTANT','EPIC','baby_round',null,'SMILEY WARHEAD',274,80,62,64,['KINGETEMON'],'Pangeran para Mamemon bermahkota emas yang suka berpesta!'],
    ['KINGETEMON','KINGETEMON','KingEtemon',5,0,'VIRUS','MUTANT','EPIC','beast_biped',null,'MONKEY WRENCH',278,83,61,63,['METALETEMON'],'Raja segala Etemon berjubah kerajaan dengan gaya paling sombong!'],
    ['LILITHMON','LILITHMON','Lilithmon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'PHANTOM PAIN',268,89,67,58,['LILITHMON_X','OGUDOMON'],'Dewi kegelapan memikat, salah satu Seven Great Demon Lords!'],
    ['LEVIAMON','LEVIAMON','Leviamon',5,0,'VIRUS','AQUA','LEGENDARY','serpent',null,'ROSTRUM',302,91,54,68,['LEVIAMON_X','OGUDOMON'],'Buaya laut kolosal pemangsa Samudra Net, anggota Seven Great Demon Lords!'],
    ['BELPHEMON','BELPHEMON','Belphemon RM',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'GIFT OF DARKNESS',294,92,58,64,['BELPHEMON_X','OGUDOMON'],'Iblis murka pemecah rantai waktu, anggota Seven Great Demon Lords!'],
    ['BARBAMON','BARBAMON','Barbamon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'DEATH LURE',274,89,61,62,['BARBAMON_X','OGUDOMON'],'Penyihir iblis serakah pemegang tongkat Death Lure!'],
    ['DAEMON','DAEMON','Daemon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'FLAME INFERNO',288,91,62,65,['DAEMON_X','OGUDOMON'],'Pemimpin pasukan iblis Dark Area bertanduk raksasa!'],
    ['LUCEMON_SM','LUCEMON SM','Lucemon Shadowlord',5,0,'VIRUS','DARK','MYTHIC','dragon_winged',null,'DIVINE ATONEMENT',318,95,66,70,['OGUDOMON'],'Naga hitam pemusnah dunia pembawa bola kegelapan Gehenna!'],
    ['BEELSTARMON','BEELSTARMON','Beelstarmon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'FLY BULLET',268,88,69,57,['BEELSTARMON_X'],'Penembak jitu elegan Tiga Musketeer pemakai pistol kembar Rizoma!'],
    ['MASTEMON','MASTEMON','Mastemon',5,0,'VACCINE','HOLY','MYTHIC','angel',null,'CHAOS DEGRADATION',296,92,69,66,['ORDINARYMON','SERAPHIMON'],'Jogress Angewomon & LadyDevimon! Malaikat penyatu cahaya dan kegelapan!'],
    ['MINERVAMON','MINERVAMON','Minervamon',5,0,'VIRUS','ANCIENT','LEGENDARY','knight',null,'STRIKE ROLL',270,88,69,58,['MERVAMON','MINERVAMON_X'],'Anggota Olympus XII bertubuh mungil namun mengayunkan pedang raksasa Olympia!'],
    ['MARSMON','MARSMON','Marsmon',5,0,'VACCINE','BEAST','LEGENDARY','beast_biped',null,'CORONA SANCTIONS',280,89,65,62,['JUPITERMON'],'Anggota Olympus XII dewa perang pantera api ahli gulat!'],
    ['NEPTUNEMON','NEPTUNEMON','Neptunemon',5,0,'VACCINE','AQUA','LEGENDARY','knight',null,'VORTEX PENETRATE',284,86,64,65,['JUPITERMON'],'Anggota Olympus XII dewa samudra pembawa tombak King Bite!'],
    ['VULCANUSMON','VULCANUSMON','Vulcanusmon',5,0,'DATA','MECHA','LEGENDARY','mecha',null,'BOMBER ART',290,87,56,69,['JUPITERMON'],'Anggota Olympus XII pandai besi agung pembuat senjata legendaris!'],
    ['BACCHUSMON','BACCHUSMON','Bacchusmon',5,0,'VIRUS','MUTANT','LEGENDARY','golem',null,'PARADISE BREW',292,84,56,67,['JUPITERMON'],'Anggota Olympus XII peracik ramuan buah digital yang periang!'],
    ['JUPITERMON','JUPITERMON','Jupitermon',5,0,'VACCINE','HOLY','MYTHIC','knight',null,'MABOLT',304,93,68,68,['JUPITERMON_WM'],'Pemimpin Olympus XII dewa petir pembawa palu kembar halilintar!'],
    ['PLUTOMON','PLUTOMON','Plutomon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'HELLS GATE',288,91,64,64,['OGUDOMON'],'Penguasa dunia bawah yang menghukum kejahatan dengan kegelapan mutlak!'],
    ['TITAMON','TITAMON','Titamon',5,0,'VIRUS','ANCIENT','EPIC','demon',null,'SOUL GAMBLER',292,89,57,64,['TITAMON_X'],'Prajurit raksasa yang lahir dari dendam para Digimon terkalahkan!'],
    ['DORUGORAMON','DORUGORAMON','Dorugoramon',5,0,'DATA','DRAGON','LEGENDARY','dragon_winged',null,'BRAVE METAL',294,91,63,67,['ALPHAMON_OURYUKEN'],'Perwujudan kehancuran naga X-Antibody yang menggetarkan bumi!'],
    ['OURYUMON','OURYUMON','Ouryumon',5,0,'VACCINE','ANCIENT','LEGENDARY','dragon_winged',null,'GOLDEN ARMOR',292,92,65,66,['ALPHAMON_OURYUKEN'],'Naga emas samurai legendaris yang dapat bertransformasi menjadi pedang Ouryuken!'],
    ['DURANDAMON','DURANDAMON','Durandamon',5,0,'VACCINE','MECHA','LEGENDARY','knight',null,'ZWEI GLANZ',280,91,66,62,['RAGNALOARDMON'],'Puncak evolusi Zubamon: pedang suci emas pemotong segala materi!'],
    ['BRYWELUDRAMON','BRYWELUDRAMON','BryweLudramon',5,0,'DATA','MECHA','LEGENDARY','dragon_winged',null,'BLAST FIREWALL',306,84,56,78,['RAGNALOARDMON'],'Puncak evolusi Ludomon: perisai api naga yang tak tertembus!'],
    ['FENRILOOGAMON','FENRILOOGAMON','Fenriloogamon',5,0,'VIRUS','BEAST','LEGENDARY','wolf_quad',null,'HOWLING CANNON',278,90,70,60,['FENRILOOGA_TAKE'],'Serigala iblis api merah-biru pemangsa bintang dari mitologi kuno!'],
    ['ZEPHAGAMON','ZEPHAGAMON','Zephagamon',5,0,'DATA','BIRD','LEGENDARY','knight',null,'TEMPEST BLADE',274,88,73,60,['VALKYRIMON'],'Ksatria naga angin hijau penunggang topan yang menebas langit!'],
    ['HEAVYLEOMON','HEAVYLEOMON','HeavyLeomon',5,0,'VACCINE','MECHA','EPIC','mecha',null,'BARRAGE SWEEP',296,86,54,70,['CHAOSMON'],'Singa lapis baja tempur berat berkekuatan benteng baja!'],
    ['HYDRAMON','HYDRAMON','Hydramon',5,0,'VIRUS','PLANT','EPIC','serpent',null,'CORRUPT FRUIT',286,86,58,64,['BLOOMLORDMON'],'Naga tumbuhan berkepala banyak penguasa hutan purba!'],
    ['BLOOMLORDMON','BLOOMLORDMON','BloomLordmon',5,0,'VACCINE','PLANT','LEGENDARY','knight',null,'GRAN DEL SOL',278,87,66,63,['ROSEMON_BM'],'Ksatria peri bunga pembawa tombak cahaya matahari yang megah!'],
    ['GAIOMON','GAIOMON','Gaiomon',5,0,'VIRUS','DRAGON','LEGENDARY','knight',null,'GAIA REACTOR',276,90,66,61,['GAIOMON_IM'],'Naga samurai hitam keturunan spesies Greymon pembawa pedang Kikurin!'],
    ['RUSTTYRANNOMON','RUSTTYRANNOMON','RustTyrannomon',5,0,'VIRUS','MECHA','LEGENDARY','mecha',null,'TERROR CLUSTER',298,89,52,70,['CHAOSDRAMON'],'Dinosaurus raksasa berkarat merah bermeriam elektromagnetik kolosal!'],
    ['DARKDRAMON','DARKDRAMON','Darkdramon',5,0,'VIRUS','DARK','LEGENDARY','dragon_winged',null,'DARK ROAR',280,91,67,60,['CHAOSMON'],'Naga cyborg rahasia D-Brigade pemegang tombak Gigastick Lance!'],
    ['HIANDROMON','HIANDROMON','HiAndromon',5,0,'VACCINE','MECHA','EPIC','mecha',null,'ATOMIC RAY',284,84,60,67,['CRANIAMON'],'Evolusi sempurna Andromon berlapis Chrome Digizoid hitam!'],
    ['ANUBISMON','ANUBISMON','Anubismon',5,0,'VACCINE','HOLY','EPIC','beast_biped',null,'PYRAMID POWER',274,84,66,62,['PLUTOMON','SERAPHIMON'],'Penjaga gerbang Dark Area penentu reinkarnasi Digitama!'],
    ['TYRANTKABUTERIMON','TYRANTKABUTERI','TyrantKabuterimon',5,0,'VIRUS','INSECT','LEGENDARY','insect',null,'SHINE OF BEE',288,89,61,66,['EXAMON'],'Raja segala serangga yang mampu mengendalikan seluruh Digimon serangga!'],
    ['TIGERBESPAMON','TIGERVESPAMON','TigerVespamon',5,0,'VIRUS','INSECT','EPIC','insect',null,'MACH STINGER V',270,87,70,58,['TYRANTKABUTERIMON'],'Ksatria lebah elit berpedang ganda pengawal Royal Base!'],
    ['LOTOSMON','LOTOSMON','Lotosmon',5,0,'DATA','PLANT','EPIC','fairy',null,'SEVEN FANTASIA',268,81,65,60,['ROSEMON_BM'],'Peri bunga teratai pembawa tongkat penyembuh mimpi!'],
    ['KUZUHOMON','KUZUHOMON','Kuzuhamon',5,0,'DATA','DARK','EPIC','fairy',null,'URAI MANDALA',270,83,66,60,['SAKUYAMON_X'],'Varian ungu Sakuyamon ahli sihir bayangan dan roh!'],
    ['DINOREXMON','DINOREXMON','Dinorexmon',5,0,'DATA','ANCIENT','EPIC','dino',null,'SPLICE CLAW',286,88,61,62,['EXAMON'],'Raja dinosaurus bercakar raksasa yang tak terkalahkan di daratan!'],
    ['SPINOMON','SPINOMON','Spinomon',5,0,'VIRUS','ANCIENT','EPIC','dino',null,'BLUE PROMINENCE',284,89,60,64,['EXAMON'],'Dinosaurus berpunggung pisau baja setajam silet!'],
    ['ULTIMATEBRACHIOMON','ULTIBRACHIO','UltimateBrachiomon',5,0,'DATA','MECHA','EPIC','golem',null,'ULTIMATE QUAKE',308,85,48,74,['BREAKDRAMON'],'Dinosaurus raksasa pembuat gempa bumi di setiap langkahnya!'],
    ['GRANDRACMON','GRANDRACMON','GranDracmon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'CRYSTAL REV',284,90,66,62,['OGUDOMON'],'Raja segala vampir yang bahkan ditakuti oleh Seven Great Demon Lords!'],
    ['VICTORYGREYMON','VICTORYGREYMON','VictoryGreymon',5,0,'VACCINE','DRAGON','LEGENDARY','knight',null,'DRAMON BREAKER',282,91,63,64,['OMNIMON'],'Varian WarGreymon pemegang pedang raksasa Dramon Breaker!'],
    ['BLITZGREYMON','BLITZGREYMON','BlitzGreymon',5,0,'VIRUS','MECHA','LEGENDARY','mecha',null,'PLASMA STAKE',282,89,61,66,['OMNIMON_ALTER'],'Varian WarGreymon listrik bersenjata meriam plasma kembar!'],
    ['CRESGARURUMON','CRESGARURUMON','CresGarurumon',5,0,'DATA','BEAST','LEGENDARY','knight',null,'YELLOW BEAST',276,88,68,62,['OMNIMON_ALTER'],'Varian MetalGarurumon berkaki dua pemegang tombak bulan sabit emas!'],
    ['CLAVISANGEMON','CLAVISANGEMON','ClavisAngemon',5,0,'VACCINE','HOLY','LEGENDARY','angel',null,'THE KEY',284,86,63,66,['SERAPHIMON'],'Malaikat penjaga gerbang Zenith pembawa Kunci raksasa!'],
    ['SLASHA_ANGEMON','SLASHANGEMON','SlashAngemon',5,0,'VACCINE','HOLY','EPIC','angel',null,'HEAVEN RIPPER',274,89,68,60,['SERAPHIMON'],'Malaikat pedang bersayap pisau baja pemotong pasukan virus!'],
    ['MITAMAMON','MITAMAMON','Mitamamon',5,0,'VACCINE','HOLY','LEGENDARY','wolf_quad',null,'SOUL DANCE',278,86,69,62,['FANGLONGMON'],'Rubah suci pembawa api pemurni bagi jiwa-jiwa yang tersesat!'],
    ['ACHILLESMON','ACHILLESMON','Achillesmon',5,0,'VIRUS','BEAST','EPIC','knight',null,'AXEL SHOOTER',272,87,71,59,['KAZUCHIMON'],'Prajurit kilat berlari secepat angin dengan tombak petir!'],
    ['RASENMON','RASENMON','Rasenmon',5,0,'DATA','BEAST','LEGENDARY','knight',null,'SPIRAL VANISH',280,90,70,61,['OMNIMON'],'Wujud puncak Herissmon dengan energi spiral petir tak terbatas!'],
    ['SHINMONZAEMON','SHINMONZAEMON','ShinMonzaemon',5,0,'VACCINE','MUTANT','EPIC','golem',null,'LOVELY CRASH',288,83,58,66,['KINGETEMON'],'Evolusi puncak Monzaemon dengan kekuatan pelukan super!'],
    ['DEVITAMAMON','DEVITAMAMON','Devitamamon',5,0,'DATA','DARK','EPIC','golem',null,'BLACK GALE',290,87,56,66,['OGUDOMON'],'Cangkang telur terkutuk yang menyimpan kekuatan neraka di dalamnya!'],
    ['GIGASEADRAMON','GIGASEADRAMON','GigaSeadramon',5,0,'DATA','AQUA','LEGENDARY','serpent',null,'GIGA SEA DESTROY',296,88,60,68,['AEGISDRAMON'],'Kapal induk naga laut terbesar di seluruh Samudra Net!'],
    ['AEGISDRAMON','AEGISDRAMON','Aegisdramon',5,0,'VACCINE','AQUA','LEGENDARY','dragon_winged',null,'SHINE BREAKER',294,89,64,70,['OMNIMON'],'Naga samudra emas pelindung laut berkekuatan perisai abadi!'],
    ['GRANDISKUWAGAMON','GRANDISKUWAGA','GrandisKuwagamon',5,0,'FREE','INSECT','LEGENDARY','knight',null,'GRANDIS SCISSOR',278,91,67,62,['TYRANTKABUTERIMON'],'Ksatria kumbang hitam pembawa cakar pemotong dimensi!'],
    ['ANCIENTWISEMON','ANCIENTWISE','AncientWisemon',5,0,'VIRUS','COSMIC','LEGENDARY','mecha',null,'LAPLACE DEMON',284,88,61,67,['SUSANOOMON'],'Salah satu Sepuluh Prajurit Legendaris penjaga cermin dimensi!'],
    ['MERVAMON','MERVAMON','Mervamon',5,0,'VIRUS','ANCIENT','LEGENDARY','knight',null,'NIGHT STALKER',278,90,69,61,['JUPITERMON'],'Wujud dewasa Minervamon yang lebih anggun, bijak, dan mematikan!'],
    ['MILLENNIUMMON','MILLENNIUMMON','Millenniummon',5,0,'VIRUS','COSMIC','MYTHIC','chimera',null,'TIME UNLIMITED',315,96,65,70,['ZEEDMILLENNIUM'],'Jogress Machinedramon & Kimeramon! Monster ruang-waktu yang ditakuti!'],
    ['CHAOSMON','CHAOSMON','Chaosmon',5,0,'VACCINE','COSMIC','MYTHIC','knight',null,'BANTYO BLADE',308,98,72,62,['CHAOSMON_VA'],'Jogress mustahil BanchoLeomon & Darkdramon berkekuatan luar biasa!'],
    ['IMPERIALDRAMON_FM','IMPERIALDRA FM','Imperialdramon FM',5,0,'FREE','DRAGON','MYTHIC','knight',null,'POSITRON LASER',302,94,68,68,['IMPERIALDRAMON_PM'],'Fighter Mode! Wujud tempur humanoid Imperialdramon pembawa Positron Laser!'],

    // --- STAGE 6: ULTRA / BURST / JOGRESS LEGENDS ---
    ['OMNIMON','OMNIMON','Omnimon',6,0,'VACCINE','HOLY','MYTHIC','knight','omnimon','TRANSCENDENT SWORD',355,108,76,78,['OMNIMON_X','OMNIMON_MERCIFUL'],'Royal Knight legendaris hasil Jogress WarGreymon & MetalGarurumon!'],
    ['OMNIMON_ZWART','OMNIMON ZWART','Omnimon Zwart',6,0,'VACCINE','DARK','MYTHIC','knight',null,'DARK GARURU CANNON',360,110,75,80,['OMNIMON_MERCIFUL'],'Omnimon berlapis Black Digitron dengan daya tahan dan serangan lebih buas!'],
    ['OMNIMON_ALTER','OMNIMON ALTER-S','Omnimon Alter-S',6,0,'VIRUS','COSMIC','MYTHIC','knight',null,'GREY CANNON',362,112,77,78,['OMNIMON_MERCIFUL'],'Hasil Jogress BlitzGreymon & CresGarurumon dengan meriam plasma & pedang es!'],
    ['OMNIMON_MERCIFUL','OMNIMON MM','Omnimon Merciful Mode',6,0,'VACCINE','HOLY','MYTHIC','angel',null,'FEARFUL SLASH',390,120,84,84,[],'Wujud bersayap cahaya putih Omnimon pembawa kedamaian mutlak!'],
    ['IMPERIALDRAMON_PM','IMPERIALDRA PM','Imperialdramon PM',6,0,'VACCINE','HOLY','MYTHIC','knight',null,'OMNI BLADE',380,116,80,82,[],'Paladin Mode! Pendiri para Royal Knights pemegang Pedang Omni!'],
    ['GALLANTMON_CM','GALLANTMON CM','Gallantmon Crimson',6,0,'VACCINE','HOLY','MYTHIC','angel',null,'QUO VADIS',372,116,81,79,[],'Wujud zirah merah menyala bersayap cahaya pengubah dimensi!'],
    ['BEELZEMON_BM','BEELZEMON BM','Beelzemon Blast Mode',6,0,'VIRUS','DARK','MYTHIC','demon',null,'CHAOS FLARE',366,118,83,74,[],'Beelzemon bersayap hitam bermata hijau dan meriam blaster lengan kanan!'],
    ['SHINEGREYMON_BM','SHINEGREY BM','ShineGreymon Burst',6,0,'VACCINE','DRAGON','MYTHIC','angel',null,'FINAL SHINING',370,117,79,76,[],'Burst Mode! Tubuh terbungkus api surya murni berpedang dan perisai api!'],
    ['SHINEGREYMON_RM','SHINEGREY RM','ShineGreymon Ruin',6,0,'VIRUS','DARK','MYTHIC','demon',null,'TORRID WHITE',368,120,77,72,[],'Wujud kehancuran gelap ShineGreymon yang membakar segalanya!'],
    ['MIRAGEGAOGAMON_BM','MIRAGEGAO BM','MirageGaogamon BM',6,0,'DATA','BEAST','MYTHIC','knight',null,'FINAL MIRAGE',364,113,85,76,[],'Burst Mode! Pembawa gada rantai cahaya bulan berkecepatan cahaya!'],
    ['ROSEMON_BM','ROSEMON BM','Rosemon Burst Mode',6,0,'DATA','PLANT','MYTHIC','angel',null,'AGUICHANT LEVRES',360,112,82,78,[],'Burst Mode! Dikelilingi aura kelopak kasih sayang penyembuh dan pemusnah!'],
    ['RAVEMON_BM','RAVEMON BM','Ravemon Burst Mode',6,0,'VACCINE','BIRD','MYTHIC','angel',null,'CRIMSON FORMATION',358,115,88,73,[],'Burst Mode! Bersayap aura ungu berkecepatan tak kasat mata!'],
    ['ALPHAMON_OURYUKEN','ALPHA OURYUKEN','Alphamon Ouryuken',6,0,'VACCINE','HOLY','MYTHIC','knight',null,'ULTIMATE WAR BLADE',392,122,84,86,[],'Alphamon bersayap emas pembawa Pedang Kaisar Naga Ouryuken!'],
    ['SUSANOOMON','SUSANOOMON','Susanoomon',6,0,'VACCINE','COSMIC','MYTHIC','cosmic_titan',null,'CELESTIAL BLADE',388,120,82,84,[],'Dewa penghancur & pencipta ulang jaringan yang lahir dari 10 Roh Legendaris!'],
    ['ARMAGEDDEMON','ARMAGEDDEMON','Armageddemon',6,0,'UNKNOWN','DARK','MYTHIC','cosmic_titan',null,'DESTINY DESTROYER',382,118,74,84,[],'Raksasa mutan yang lahir dari jutaan salinan Diaboromon!'],
    ['ZEEDMILLENNIUM','ZEEDMILLENNIUM','ZeedMillenniummon',6,0,'VIRUS','COSMIC','MYTHIC','cosmic_titan',null,'TIME DESTROYER',398,124,80,86,[],'Monster ruang-waktu absolut yang terbelenggu oleh rantai segel dimensi!'],
    ['OGUDOMON','OGUDOMON','Ogudomon',6,0,'VIRUS','DARK','MYTHIC','cosmic_titan',null,'ORATIO GRANDIOLO',394,121,76,88,[],'Inkarnasi gabungan seluruh dosa Seven Great Demon Lords berkaki tujuh pedang!'],
    ['FANGLONGMON','FANGLONGMON','Fanglongmon',6,0,'DATA','ANCIENT','MYTHIC','dragon_winged',null,'TAIKYOKU',390,119,78,88,[],'Kaisar Empat Makhluk Suci berlapis sisik emas Huanglong Ore!'],
    ['GRACENOVAMON','GRACENOVAMON','GraceNovamon',6,0,'VACCINE','COSMIC','MYTHIC','cosmic_titan',null,'CALYX',396,123,84,85,[],'Jogress Apollomon & Dianamon! Entitas galaksi hidup sebesar tata surya!'],
    ['RAGNALOARDMON','RAGNALOARDMON','RagnaLoardmon',6,0,'VIRUS','MECHA','MYTHIC','knight',null,'DIRECT SMASHER',384,120,79,86,[],'Jogress Durandamon & BryweLudramon! Ksatria Pedang & Perisai Mutlak!'],
    ['PROXIMAMON','PROXIMAMON','Proximamon',6,0,'VIRUS','COSMIC','MYTHIC','cosmic_titan',null,'EXTINCTION CLOUD',386,122,83,82,[],'Jogress Siriusmon & Arcturusmon! Naga pencipta sekaligus penghancur semesta!'],
    ['FENRILOOGA_TAKE','FENRI TAKEMIKA','Fenrilooga Takemikazuchi',6,0,'VACCINE','BEAST','MYTHIC','knight',null,'TAKEMIKAZUCHI',380,119,86,80,[],'Jogress Fenriloogamon & Kazuchimon! Pendekar serigala pedang petir!'],
    ['CHAOSMON_VA','CHAOSMON VA','Chaosmon Valdur Arm',6,0,'VACCINE','HOLY','MYTHIC','knight',null,'AURORA BLASTER',378,121,84,78,[],'Chaosmon berlengan Valdurmon pemancar meriam cahaya pemurni!'],
    ['ULFORCE_FM','ULFORCE FM','UlforceVeedramon FM',6,0,'VACCINE','DRAGON','MYTHIC','knight',null,'ULFORCE SABER',382,118,90,80,[],'Future Mode! Kekuatan masa depan yang melampaui batas ruang dan waktu!'],
    ['JESMON_GX','JESMON GX','Jesmon GX',6,0,'DATA','HOLY','MYTHIC','knight',null,'KNIGHTS INTRUDER',398,125,86,86,[],'Wujud puncak Royal Knights yang meminjam kekuatan seluruh 13 ksatria!'],
    ['SHOUTMON_X7','SHOUTMON X7 SM','Shoutmon X7 Superior',6,0,'DATA','HOLY','MYTHIC','angel',null,'FINAL XROS BLADE',395,124,84,84,[],'Ksatria emas gabungan harapan seluruh Digimon Dunia Digital!'],
    ['JUPITERMON_WM','JUPITERMON WM','Jupitermon Wrath Mode',6,0,'VACCINE','HOLY','MYTHIC','cosmic_titan',null,'KERAUNOS',388,122,83,84,[],'Wujud murka pemimpin Olympus XII terbungkus badai petir keemasan!'],
    ['OPHANIMON_FM','OPHANIMON FM','Ophanimon Falldown',6,0,'VIRUS','DARK','MYTHIC','demon',null,'FLAME HELL SCYTHE',368,116,80,78,[],'Wujud kegelapan Ophanimon pembawa sabit api keputusasaan!'],
    ['CHAOSGALLANTMON','CHAOSGALLANT','ChaosGallantmon',5,0,'VIRUS','DARK','LEGENDARY','knight',null,'JUDECCA PRISON',274,88,60,62,['MEGIDRAMON','GALLANTMON_CM'],'Sisi gelap Gallantmon berzirah hitam dengan kekuatan Digital Hazard!'],
    ['MEGIDRAMON','MEGIDRAMON','Megidramon',5,0,'VIRUS','DRAGON','MYTHIC','dragon_winged',null,'MEGIDDO FLAME',308,96,62,66,['MEGIDRAMON_X'],'Salah satu Empat Naga Agung! Keberadaannya saja mengguncang Dunia Digital!'],
    ['GAIOMON_IM','GAIOMON ITTO','Gaiomon Itto Mode',6,0,'VIRUS','DRAGON','MYTHIC','knight',null,'ITTO RYU',374,120,82,78,[],'Gaiomon yang menggabungkan kedua pedangnya menjadi satu bilah pemutus gunung!'],
    ['LEOPARDMON_LM','LEOPARDMON LM','Leopardmon Leopard',5,0,'DATA','BEAST','LEGENDARY','wolf_quad',null,'WOLKENKRATZER',276,87,74,60,['LEOPARDMON_X'],'Wujud macan tutul cepat Leopardmon yang mengendalikan pilar bumi!'],
    ['ORDINARYMON','ORDINEMON','Ordinemon',6,0,'VIRUS','DARK','MYTHIC','angel',null,'END OF WORLD',388,121,82,82,[],'Jogress Ophanimon Falldown & Raguelmon penyebar sayap gerhana dunia!'],
    ['SHADOWSERAPHIMON','BLK SERAPHIMON','ShadowSeraphimon',5,0,'VIRUS','DARK','LEGENDARY','demon',null,'TESTAMENT',284,87,60,64,['OGUDOMON'],'Seraphimon yang terselubung zirah kegelapan dengan kekuatan penghancur!'],
    ['EXA_DRAGON','EXADRAGON','ExaDragon',5,0,'DATA','DRAGON','EPIC','dragon_winged',null,'GIGA BREATH',278,86,62,62,['EXAMON'],'Naga kuno bersayap merah keemasan pengawal Kaisar Naga!']
  ];

  // ==========================================================================
  // 2. CATALOG STORAGE & INDEXES
  // ==========================================================================
  const DB = {};
  const LIST = [];
  const USED_NAMES = new Set();

  function cleanId(str) {
    return String(str).toUpperCase().replace(/[^A-Z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  }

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

  // Register all Canon Digimon first!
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
  // 3. 12 DIGITAL FAMILIES × 16 LINEAGES × 5 STAGES = 960 LINEAGE DIGIMON
  // ==========================================================================
  const FAMILY_LINEAGES = {
    DRAGON: {
      roots: ['Pyra','Ignis','Volca','Blaze','Draco','Cinder','Magma','Flare','Viper','Scald','Ember','Ash','Solaris','Infer','Crem','Pyro'],
      suffixes: [['mon','bimon','tomon'], ['dramon','gumon','rexmon'], ['greymon','drakemon','vyrmon'], ['metaldra','wargrey','flaredra'], ['kaiser','emperor','lord']],
      archetypes: ['baby_spiky','dino','dragon_winged','dragon_winged','knight'],
      skills: ['FIRE BALL','DRAGON FANG','INFERNO CLAW','MAGMA NOVA','SOLAR CATACLYSM'],
      attrs: ['VACCINE','DATA','VIRUS'],
      loreBase: 'dari Klan Naga Api yang membawa bara digital membara'
    },
    BEAST: {
      roots: ['Frost','Cryo','Glaci','Lupin','Fenri','Tundra','Boreal','Shiver','Fang','Pelt','Polar','Kodi','Lycan','Siber','Hail','Snow'],
      suffixes: [['mon','pumon','nomon'], ['garumon','lupmon','wolfmon'], ['fangmon','beamon','frostmon'], ['weregaru','icefang','alpha'], ['king','fenrir','glacier']],
      archetypes: ['baby_round','wolf_quad','wolf_quad','beast_biped','knight'],
      skills: ['FROST BITE','HOWL DASH','GLACIER CLAW','BLIZZARD FANG','ABSOLUTE ZERO'],
      attrs: ['DATA','VACCINE','FREE'],
      loreBase: 'dari Klan Binatang Es yang gesit dan tahan badai salju'
    },
    BIRD: {
      roots: ['Zephyr','Aero','Gale','Strato','Skyl','Tempest','Talon','Plume','Valky','Cirrus','Breeze','Condor','Kestrel','Harpy','Swift','Soar'],
      suffixes: [['mon','pipmon','fimon'], ['birdmon','hawkmon','wingmon'], ['aquila','griffmon','galemon'], ['garuda','skydra','stormwing'], ['phoenix','valkyrie','seraphwing']],
      archetypes: ['baby_round','bird','bird','bird','angel'],
      skills: ['GUST PECK','WIND CUTTER','TORNADO WING','SKY METEOR','TEMPEST SOVEREIGN'],
      attrs: ['VACCINE','DATA','FREE'],
      loreBase: 'dari Klan Penguasa Langit yang melesat di atas awan digital'
    },
    INSECT: {
      roots: ['Volta','Spark','Sting','Manti','Beetle','Scara','Chitin','Hornet','Locust','Cicada','Arach','Vesper','Thorn','Tesla','Ampere','Dynamo'],
      suffixes: [['mon','bugmon','timon'], ['beemon','antmon','kabu'], ['kabuteri','stingmon','mothmon'], ['megakabu','voltbug','titanbug'], ['hercules','tyrant','overlord']],
      archetypes: ['baby_blob','insect','insect','insect','knight'],
      skills: ['STATIC ZING','THUNDER STING','VOLT SCISSOR','PLASMA SWARM','GIGA LIGHTNING'],
      attrs: ['VACCINE','VIRUS','FREE'],
      loreBase: 'dari Klan Serangga Petir bercangkang konduktor listrik'
    },
    PLANT: {
      roots: ['Flora','Sylva','Verdan','Briar','Lotus','Petal','Moss','Orchid','Sprout','Willow','Bramble','Clover','Sage','Pollen','Vine','Canopy'],
      suffixes: [['mon','budmon','pomon'], ['palmon','leafmon','seedmon'], ['floramon','togemon','vinemon'], ['lillymon','sylph','bloom'], ['rosemon','lord','gaia']],
      archetypes: ['baby_blob','plant','plant','fairy','angel'],
      skills: ['LEAF DART','VINE WHIP','PETAL STORM','SOLAR BLOOM','EDEN OVERGROWTH'],
      attrs: ['DATA','VACCINE','FREE'],
      loreBase: 'dari Klan Rimba Hijau yang menyalurkan energi alam semesta'
    },
    AQUA: {
      roots: ['Hydro','Coral','Tidal','Marin','Nauti','Kelp','Brine','Manta','Triton','Pelagi','Riptide','Lagoon','Kraken','Siren','Abyss','Bathy'],
      suffixes: [['mon','bubmon','plomon'], ['seamon','finmon','crabmon'], ['seadra','sharkmon','tidemon'], ['megasea','leviath','abyssal'], ['neptune','poseidon','oceanlord']],
      archetypes: ['baby_blob','fish_sea','serpent','serpent','dragon_winged'],
      skills: ['WATER JET','BUBBLE BARRAGE','TIDAL SLASH','ABYSS VORTEX','OCEANIC DELUGE'],
      attrs: ['DATA','VACCINE','VIRUS'],
      loreBase: 'dari Klan Samudra Dalam yang menguasai arus laut Net'
    },
    HOLY: {
      roots: ['Lux','Aureli','Solis','Seraph','Halo','Radiant','Sanct','Cheru','Vespera','Lumen','Celest','Dawn','Prism','Gloria','Aether','Divin'],
      suffixes: [['mon','lumon','tomon'], ['patamon','lightmon','raymon'], ['angemon','pegasmon','halomon'], ['magna','archangel','radiant'], ['seraph','ophani','sovereign']],
      archetypes: ['baby_round','fairy','angel','angel','angel'],
      skills: ['HOLY SPARK','LIGHT BEAM','SACRED WING','HEAVEN GATE','DIVINE JUDGMENT'],
      attrs: ['VACCINE','DATA','FREE'],
      loreBase: 'dari Klan Cahaya Suci pemurni virus di seluruh jaringan'
    },
    DARK: {
      roots: ['Umbra','Noct','Nether','Gloom','Dread','Malice','Wraith','Eclips','Obsid','Styx','Vex','Blight','Sable','Phantom','Vamp','Abyssal'],
      suffixes: [['mon','shamon','dimon'], ['impmon','batmon','hexmon'], ['devimon','ghoulmon','shadmon'], ['myotis','reaper','nightmare'], ['demonlord','overlord','eclipse']],
      archetypes: ['baby_spiky','ghost','demon','demon','demon'],
      skills: ['SHADOW NAIL','NIGHT DART','CURSE WAVE','ABYSS SLASH','ECLIPSE OBLIVION'],
      attrs: ['VIRUS','DATA','UNKNOWN'],
      loreBase: 'dari Klan Gerhana Malam penghuni sudut terdalam Dark Area'
    },
    MECHA: {
      roots: ['Chrome','Cyber','Proto','Vector','Matrix','Cobalt','Titanium','Servo','Circuit','Laser','Optic','Pulse','Binary','Nexus','Alloy','Giga'],
      suffixes: [['mon','bitmon','cogmon'], ['gear','botmon','chipmon'], ['guardro','tankmon','droidmon'], ['andro','cyberdra','mechadra'], ['machina','prime','omega']],
      archetypes: ['baby_spiky','mecha','mecha','mecha','knight'],
      skills: ['DATA LASER','GEAR CRASH','PLASMA RAIL','ORBITAL BEAM','OMEGA PROTOCOL'],
      attrs: ['DATA','VACCINE','VIRUS'],
      loreBase: 'dari Klan Kekaisaran Logam berlapis Chrome Digizoid presisi'
    },
    MUTANT: {
      roots: ['Glitch','Pixel','Quirk','Jester','Sludge','Mimic','Neon','Flux','Vortex','Zigzag','Wobble','Rift','Patch','Sparkle','Chaos','Bizar'],
      suffixes: [['mon','blobmon','gommon'], ['slime','toxmon','popmon'], ['numemon','mutamon','trickmon'], ['monzae','glitch','anomaly'], ['king','paradox','singularity']],
      archetypes: ['baby_blob','slime','slime','chimera','cosmic_titan'],
      skills: ['DATA SPLASH','GLITCH POP','ACID BUBBLE','SYSTEM ERROR','REALITY REWRITE'],
      attrs: ['VIRUS','UNKNOWN','FREE'],
      loreBase: 'dari Klan Mutan Anomali yang penuh kejutan tak terduga'
    },
    ANCIENT: {
      roots: ['Relic','Terra','Golem','Quartz','Amber','Fossil','Basalt','Granit','Rune','Monolith','Obelisk','Titan','Crag','Saur','Raptor','Bronz'],
      suffixes: [['mon','pebmon','rumon'], ['rockmon','saurmon','digmon'], ['ankylo','golem','tyranno'], ['tricera','ancient','colossus'], ['titan','emperor','genesis']],
      archetypes: ['baby_spiky','golem','golem','dino','cosmic_titan'],
      skills: ['PEBBLE SHOT','ROCK SMASH','QUAKE STOMP','METEOR CRUSH','GENESIS TECTONIC'],
      attrs: ['DATA','VACCINE','FREE'],
      loreBase: 'dari Klan Relik Purba penjaga sejarah kuno Dunia Digital'
    },
    COSMIC: {
      roots: ['Astra','Nebula','Quasar','Pulsar','Comet','Orion','Zenith','Nova','Galax','Vega','Sirio','Lyra','Cosmo','Eclipse','Stell','Astrom'],
      suffixes: [['mon','starmon','orbmon'], ['novamon','lunamon','solmon'], ['astromon','cometmon','orbitmon'], ['galaxya','stardra','nebula'], ['celestia','supernova','eternal']],
      archetypes: ['baby_round','fairy','dragon_winged','angel','cosmic_titan'],
      skills: ['STAR DUST','COMET DASH','NEBULA RAY','SUPERNOVA','GALACTIC COLLAPSE'],
      attrs: ['FREE','VACCINE','DATA'],
      loreBase: 'dari Klan Kosmik yang lahir dari cahaya bintang antar dimensi'
    }
  };

  function buildCleanDigimonName(root, suffix, stage) {
    let base = root;
    let suf = suffix;
    if (stage === 1) {
      return base + suf;
    }
    if (stage === 2) {
      if (suf.endsWith('mon')) return base + suf;
      return base + suf + 'mon';
    }
    if (stage === 3) {
      return suf.endsWith('mon') ? (base + suf) : (base + suf + 'mon');
    }
    if (stage === 4) {
      const prefixes = ['Metal','Neo','Cyber','Grand','Hyper','Aero','Ultra','Master'];
      const p = prefixes[hashStr(root + suf) % prefixes.length];
      if (base.length <= 5) return p + base + 'mon';
      return base + suf.charAt(0).toUpperCase() + suf.slice(1) + 'mon';
    }
    // stage 5
    const megaPrefixes = ['War','Imperial','Royal','Ancient','Omega','Divine','Kaiser','Chrono','Astral','Saint'];
    const mp = megaPrefixes[hashStr(root + 'M' + suf) % megaPrefixes.length];
    return mp + base + 'mon';
  }

  // Generate 12 × 16 × 5 = 960 Lineage Digimon
  FAMILY_KEYS.forEach((famKey) => {
    const cfg = FAMILY_LINEAGES[famKey];
    const famObj = FAMILIES[famKey];

    cfg.roots.forEach((rootWord, rIdx) => {
      const chainIds = [];
      for (let stg = 1; stg <= 5; stg++) {
        const sufList = cfg.suffixes[stg - 1];
        const suf = sufList[rIdx % sufList.length];
        let fullName = buildCleanDigimonName(rootWord, suf, stg);
        // Ensure uniqueness cleanly if name collides with canon
        let id = cleanId(fullName);
        if (DB[id] || USED_NAMES.has(fullName.toUpperCase())) {
          fullName = rootWord + ['Neo','Rex','Vex','Zed','Sol','Lux'][stg % 6] + 'mon';
          id = cleanId(fullName);
        }
        const seed = hashStr(id + '_' + famKey + '_' + stg);
        const rng = makeRng(seed);
        const stInfo = STAGE_INFO[stg];
        const rarity = stg === 1 ? 'COMMON' : stg === 2 ? (rIdx % 4 === 0 ? 'UNCOMMON' : 'COMMON') : stg === 3 ? (rIdx % 3 === 0 ? 'RARE' : 'UNCOMMON') : stg === 4 ? (rIdx % 3 === 0 ? 'EPIC' : 'RARE') : (rIdx % 4 === 0 ? 'LEGENDARY' : 'EPIC');
        const mult = RARITIES[rarity].mult;
        const pal = famObj.palettes[(rIdx + stg) % famObj.palettes.length];
        const attr = cfg.attrs[(rIdx + stg) % cfg.attrs.length];

        const hp  = Math.round((stInfo.baseHp  + (rng() * 14 - 5)) * mult);
        const atk = Math.round((stInfo.baseAtk + (rng() * 8 - 3))  * mult);
        const spd = Math.round((stInfo.baseSpd + (rng() * 8 - 3))  * mult);
        const def = Math.round((stInfo.baseDef + (rng() * 8 - 3))  * mult);

        const shortName = fullName.toUpperCase().length > 14
          ? fullName.toUpperCase().replace(/MON$/, 'M').slice(0, 14)
          : fullName.toUpperCase();

        const added = addEntry({
          id,
          name: shortName,
          fullName,
          stage: stg,
          isArmor: false,
          stageName: stInfo.name,
          attr,
          family: famKey,
          element: famObj.element,
          rarity,
          category: 'LINEAGE',
          archetype: cfg.archetypes[stg - 1],
          spriteKey: null,
          seed,
          palette: pal,
          hp, atk, spd, def,
          skill: (rootWord.toUpperCase() + ' ' + cfg.skills[stg - 1]).slice(0, 18),
          evolvesTo: [],
          evolvesFrom: [],
          lore: `${fullName} adalah Digimon tahap ${stInfo.label} ${cfg.loreBase}.`
        });

        if (added) chainIds.push(id);
      }

      // Link linear + cross-branch evolution within family
      for (let i = 0; i < chainIds.length - 1; i++) {
        DB[chainIds[i]].evolvesTo.push(chainIds[i + 1]);
      }
    });
  });

  // ==========================================================================
  // 4. RARE VARIANTS: X-ANTIBODY, SHADOW/BLACK, ELEMENTAL, ARMOR & JOGRESS ULTRA
  //    Builds catalog cleanly to EXACTLY 2,048 UNIQUE DIGIMON!
  // ==========================================================================
  const TARGET_TOTAL = 2048;

  // Snapshot base species (Canon + Lineage) for generating rich variants
  const basePool = LIST.slice();

  function createVariant(base, spec) {
    if (LIST.length >= TARGET_TOTAL) return false;
    const id = cleanId(spec.id);
    if (DB[id] || USED_NAMES.has(spec.fullName.toUpperCase())) return false;
    const seed = hashStr(id + '_VAR_' + spec.category);
    const mult = spec.statMult || 1.15;
    const famObj = FAMILIES[spec.family || base.family];
    const shortName = spec.shortName || (spec.fullName.toUpperCase().length > 14 ? spec.fullName.toUpperCase().slice(0, 14) : spec.fullName.toUpperCase());

    const entry = {
      id,
      name: shortName,
      fullName: spec.fullName,
      stage: spec.stage || base.stage,
      isArmor: Boolean(spec.isArmor),
      stageName: spec.isArmor ? 'ARMOR' : STAGE_INFO[spec.stage || base.stage].name,
      attr: spec.attr || base.attr,
      family: spec.family || base.family,
      element: famObj.element,
      rarity: spec.rarity || base.rarity,
      category: spec.category,
      archetype: spec.archetype || base.archetype,
      spriteKey: null,
      seed,
      palette: spec.palette || base.palette,
      hp:  Math.round(base.hp  * mult),
      atk: Math.round(base.atk * mult),
      spd: Math.round(base.spd * mult),
      def: Math.round(base.def * mult),
      skill: (spec.skill || base.skill).toUpperCase().slice(0, 18),
      evolvesTo: spec.evolvesTo || [],
      evolvesFrom: [base.id],
      lore: spec.lore,
      baseId: base.id
    };
    return addEntry(entry);
  }

  // 4A. ICONIC X-ANTIBODY FORMS (explicit canon X IDs referenced in Canon evolvesTo + ~260 total!)
  const X_EXPLICIT_IDS = [
    'WARGREYMON','METALGARURUMON','OMNIMON','GALLANTMON','MAGNAMON','ULFORCEVEEDRAMON','JESMON','EXAMON',
    'BEELZEMON','LILITHMON','LEVIAMON','BELPHEMON','BARBAMON','DAEMON','LUCEMON_FM','BLACKWARGREYMON',
    'CHAOSDRAMON','CRANIAMON','DYNASMON','CRUSADERMON','LEOPARDMON','GANKOOMON','DIABOROMON','MEGIDRAMON',
    'SERAPHIMON','OPHANIMON','HOLYDRAMON','PHOENIXMON','HERCULESKABUTERIMON','ROSEMON','SAKUYAMON','CHERUBIMON',
    'MINERVAMON','TITAMON','BEELSTARMON'
  ];
  const xIdMap = {
    HERCULESKABUTERIMON: 'HERCULESKABUTERI_X',
    ULFORCEVEEDRAMON: 'ULFORCE_X',
    BLACKWARGREYMON: 'BLACKWARGREY_X',
    LUCEMON_FM: 'LUCEMON_X'
  };

  function upgradeRarity(r) {
    const order = ['COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHIC'];
    const idx = order.indexOf(r);
    return order[Math.min(order.length - 1, idx + 1)];
  }

  // First create explicit iconic X-Antibody species
  X_EXPLICIT_IDS.forEach((bId) => {
    const base = DB[bId];
    if (!base) return;
    const xId = xIdMap[bId] || (bId + '_X');
    createVariant(base, {
      id: xId,
      fullName: base.fullName + ' X',
      shortName: (base.name.slice(0, 12) + ' X'),
      category: 'X_ANTIBODY',
      rarity: upgradeRarity(base.rarity),
      statMult: 1.18,
      palette: ['#22d3ee', base.palette[0], '#fde047'],
      skill: 'X-' + base.skill,
      lore: `Wujud X-Antibody dari ${base.fullName}! Struktur DigiCore-nya berevolusi tajam dengan aura kristal siber.`
    });
  });

  // Add ~185 more X-Antibody species across Canon & Lineages (stage >= 2)
  let xCount = 0;
  for (let i = 0; i < basePool.length && xCount < 185 && LIST.length < TARGET_TOTAL; i++) {
    const base = basePool[i];
    if (base.stage < 2) continue;
    const xId = base.id + '_X';
    if (DB[xId]) continue;
    if (createVariant(base, {
      id: xId,
      fullName: base.fullName + ' X',
      shortName: base.name.slice(0, 12) + ' X',
      category: 'X_ANTIBODY',
      rarity: upgradeRarity(base.rarity),
      statMult: 1.16,
      palette: ['#38bdf8', base.palette[0], '#fef08a'],
      skill: 'X-' + base.skill,
      lore: `Varian X-Antibody dari ${base.fullName} yang kebal terhadap Program X dan berdaya tempur tinggi.`
    })) {
      xCount++;
    }
  }

  // 4B. SHADOW / DARK / VIRUS VARIANTS (~150 species)
  let shadowCount = 0;
  const shadowPrefixes = ['Shadow','Dark','Black','Chaos','Abyss'];
  for (let i = 0; i < basePool.length && shadowCount < 150 && LIST.length < TARGET_TOTAL; i++) {
    const base = basePool[i];
    if (base.stage < 2 || base.family === 'DARK') continue;
    const pref = shadowPrefixes[i % shadowPrefixes.length];
    const fullName = pref + base.fullName;
    if (createVariant(base, {
      id: pref.toUpperCase() + '_' + base.id,
      fullName,
      shortName: (pref.slice(0,3) + ' ' + base.name).toUpperCase().slice(0,14),
      category: 'SHADOW',
      attr: 'VIRUS',
      family: 'DARK',
      rarity: upgradeRarity(base.rarity),
      statMult: 1.12,
      palette: ['#4c1d95', '#f43f5e', '#facc15'],
      skill: 'DARK ' + base.skill,
      lore: `Varian kegelapan ${base.fullName} yang terselimuti data Virus dari Dark Area dengan serangan brutal.`
    })) {
      shadowCount++;
    }
  }

  // 4C. ELEMENTAL SUBSPECIES (~220 species: Snow, Crimson, Gold, Cyber, Verdant, Plasma, Solar, Abyssal)
  const elemMods = [
    { prefix: 'Snow',    family: 'BEAST',   pal: ['#e0f2fe','#38bdf8','#facc15'], desc: 'subspesies gletser bersuhu beku' },
    { prefix: 'Crimson', family: 'DRAGON',  pal: ['#ef4444','#fb923c','#fde047'], desc: 'subspesies kawah magma menyala' },
    { prefix: 'Gold',    family: 'HOLY',    pal: ['#fbbf24','#fef08a','#38bdf8'], desc: 'subspesies berlapis Chrome Digizoid emas' },
    { prefix: 'Cyber',   family: 'MECHA',   pal: ['#94a3b8','#22d3ee','#4ade80'], desc: 'subspesies rekayasa sirkuit siber' },
    { prefix: 'Plasma',  family: 'INSECT',  pal: ['#a855f7','#fde047','#38bdf8'], desc: 'subspesies bermuatan petir plasma tinggi' },
    { prefix: 'Verdant', family: 'PLANT',   pal: ['#22c55e','#bef264','#f472b6'], desc: 'subspesies rimba purba penuh vitalitas' },
    { prefix: 'Azure',   family: 'AQUA',    pal: ['#0284c7','#67e8f9','#fde047'], desc: 'subspesies laut dalam berkecepatan arus' },
    { prefix: 'Astral',  family: 'COSMIC',  pal: ['#6366f1','#c084fc','#fef08a'], desc: 'subspesies cahaya bintang dimensi tinggi' }
  ];

  let elemCount = 0;
  for (let i = 0; i < basePool.length && elemCount < 130 && LIST.length < TARGET_TOTAL; i++) {
    const base = basePool[(i * 3 + 5) % basePool.length];
    if (base.stage < 2 || base.stage > 5) continue;
    const mod = elemMods[i % elemMods.length];
    if (base.family === mod.family) continue;
    const fullName = mod.prefix + base.fullName;
    if (createVariant(base, {
      id: mod.prefix.toUpperCase() + '_' + base.id,
      fullName,
      shortName: (mod.prefix.slice(0,4) + ' ' + base.name).toUpperCase().slice(0,14),
      category: 'ELEMENTAL',
      family: mod.family,
      rarity: base.stage >= 4 ? upgradeRarity(base.rarity) : 'RARE',
      statMult: 1.10,
      palette: mod.pal,
      skill: mod.prefix.toUpperCase() + ' ' + base.skill,
      lore: `${fullName} merupakan ${mod.desc} yang berevolusi adaptif dari ${base.fullName}.`
    })) {
      elemCount++;
    }
  }

  // 4D. ARMOR DIGI-MENTAL VARIANTS (~80 additional Armor Evolutions)
  const armorTags = [
    { key: 'COURAGE',    prefix: 'Blaze',   pal: ['#f97316','#fde047','#ef4444'], fam: 'DRAGON' },
    { key: 'FRIENDSHIP', prefix: 'Volt',    pal: ['#38bdf8','#fde047','#6366f1'], fam: 'BEAST' },
    { key: 'LOVE',       prefix: 'Aero',    pal: ['#fb7185','#fef08a','#38bdf8'], fam: 'BIRD' },
    { key: 'KNOWLEDGE',  prefix: 'Drill',   pal: ['#a855f7','#facc15','#22c55e'], fam: 'INSECT' },
    { key: 'HOPE',       prefix: 'Star',    pal: ['#facc15','#e0f2fe','#38bdf8'], fam: 'HOLY' },
    { key: 'LIGHT',      prefix: 'Radiant', pal: ['#fef08a','#f8fafc','#fb7185'], fam: 'HOLY' }
  ];
  const rookies = basePool.filter(d => d.stage === 2);
  let armorCount = 0;
  for (let i = 0; i < rookies.length && armorCount < 68 && LIST.length < TARGET_TOTAL; i++) {
    const rk = rookies[i];
    const tag = armorTags[i % armorTags.length];
    const rootClean = rk.fullName.replace(/mon$/i, '');
    const fullName = tag.prefix + rootClean + 'ramon';
    if (createVariant(rk, {
      id: 'ARMOR_' + tag.key + '_' + rk.id,
      fullName,
      shortName: (tag.prefix.slice(0,3) + rootClean + 'RM').toUpperCase().slice(0,14),
      stage: 3,
      isArmor: true,
      category: 'ARMOR',
      attr: 'FREE',
      family: tag.fam,
      archetype: 'knight',
      rarity: 'RARE',
      statMult: 2.15,
      palette: tag.pal,
      skill: tag.prefix.toUpperCase() + ' ARMOR',
      lore: `Armor Digivolution dari ${rk.fullName} menggunakan Digi-Mental of ${tag.key}!`
    })) {
      armorCount++;
    }
  }

  // 4E. ULTRA / BURST / JOGRESS HYBRID LEGENDS — Fill cleanly to EXACTLY 2,048!
  const megas = basePool.filter(d => d.stage === 5);
  const ultraModes = [
    { suf: 'Burst Mode',     shortSuf: 'BM',  pal: ['#f97316','#fde047','#ffffff'], arch: 'angel',        desc: 'melampaui batas evolusi melalui luapan energi Burst Mode' },
    { suf: 'Overdrive',      shortSuf: 'OD',  pal: ['#22d3ee','#6366f1','#fde047'], arch: 'cosmic_titan', desc: 'mengaktifkan protokol Overdrive berenergi kuantum' },
    { suf: 'Awakened',       shortSuf: 'AWK', pal: ['#facc15','#f8fafc','#38bdf8'], arch: 'knight',       desc: 'membangkitkan kekuatan purba terdalam di dalam DigiCore' },
    { suf: 'Ruin Mode',      shortSuf: 'RM',  pal: ['#7e22ce','#f43f5e','#fde047'], arch: 'demon',        desc: 'melepaskan kekuatan destruktif kegelapan tanpa batas' },
    { suf: 'Alter-Z',        shortSuf: 'AZ',  pal: ['#38bdf8','#f43f5e','#fef08a'], arch: 'knight',       desc: 'wujud fusi paralel dimensi alternatif yang sangat langka' }
  ];

  let mIdx = 0;
  let guardLoops = 0;
  while (LIST.length < TARGET_TOTAL && guardLoops < 5000) {
    guardLoops++;
    const base = megas[mIdx % megas.length];
    const mode = ultraModes[Math.floor(mIdx / megas.length) % ultraModes.length];
    mIdx++;
    if (!base) break;
    const fullName = `${base.fullName} ${mode.suf}`;
    createVariant(base, {
      id: `${base.id}_${mode.shortSuf}`,
      fullName,
      shortName: `${base.name.slice(0, 10)} ${mode.shortSuf}`,
      stage: 6,
      isArmor: false,
      category: 'JOGRESS',
      rarity: 'MYTHIC',
      archetype: mode.arch,
      statMult: 1.34,
      palette: mode.pal,
      skill: `${mode.shortSuf} ${base.skill}`,
      lore: `Wujud Ultra Legendaris ${base.fullName} yang ${mode.desc}!`
    });
  }

  // ==========================================================================
  // 5. NORMALIZE EVOLUTION GRAPH & BUILD FAST INDEXES
  // ==========================================================================
  const BY_STAGE = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  const BY_FAMILY = {};
  const BY_RARITY = {};
  const BY_CATEGORY = {};
  FAMILY_KEYS.forEach(k => BY_FAMILY[k] = []);
  Object.keys(RARITIES).forEach(k => BY_RARITY[k] = []);

  LIST.forEach((d) => {
    // Filter evolvesTo to valid IDs only
    d.evolvesTo = (d.evolvesTo || []).filter(tid => Boolean(DB[tid]));
    if (!BY_STAGE[d.stage]) BY_STAGE[d.stage] = [];
    BY_STAGE[d.stage].push(d);
    if (BY_FAMILY[d.family]) BY_FAMILY[d.family].push(d);
    if (BY_RARITY[d.rarity]) BY_RARITY[d.rarity].push(d);
    if (!BY_CATEGORY[d.category]) BY_CATEGORY[d.category] = [];
    BY_CATEGORY[d.category].push(d);
  });

  // Ensure every stage 1..4 Digimon has at least 2 evolution targets in same family/next stage!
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
    // Also give Stage 5 Megas their X or Burst/Ultra target if exists
    if (d.stage === 5 && d.evolvesTo.length === 0) {
      const xForm = DB[d.id + '_X'];
      const bmForm = DB[d.id + '_BM'];
      const odForm = DB[d.id + '_OD'];
      if (xForm) d.evolvesTo.push(xForm.id);
      if (bmForm) d.evolvesTo.push(bmForm.id);
      else if (odForm) d.evolvesTo.push(odForm.id);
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
  // 6. ICONIC CANON JOGRESS RECIPES + UNIVERSAL DETERMINISTIC FUSION MATRIX
  // ==========================================================================
  const CANON_JOGRESS = [
    ['WARGREYMON', 'METALGARURUMON', 'OMNIMON'],
    ['BLACKWARGREYMON', 'METALGARURUMON', 'OMNIMON_ZWART'],
    ['BLITZGREYMON', 'CRESGARURUMON', 'OMNIMON_ALTER'],
    ['EXVEEMON', 'STINGMON', 'PAILDRAMON'],
    ['STINGMON', 'EXVEEMON', 'DINOBEEMON'],
    ['AQUILAMON', 'GATOMON', 'SILPHYMON'],
    ['ANKYLOMON', 'ANGEMON', 'SHAKKOUMON'],
    ['ANGEWOMON', 'LADYDEVIMON', 'MASTEMON'],
    ['APOLLOMON', 'DIANAMON', 'GRACENOVAMON'],
    ['ALPHAMON', 'OURYUMON', 'ALPHAMON_OURYUKEN'],
    ['DURANDAMON', 'BRYWELUDRAMON', 'RAGNALOARDMON'],
    ['SIRIUSMON', 'ARCTURUSMON', 'PROXIMAMON'],
    ['FENRILOOGAMON', 'KAZUCHIMON', 'FENRILOOGA_TAKE'],
    ['BANCHOLEOMON', 'DARKDRAMON', 'CHAOSMON'],
    ['SLAYERDRAMON', 'BREAKDRAMON', 'EXAMON'],
    ['IMPERIALDRAMON', 'OMNIMON', 'IMPERIALDRAMON_PM'],
    ['IMPERIALDRAMON_FM', 'OMNIMON', 'IMPERIALDRAMON_PM'],
    ['WARGREYMON', 'GALLANTMON', 'OMNIMON_MERCIFUL'],
    ['MACHINEDRAMON', 'SKULLGREYMON', 'MILLENNIUMMON'],
    ['MILLENNIUMMON', 'APOCALYMON', 'ZEEDMILLENNIUM'],
    ['BEELZEMON', 'LILITHMON', 'OGUDOMON'],
    ['GALLANTMON', 'SERAPHIMON', 'GALLANTMON_CM'],
    ['SHINEGREYMON', 'MIRAGEGAOGAMON', 'SUSANOOMON'],
    ['OMNISHOUTMON', 'WARGREYMON', 'SHOUTMON_X7']
  ];

  function resolveJogress(idA, idB) {
    const a = DB[idA];
    const b = DB[idB];
    if (!a || !b) return null;

    // 1. Check iconic canon recipes
    for (let i = 0; i < CANON_JOGRESS.length; i++) {
      const [r1, r2, res] = CANON_JOGRESS[i];
      if (((r1 === idA && r2 === idB) || (r1 === idB && r2 === idA)) && DB[res]) {
        return { result: DB[res], isCanonRecipe: true };
      }
    }

    // 2. Deterministic universal fusion across all 2,048 Digimon!
    const targetStage = Math.min(6, Math.max(a.stage, b.stage) + 1);
    const pairKey = [idA, idB].sort().join('+');
    const h = hashStr('JOGRESS_' + pairKey);
    const pool = BY_STAGE[targetStage].filter(d => d.family === a.family || d.family === b.family);
    const finalPool = pool.length > 0 ? pool : BY_STAGE[targetStage];
    const chosen = finalPool[h % finalPool.length];
    return { result: chosen, isCanonRecipe: false };
  }

  // ==========================================================================
  // 7. SMART BRANCHING EVOLUTION, WILD ENCOUNTER & GACHA HELPERS
  // ==========================================================================
  function determineNextEvolution(pet, ctx) {
    const isNight = Boolean(ctx && ctx.isNight);
    const weather = (ctx && ctx.weather) || 'SUNNY';
    const winRate = pet.battles > 0 ? (pet.wins / pet.battles) * 100 : 100;
    const bondLv = pet.bondLevel || 1;

    // Stage 0 -> Stage 1
    if (pet.stage === 0) {
      if (pet.eggType === 'BOSS' && pet.bossHatchId && DB[pet.bossHatchId]) return pet.bossHatchId;
      const eggCfg = EGG_TYPES[pet.eggType] || EGG_TYPES.PYRO;
      const starters = eggCfg.starters.filter(id => DB[id]);
      if (starters.length > 0) {
        // Keep classic deterministic first starter when daytime & low hatch hash, or vary by egg seed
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

    // Special care-mistake branch at Rookie -> Champion
    if (pet.stage === 2 && pet.careMistakes >= 4 && pet.trainCount < 2 && DB.NUMEMON) {
      return 'NUMEMON';
    }

    // Score each candidate based on care, time of day, training, bond, weather!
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
      if (weather === 'DATA_STORM' && (cand.category === 'X_ANTIBODY' || cand.family === 'MECHA')) score += 16;
      if (weather === 'RAIN' && (cand.family === 'AQUA' || cand.family === 'PLANT')) score += 12;
      if (cand.isArmor) score -= 25; // Armor normally triggered via Digi-Mental
      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    });
    return best.id;
  }

  function findXAntibodyForm(speciesId) {
    if (!speciesId || !DB[speciesId]) return null;
    if (DB[speciesId + '_X']) return DB[speciesId + '_X'];
    if (xIdMap[speciesId] && DB[xIdMap[speciesId]]) return DB[xIdMap[speciesId]];
    // Fallback: pick an X-Antibody Digimon of same family & stage (or +1)
    const cur = DB[speciesId];
    const xList = BY_CATEGORY.X_ANTIBODY || [];
    const match = xList.filter(d => d.family === cur.family && d.stage >= cur.stage);
    const pool = match.length > 0 ? match : xList;
    if (pool.length === 0) return null;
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
    // Weight rarer spawns higher during Data Storm or Meteor Shower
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
      pool = LIST.filter(d => d.category === 'X_ANTIBODY' || d.rarity === 'EPIC' || d.rarity === 'LEGENDARY' || d.rarity === 'MYTHIC');
    } else if (bannerType === 'LEGEND_BANNER') {
      pool = LIST.filter(d => d.stage >= 3 && (d.rarity === 'RARE' || d.rarity === 'EPIC' || d.rarity === 'LEGENDARY' || d.rarity === 'MYTHIC'));
    } else if (bannerType === 'CANON_BANNER') {
      pool = LIST.filter(d => d.category === 'CANON' || d.category === 'ARMOR' || d.category === 'JOGRESS');
    }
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
