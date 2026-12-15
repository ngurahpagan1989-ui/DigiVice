/**
 * ============================================================================
 * DIGI-PULSE D3 PRO ULTIMATE — HD 2.5D VOLUMETRIC & ATMOSPHERIC RENDERER
 * ============================================================================
 * Mesin rendering HD anti-aliased (480x360 HiDPI) dengan shading 3D volumetrik,
 * efek logam Chrome Digizoid, mata ekspresif berkedip, animasi skeletal halus
 * (bernapas, sayap mengepak, ekor bergoyang, jubah berkibar), lingkungan biome
 * atmosferik, cuaca sinematik, serta preview HD untuk seluruh 2.048 Digimon.
 */
(function (root) {
  'use strict';

  // Safe polyfill for CanvasRenderingContext2D.roundRect on older mobile browsers
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const rad = typeof r === 'number' ? Math.min(r, w / 2, h / 2) : 4;
      this.beginPath();
      this.moveTo(x + rad, y);
      this.arcTo(x + w, y, x + w, y + h, rad);
      this.arcTo(x + w, y + h, x, y + h, rad);
      this.arcTo(x, y + h, x, y, rad);
      this.arcTo(x, y, x + w, y, rad);
      this.closePath();
      return this;
    };
  }

  // ==========================================================================
  // 1. COLOR SCIENCE & 3D VOLUMETRIC SHADING UTILITIES
  // ==========================================================================
  function hexToRgb(hex) {
    const h = String(hex || '#f97316').replace('#', '');
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0');
    const n = parseInt(full.slice(0, 6), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbToHex(r, g, b) {
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
    return '#' + ((1 << 24) + (clamp(r) << 16) + (clamp(g) << 8) + clamp(b)).toString(16).slice(1);
  }

  function shadeHex(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    if (amount >= 0) {
      return rgbToHex(r + (255 - r) * amount, g + (255 - g) * amount, b + (255 - b) * amount);
    }
    const f = 1 + amount;
    return rgbToHex(r * f, g * f, b * f);
  }

  function hexAlpha(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function makeSphereGrad(ctx, cx, cy, r, baseHex, lightBiasX = -0.32, lightBiasY = -0.35) {
    const g = ctx.createRadialGradient(
      cx + r * lightBiasX, cy + r * lightBiasY, Math.max(1, r * 0.08),
      cx, cy, Math.max(2, r)
    );
    g.addColorStop(0, shadeHex(baseHex, 0.58));
    g.addColorStop(0.28, shadeHex(baseHex, 0.14));
    g.addColorStop(0.72, baseHex);
    g.addColorStop(1, shadeHex(baseHex, -0.46));
    return g;
  }

  function makeMetalGrad(ctx, x1, y1, x2, y2, baseHex) {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, shadeHex(baseHex, -0.35));
    g.addColorStop(0.25, shadeHex(baseHex, 0.55));
    g.addColorStop(0.45, baseHex);
    g.addColorStop(0.72, shadeHex(baseHex, -0.42));
    g.addColorStop(0.92, shadeHex(baseHex, 0.30));
    g.addColorStop(1, shadeHex(baseHex, -0.25));
    return g;
  }

  function drawGlossyEye(ctx, x, y, rx, ry, irisHex, isBlinking, fierce = false, glow = false) {
    ctx.save();
    ctx.translate(x, y);
    if (isBlinking) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = Math.max(1.5, ry * 0.45);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (glow) {
      ctx.shadowColor = irisHex;
      ctx.shadowBlur = rx * 2.2;
    }

    // Eye Sclera
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(0.8, rx * 0.16);
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    // Rich Gradient Iris
    const ig = ctx.createRadialGradient(0, -ry * 0.15, rx * 0.1, 0, 0, rx * 0.85);
    ig.addColorStop(0, shadeHex(irisHex, 0.45));
    ig.addColorStop(0.65, irisHex);
    ig.addColorStop(1, shadeHex(irisHex, -0.5));
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.ellipse(rx * 0.08, 0, rx * 0.72, ry * 0.80, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deep Pupil
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.ellipse(rx * 0.1, 0, rx * 0.34, ry * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Specular Dual Catchlights
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.ellipse(-rx * 0.22, -ry * 0.28, rx * 0.24, ry * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(rx * 0.26, ry * 0.26, Math.max(0.8, rx * 0.12), 0, Math.PI * 2);
    ctx.fill();

    // Fierce upper brow ridge
    if (fierce) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = Math.max(1.5, ry * 0.38);
      ctx.beginPath();
      ctx.moveTo(-rx * 1.15, -ry * 0.95);
      ctx.lineTo(rx * 1.1, -ry * 0.42);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLimb(ctx, x1, y1, x2, y2, thickness, colorHex, claws = 0, metal = false) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = shadeHex(colorHex, -0.55);
    ctx.lineWidth = thickness + 2.4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = metal ? makeMetalGrad(ctx, x1, y1, x2, y2, colorHex) : makeSphereGrad(ctx, (x1 + x2) / 2, (y1 + y2) / 2, thickness * 1.4, colorHex);
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    if (claws > 0) {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < claws; i++) {
        const offset = (i - (claws - 1) / 2) * 0.36;
        const cx = x2 + Math.cos(ang + offset) * (thickness * 0.45);
        const cy = y2 + Math.sin(ang + offset) * (thickness * 0.45);
        const tx = x2 + Math.cos(ang + offset) * (thickness * 1.15);
        const ty = y2 + Math.sin(ang + offset) * (thickness * 1.15);
        ctx.beginPath();
        ctx.moveTo(cx - Math.sin(ang) * 2.2, cy + Math.cos(ang) * 2.2);
        ctx.lineTo(tx, ty);
        ctx.lineTo(cx + Math.sin(ang) * 2.2, cy - Math.cos(ang) * 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ==========================================================================
  // 2. VOLUMETRIC WINGS, CAPES, HORNS & AURAS
  // ==========================================================================
  function drawWings(ctx, style, prim, sec, acc, flap, scaleMult = 1) {
    ctx.save();
    const s = scaleMult;
    const drawSide = (dir) => {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.rotate(flap * 0.28);

      if (style === 'ANGEL') {
        const pairs = s > 1.05 ? 3 : 2;
        for (let p = 0; p < pairs; p++) {
          ctx.save();
          ctx.rotate(-0.35 + p * 0.42);
          const wg = ctx.createLinearGradient(8, -28, 56 * s, 10);
          wg.addColorStop(0, '#ffffff');
          wg.addColorStop(0.65, shadeHex(sec, 0.35));
          wg.addColorStop(1, hexAlpha(acc, 0.92));
          ctx.fillStyle = wg;
          ctx.strokeStyle = shadeHex(sec, -0.35);
          ctx.lineWidth = 1.2;
          ctx.shadowColor = acc;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(8, -4);
          ctx.bezierCurveTo(22 * s, -34 * s, 48 * s, -28 * s, 54 * s, -6 * s);
          ctx.quadraticCurveTo(42 * s, 2 * s, 46 * s, 8 * s);
          ctx.quadraticCurveTo(32 * s, 10 * s, 34 * s, 16 * s);
          ctx.quadraticCurveTo(18 * s, 12 * s, 8, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (style === 'DRAGON' || style === 'DEMON') {
        const memColor = style === 'DEMON' ? shadeHex(prim, -0.35) : sec;
        const boneColor = style === 'DEMON' ? '#1e1b4b' : shadeHex(prim, -0.25);
        const mg = ctx.createLinearGradient(10, -24, 52 * s, 16);
        mg.addColorStop(0, shadeHex(memColor, 0.2));
        mg.addColorStop(0.6, memColor);
        mg.addColorStop(1, shadeHex(memColor, -0.45));
        ctx.fillStyle = mg;
        ctx.strokeStyle = boneColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, -6);
        ctx.quadraticCurveTo(28 * s, -36 * s, 52 * s, -20 * s);
        ctx.quadraticCurveTo(40 * s, -4 * s, 48 * s, 10 * s);
        ctx.quadraticCurveTo(32 * s, 6 * s, 30 * s, 18 * s);
        ctx.quadraticCurveTo(18 * s, 10 * s, 8, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Wing ribs
        ctx.strokeStyle = hexAlpha(boneColor, 0.75);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(28 * s, -22 * s); ctx.lineTo(44 * s, 6 * s);
        ctx.moveTo(22 * s, -16 * s); ctx.lineTo(29 * s, 15 * s);
        ctx.stroke();
      } else if (style === 'BIRD') {
        const bg = ctx.createLinearGradient(8, -22, 54 * s, 12);
        bg.addColorStop(0, shadeHex(prim, 0.25));
        bg.addColorStop(0.6, prim);
        bg.addColorStop(1, acc);
        ctx.fillStyle = bg;
        ctx.strokeStyle = shadeHex(prim, -0.45);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(8, -4);
        ctx.bezierCurveTo(20 * s, -32 * s, 48 * s, -30 * s, 56 * s, -10 * s);
        ctx.lineTo(44 * s, -2 * s);
        ctx.lineTo(50 * s, 6 * s);
        ctx.lineTo(36 * s, 8 * s);
        ctx.lineTo(40 * s, 15 * s);
        ctx.quadraticCurveTo(20 * s, 14 * s, 8, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (style === 'INSECT') {
        ctx.fillStyle = hexAlpha(acc, 0.38);
        ctx.strokeStyle = hexAlpha('#ffffff', 0.75);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(28 * s, -12 * s, 22 * s, 9 * s, -0.35, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(24 * s, 4 * s, 16 * s, 7 * s, 0.25, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (style === 'MECHA') {
        ctx.fillStyle = makeMetalGrad(ctx, 8, -26, 48 * s, 12, sec);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(8, -8);
        ctx.lineTo(46 * s, -28 * s);
        ctx.lineTo(52 * s, -14 * s);
        ctx.lineTo(34 * s, 10 * s);
        ctx.lineTo(8, 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Glowing thruster beam
        ctx.fillStyle = acc;
        ctx.shadowColor = acc;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(46 * s, -18 * s);
        ctx.lineTo(62 * s, -10 * s);
        ctx.lineTo(42 * s, -6 * s);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };
    drawSide(1);
    drawSide(-1);
    ctx.restore();
  }

  function drawCape(ctx, outerHex, innerHex, time) {
    ctx.save();
    const wave1 = Math.sin(time * 4.5) * 6;
    const wave2 = Math.cos(time * 3.8) * 5;
    const cg = ctx.createLinearGradient(0, -18, 0, 44);
    cg.addColorStop(0, shadeHex(outerHex, 0.15));
    cg.addColorStop(0.6, outerHex);
    cg.addColorStop(1, shadeHex(outerHex, -0.4));
    ctx.fillStyle = cg;
    ctx.strokeStyle = shadeHex(outerHex, -0.55);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, -14);
    ctx.lineTo(18, -14);
    ctx.bezierCurveTo(32 + wave1, 8, 36 + wave2, 26, 30 + wave1, 42);
    ctx.quadraticCurveTo(8, 36 + wave2 * 0.5, 0, 42);
    ctx.quadraticCurveTo(-12, 36 - wave2 * 0.5, -32 - wave1 * 0.8, 42);
    ctx.bezierCurveTo(-36 - wave2, 24, -30 - wave1, 6, -18, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner lining hint
    ctx.fillStyle = hexAlpha(innerHex, 0.5);
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(14, -10);
    ctx.lineTo(22 + wave1 * 0.5, 34);
    ctx.lineTo(-22 - wave1 * 0.5, 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawHeadgear(ctx, style, prim, sec, acc, yTop) {
    ctx.save();
    ctx.translate(0, yTop);
    if (style === 0) {
      // Twin curved dragon horns
      [-1, 1].forEach(dir => {
        ctx.fillStyle = makeMetalGrad(ctx, dir * 6, 0, dir * 20, -20, sec);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(dir * 6, 4);
        ctx.quadraticCurveTo(dir * 18, -4, dir * 20, -20);
        ctx.quadraticCurveTo(dir * 10, -10, dir * 13, 4);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      });
    } else if (style === 1) {
      // Center crystal / unicorn horn
      ctx.fillStyle = makeMetalGrad(ctx, -4, 4, 4, -22, acc);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-6, 5);
      ctx.lineTo(0, -22);
      ctx.lineTo(6, 5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (style === 2) {
      // Royal Gold Crown / V-Crest
      ctx.fillStyle = makeMetalGrad(ctx, -14, -12, 14, 4, '#facc15');
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-14, 5);
      ctx.lineTo(-16, -12);
      ctx.lineTo(-6, -3);
      ctx.lineTo(0, -16);
      ctx.lineTo(6, -3);
      ctx.lineTo(16, -12);
      ctx.lineTo(14, 5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (style === 3) {
      // Floating glowing Halo
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.ellipse(0, -14, 17, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (style === 4) {
      // Cyber glowing visor
      ctx.fillStyle = hexAlpha(acc, 0.85);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.shadowColor = acc;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.roundRect(-15, 6, 30, 8, 4);
      ctx.fill(); ctx.stroke();
    } else if (style === 5) {
      // Tall pointed beast/fox ears
      [-1, 1].forEach(dir => {
        ctx.fillStyle = makeSphereGrad(ctx, dir * 10, -8, 14, prim);
        ctx.strokeStyle = shadeHex(prim, -0.5);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(dir * 5, 5);
        ctx.lineTo(dir * 16, -18);
        ctx.lineTo(dir * 17, 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = sec;
        ctx.beginPath();
        ctx.moveTo(dir * 8, 3);
        ctx.lineTo(dir * 14, -11);
        ctx.lineTo(dir * 14, 4);
        ctx.closePath();
        ctx.fill();
      });
    } else if (style === 6) {
      // Lightning / Insect antennae
      [-1, 1].forEach(dir => {
        ctx.strokeStyle = acc;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = acc;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(dir * 6, 4);
        ctx.quadraticCurveTo(dir * 14, -10, dir * 20, -18);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(dir * 20, -18, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (style === 7) {
      // Armored Crest Fin
      ctx.fillStyle = makeMetalGrad(ctx, 0, -20, 0, 6, sec);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4, 6);
      ctx.quadraticCurveTo(-8, -14, 0, -22);
      ctx.quadraticCurveTo(8, -14, 4, 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawCategoryAura(ctx, digimon, time) {
    const cat = digimon.category;
    const rar = digimon.rarity;
    const acc = digimon.palette[2] || '#38bdf8';

    ctx.save();
    if (cat === 'X_ANTIBODY') {
      // Holographic Cyan X-Antibody Hexagonal Aura
      ctx.strokeStyle = hexAlpha('#22d3ee', 0.45 + Math.sin(time * 4) * 0.2);
      ctx.lineWidth = 2;
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
      ctx.rotate(time * 0.6);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const r = 48 + Math.sin(time * 3 + i) * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (cat === 'SHADOW') {
      // Dark Eclipse Swirl
      const sg = ctx.createRadialGradient(0, 0, 12, 0, 0, 56);
      sg.addColorStop(0, 'rgba(126, 34, 206, 0.35)');
      sg.addColorStop(0.6, 'rgba(244, 63, 94, 0.16)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.fill();
    } else if (digimon.stage >= 5 || rar === 'LEGENDARY' || rar === 'MYTHIC' || cat === 'JOGRESS') {
      // Radiant Volumetric God-Glow + Orbiting Energy Motes
      const auraCol = rar === 'MYTHIC' ? '#fb7185' : (digimon.stage === 6 ? '#fde047' : acc);
      const ag = ctx.createRadialGradient(0, 0, 8, 0, 0, 58);
      ag.addColorStop(0, hexAlpha(auraCol, 0.36));
      ag.addColorStop(0.55, hexAlpha(auraCol, 0.12));
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(0, 0, 58, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting light particles
      for (let i = 0; i < 5; i++) {
        const a = time * 1.8 + (i * Math.PI * 2) / 5;
        const ox = Math.cos(a) * 44;
        const oy = Math.sin(a) * 24 - 4;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = auraCol;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ==========================================================================
  // 3. MASTER HD 2.5D SKELETAL DIGIMON RENDERER (ALL 2,048 SPECIES!)
  // ==========================================================================
  function drawHDDigimon(ctx, digimon, cx, cy, size = 100, options = {}) {
    if (!digimon) return;
    const {
      flipX = false,
      time = 0,
      pose = 'IDLE', // IDLE, WALK, HOP, SIT, SLEEP, HAPPY, ATTACK
      isBlinking = false,
      silhouette = false,
      hitFlash = false
    } = options;

    const scale = size / 120;
    const id = digimon.id;
    const arch = digimon.archetype || 'dino';
    const seed = digimon.seed || 1;
    const stage = digimon.stage || 1;
    const isShadow = digimon.category === 'SHADOW';
    const isX = digimon.category === 'X_ANTIBODY';
    const isArmor = digimon.isArmor || digimon.category === 'ARMOR';

    let [prim, sec, acc] = digimon.palette || ['#f97316', '#fde047', '#38bdf8'];
    // Iconic hero exact authentic color overrides!
    if (id === 'KOROMON') { prim = '#f472b6'; sec = '#fbcfe8'; acc = '#dc2626'; }
    else if (id === 'TSUNOMON') { prim = '#f59e0b'; sec = '#cbd5e1'; acc = '#2563eb'; }
    else if (id === 'MOTIMON') { prim = '#f9a8d4'; sec = '#fce7f3'; acc = '#0f172a'; }
    else if (id === 'AGUMON') { prim = '#f59e0b'; sec = '#fef08a'; acc = '#22c55e'; }
    else if (id === 'GUILMON') { prim = '#dc2626'; sec = '#f8fafc'; acc = '#facc15'; }
    else if (id === 'GABUMON') { prim = '#38bdf8'; sec = '#fef08a'; acc = '#dc2626'; }
    else if (id === 'VEEMON') { prim = '#2563eb'; sec = '#f8fafc'; acc = '#ef4444'; }
    else if (id === 'PATAMON') { prim = '#fb923c'; sec = '#fef3c7'; acc = '#2563eb'; }
    else if (id === 'TENTOMON') { prim = '#dc2626'; sec = '#cbd5e1'; acc = '#4ade80'; }
    else if (id === 'GREYMON') { prim = '#f97316'; sec = '#78350f'; acc = '#38bdf8'; }
    else if (id === 'GARURUMON') { prim = '#f8fafc'; sec = '#38bdf8'; acc = '#facc15'; }
    else if (id === 'ANGEMON' || id === 'MAGNAANGEMON' || id === 'SERAPHIMON') { prim = '#f8fafc'; sec = '#facc15'; acc = '#38bdf8'; }
    else if (id === 'DEVIMON' || id === 'MYOTISMON' || id === 'BEELZEMON') { prim = '#1e1b4b'; sec = '#7e22ce'; acc = '#ef4444'; }
    else if (id === 'WARGREYMON') { prim = '#f59e0b'; sec = '#e2e8f0'; acc = '#ef4444'; }
    else if (id === 'METALGARURUMON') { prim = '#3b82f6'; sec = '#e2e8f0'; acc = '#facc15'; }
    else if (id === 'GALLANTMON' || id === 'GALLANTMON_CM') { prim = '#f8fafc'; sec = '#dc2626'; acc = '#facc15'; }
    else if (id === 'OMNIMON' || id === 'OMNIMON_MERCIFUL') { prim = '#f8fafc'; sec = '#dc2626'; acc = '#38bdf8'; }
    else if (id === 'OMNIMON_ZWART') { prim = '#1e293b'; sec = '#6366f1'; acc = '#f43f5e'; }
    else if (id === 'FLAMEDRAMON') { prim = '#2563eb'; sec = '#ef4444'; acc = '#facc15'; }
    else if (id === 'MAGNAMON') { prim = '#facc15'; sec = '#38bdf8'; acc = '#ffffff'; }

    if (silhouette) {
      prim = '#1e293b'; sec = '#334155'; acc = '#475569';
    } else if (hitFlash) {
      prim = '#ffffff'; sec = '#ffffff'; acc = '#ffffff';
    }

    const breath = Math.sin(time * 3.4);
    const flap = Math.sin(time * 5.8);
    const tailWag = Math.sin(time * 4.2);
    const stride = pose === 'WALK' ? Math.sin(time * 10) : 0;
    const blink = isBlinking || pose === 'SLEEP';
    const fierce = stage >= 3 || pose === 'ATTACK' || digimon.attr === 'VIRUS';

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale((flipX ? -1 : 1) * scale, scale);

    // Subtle organic squash & stretch
    const sx = 1 - breath * 0.02 + (pose === 'HAPPY' ? 0.04 : 0);
    const sy = 1 + breath * 0.025 + (pose === 'SIT' ? -0.06 : 0);
    ctx.scale(sx, sy);

    // 1. Background Aura for Rare/X/Shadow/Mega/Ultra
    if (!silhouette && !hitFlash) {
      drawCategoryAura(ctx, digimon, time);
    }

    // 2. Back Layer: Wings / Cape / Tail
    if (id === 'OMNIMON' || id === 'OMNIMON_ZWART' || id === 'OMNIMON_ALTER' || id === 'OMNIMON_MERCIFUL' || id === 'GALLANTMON' || id === 'ALPHAMON' || id === 'ALPHAMON_OURYUKEN') {
      if (id === 'OMNIMON_MERCIFUL') drawWings(ctx, 'ANGEL', '#ffffff', '#e0f2fe', '#38bdf8', flap, 1.15);
      else drawCape(ctx, id === 'OMNIMON_ZWART' ? '#312e81' : '#dc2626', '#f8fafc', time);
    } else if (arch === 'angel') {
      drawWings(ctx, 'ANGEL', prim, sec, acc, flap, stage >= 5 ? 1.12 : 0.95);
    } else if (arch === 'demon') {
      drawWings(ctx, 'DEMON', prim, sec, acc, flap, stage >= 5 ? 1.1 : 0.92);
    } else if (arch === 'dragon_winged' || id === 'IMPERIALDRAMON' || id === 'METALGREYMON') {
      drawWings(ctx, 'DRAGON', prim, sec, acc, flap, stage >= 5 ? 1.12 : 0.92);
    } else if (arch === 'bird') {
      drawWings(ctx, 'BIRD', prim, sec, acc, flap, stage >= 4 ? 1.1 : 0.92);
    } else if (arch === 'insect' || arch === 'fairy') {
      drawWings(ctx, 'INSECT', prim, sec, acc, flap * 1.6, 0.92);
    } else if (arch === 'mecha' && stage >= 4) {
      drawWings(ctx, 'MECHA', prim, sec, acc, flap * 0.4, 0.95);
    } else if (arch === 'knight' && stage >= 5) {
      drawCape(ctx, sec, acc, time);
    } else if (stage >= 4 && (seed % 3 === 0)) {
      drawWings(ctx, isShadow ? 'DEMON' : 'DRAGON', prim, sec, acc, flap, 0.85);
    }

    // ========================================================================
    // 3. ANATOMICAL BODY RIGS (22+ DISTINCT HD SILHOUETTES + HERO OVERRIDES!)
    // ========================================================================
    if (arch === 'baby_round' || arch === 'baby_spiky' || arch === 'baby_blob' || arch === 'slime') {
      // Expressive plush / glossy round baby or slime Digimon
      if (id === 'KOROMON' || arch === 'baby_round') {
        // Floppy cute ears
        [-1, 1].forEach(dir => {
          ctx.save();
          ctx.translate(dir * 16, -16);
          ctx.rotate(dir * (0.35 + Math.sin(time * 4 + dir) * 0.14));
          ctx.fillStyle = makeSphereGrad(ctx, 0, -10, 18, prim);
          ctx.strokeStyle = shadeHex(prim, -0.5);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, -10, 7, 17, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.restore();
        });
      }

      // Main 3D Plush Body
      const bodyRy = (arch === 'baby_blob' || arch === 'slime') ? 22 : 26;
      const bodyRx = (arch === 'baby_blob' || arch === 'slime') ? 30 : 27;
      ctx.fillStyle = makeSphereGrad(ctx, 0, 6, 34, prim);
      ctx.strokeStyle = shadeHex(prim, -0.52);
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (arch === 'slime' || arch === 'baby_blob') {
        ctx.moveTo(-bodyRx, 26);
        ctx.bezierCurveTo(-bodyRx - 2, -16, bodyRx + 2, -16, bodyRx, 26);
        ctx.quadraticCurveTo(0, 32, -bodyRx, 26);
      } else {
        ctx.ellipse(0, 6, bodyRx, bodyRy, 0, 0, Math.PI * 2);
      }
      ctx.fill(); ctx.stroke();

      // Specular gelatin/plush sheen highlight
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(-9, -6, 10, 5, -0.45, 0, Math.PI * 2);
      ctx.fill();

      if (arch === 'baby_spiky' || id === 'TSUNOMON') {
        // Fur tufts + Iconic Horn
        drawHeadgear(ctx, 1, prim, sec, acc, -18);
      }

      if (!silhouette) {
        // Big Glossy Expressive Eyes
        drawGlossyEye(ctx, -10, 3, 6, 7.2, acc, blink, false, isShadow || isX);
        drawGlossyEye(ctx, 10, 3, 6, 7.2, acc, blink, false, isShadow || isX);
        // Cute blush & mouth
        ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
        ctx.beginPath();
        ctx.ellipse(-17, 11, 4, 2.2, 0, 0, Math.PI * 2);
        ctx.ellipse(17, 11, 4, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 12, 6, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.stroke();
      }
    } else if (arch === 'wolf_quad') {
      // Athletic Quadruped Wolf / Garurumon / MetalGarurumon / Raidramon / Fenriloogamon
      // Sweeping Tail
      ctx.save();
      ctx.translate(-26, 2);
      ctx.rotate(-0.4 + tailWag * 0.22);
      ctx.fillStyle = makeSphereGrad(ctx, -14, -8, 18, sec);
      ctx.strokeStyle = shadeHex(prim, -0.5);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-24, -4, -22, -26);
      ctx.quadraticCurveTo(-6, -18, 4, -4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // 4 Articulated Legs
      const metalLegs = id === 'METALGARURUMON' || isArmor || isX;
      drawLimb(ctx, -18, 14, -22 - stride * 7, 38, 8, prim, 2, metalLegs);
      drawLimb(ctx, -8, 16, -10 + stride * 7, 39, 8, prim, 2, metalLegs);
      drawLimb(ctx, 12, 14, 10 - stride * 7, 38, 8, prim, 2, metalLegs);
      drawLimb(ctx, 20, 16, 24 + stride * 7, 39, 8, prim, 2, metalLegs);

      // Sleek Muscular Torso
      ctx.fillStyle = metalLegs ? makeMetalGrad(ctx, -28, -8, 28, 22, prim) : makeSphereGrad(ctx, 0, 6, 30, prim);
      ctx.strokeStyle = shadeHex(prim, -0.55);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 8, 28, 15, -0.08, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Blue/Elemental Stripes on flank
      if (!silhouette) {
        ctx.strokeStyle = sec;
        ctx.lineWidth = 2.6;
        for (let s = -14; s <= 10; s += 8) {
          ctx.beginPath();
          ctx.moveTo(s, -3);
          ctx.quadraticCurveTo(s - 3, 6, s + 2, 16);
          ctx.stroke();
        }
      }

      // Lupine Mane & Sculpted Wolf Head
      ctx.fillStyle = makeSphereGrad(ctx, 20, -10, 22, prim);
      ctx.strokeStyle = shadeHex(prim, -0.55);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(18, -8, 16, 14, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Snout
      ctx.beginPath();
      ctx.moveTo(26, -12);
      ctx.lineTo(44, -6);
      ctx.lineTo(40, 2);
      ctx.lineTo(24, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Ears & Crest
      drawHeadgear(ctx, id === 'RAIDRAMON' ? 1 : 5, prim, sec, acc, -20);
      if (!silhouette) {
        drawGlossyEye(ctx, 25, -10, 4.4, 5, acc, blink, true, true);
      }
    } else if (arch === 'bird') {
      // Majestic Feathered Bird / Biyomon / Birdramon / Garudamon / Phoenixmon / Ravemon
      // Tail Plumage
      ctx.fillStyle = makeSphereGrad(ctx, -20, 24, 20, acc);
      ctx.strokeStyle = shadeHex(prim, -0.5);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, 16);
      ctx.lineTo(-30, 34);
      ctx.lineTo(-14, 38);
      ctx.lineTo(0, 24);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Gripping Talons
      drawLimb(ctx, -8, 22, -12, 40, 5.5, '#facc15', 3, false);
      drawLimb(ctx, 8, 22, 12, 40, 5.5, '#facc15', 3, false);

      // Streamlined Avian Body
      ctx.fillStyle = makeSphereGrad(ctx, 0, 4, 26, prim);
      ctx.strokeStyle = shadeHex(prim, -0.52);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 6, 18, 22, 0.1, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Chest plumage
      ctx.fillStyle = makeSphereGrad(ctx, 4, 8, 16, sec);
      ctx.beginPath();
      ctx.ellipse(5, 8, 10, 14, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Raptor Head & Curved Beak
      ctx.fillStyle = makeSphereGrad(ctx, 4, -20, 16, prim);
      ctx.beginPath();
      ctx.arc(4, -20, 14, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Curved Golden Beak
      ctx.fillStyle = makeMetalGrad(ctx, 14, -24, 30, -14, '#facc15');
      ctx.beginPath();
      ctx.moveTo(14, -24);
      ctx.quadraticCurveTo(30, -22, 28, -11);
      ctx.quadraticCurveTo(20, -15, 13, -15);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      drawHeadgear(ctx, 7, prim, sec, acc, -32);
      if (!silhouette) {
        drawGlossyEye(ctx, 9, -22, 4.2, 4.8, acc, blink, stage >= 3, true);
      }
    } else if (arch === 'fish_sea' || arch === 'serpent') {
      // Sinuous Aquatic Sea-Dragon / Seadramon / MetalSeadramon / Leviamon / Gomamon
      ctx.save();
      const sMetal = id === 'METALSEADRAMON' || id === 'MEGASEADRAMON' || isX;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // S-Curve Dragon Body
      ctx.strokeStyle = shadeHex(prim, -0.55);
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(-34, 24 + tailWag * 4);
      ctx.bezierCurveTo(-18, 42, 4, 28, 0, 8);
      ctx.bezierCurveTo(-4, -12, 16, -24, 22, -16);
      ctx.stroke();

      ctx.strokeStyle = sMetal ? makeMetalGrad(ctx, -30, -20, 30, 30, prim) : makeSphereGrad(ctx, 0, 8, 36, prim);
      ctx.lineWidth = 18;
      ctx.stroke();

      // Belly ridge highlight
      ctx.strokeStyle = sec;
      ctx.lineWidth = 6;
      ctx.stroke();

      // Armored Sea-Dragon Head
      ctx.fillStyle = sMetal ? makeMetalGrad(ctx, 8, -32, 36, -6, sec) : makeSphereGrad(ctx, 20, -18, 18, prim);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(22, -18, 16, 11, 0.15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Fin Crest
      drawHeadgear(ctx, 0, prim, sec, acc, -28);
      if (!silhouette) {
        drawGlossyEye(ctx, 26, -20, 4.2, 4.5, acc, blink, true, true);
      }
      ctx.restore();
    } else if (arch === 'insect') {
      // Iridescent Armored Beetle / Kabuterimon / Tentomon / Stingmon / HerculesKabuterimon
      // Segmented insect legs
      drawLimb(ctx, -14, 14, -30, 30 + stride * 4, 5, shadeHex(prim, -0.3), 1, true);
      drawLimb(ctx, -10, 20, -22, 40 - stride * 4, 5, shadeHex(prim, -0.3), 1, true);
      drawLimb(ctx, 14, 14, 30, 30 - stride * 4, 5, shadeHex(prim, -0.3), 1, true);
      drawLimb(ctx, 10, 20, 22, 40 + stride * 4, 5, shadeHex(prim, -0.3), 1, true);

      // Glossy Iridescent Carapace
      ctx.fillStyle = makeMetalGrad(ctx, -24, -16, 24, 28, prim);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 6, 22, 24, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Shell seam line
      ctx.beginPath();
      ctx.moveTo(0, -16); ctx.lineTo(0, 28);
      ctx.stroke();

      // Horned Beetle Head
      ctx.fillStyle = makeMetalGrad(ctx, -16, -34, 16, -10, sec);
      ctx.beginPath();
      ctx.ellipse(0, -18, 15, 12, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Huge Stag / Rhino Horn
      drawHeadgear(ctx, stage >= 4 ? 0 : 6, prim, sec, acc, -28);
      if (!silhouette) {
        drawGlossyEye(ctx, -7, -18, 4.2, 4.8, acc, blink, true, true);
        drawGlossyEye(ctx, 7, -18, 4.2, 4.8, acc, blink, true, true);
      }
    } else if (arch === 'plant' || arch === 'fairy') {
      // Luminous Rose / Lotus / Fairy / Palmon / Lillymon / Rosemon / Patamon
      if (id === 'PATAMON') {
        // Iconic flapping big ears
        [-1, 1].forEach(dir => {
          ctx.save();
          ctx.translate(dir * 16, -8);
          ctx.rotate(dir * (-0.3 + flap * 0.35));
          ctx.fillStyle = makeSphereGrad(ctx, dir * 16, -4, 20, prim);
          ctx.strokeStyle = shadeHex(prim, -0.5);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(dir * 16, -4, 18, 10, dir * -0.2, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.restore();
        });
      }

      // Blooming Petals Collar for Plant Digimon
      if (arch === 'plant') {
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + Math.sin(time * 2) * 0.08;
          ctx.save();
          ctx.translate(0, -24);
          ctx.rotate(a);
          ctx.fillStyle = makeSphereGrad(ctx, 0, -10, 12, sec);
          ctx.strokeStyle = shadeHex(sec, -0.4);
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(0, -10, 6, 12, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }

      // Limbs
      drawLimb(ctx, -10, 18, -14 - stride * 5, 38, 6.5, prim, 0, false);
      drawLimb(ctx, 10, 18, 14 + stride * 5, 38, 6.5, prim, 0, false);
      drawLimb(ctx, -14, 2, -28, 8 + flap * 4, 6, prim, 0, false);
      drawLimb(ctx, 14, 2, 28, 8 - flap * 4, 6, prim, 0, false);

      // Graceful Torso + Head
      ctx.fillStyle = makeSphereGrad(ctx, 0, 6, 22, prim);
      ctx.strokeStyle = shadeHex(prim, -0.5);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 8, 16, 18, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = sec;
      ctx.beginPath();
      ctx.ellipse(0, 10, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = makeSphereGrad(ctx, 0, -16, 18, id === 'PATAMON' ? prim : '#fef3c7');
      ctx.beginPath();
      ctx.arc(0, -15, 14, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      if (!silhouette) {
        drawGlossyEye(ctx, -5.5, -15, 3.8, 4.8, acc, blink, false, false);
        drawGlossyEye(ctx, 5.5, -15, 3.8, 4.8, acc, blink, false, false);
      }
    } else if (arch === 'knight' || arch === 'angel' || arch === 'demon' || arch === 'mecha' || arch === 'cosmic_titan') {
      // HEROIC FULL-ARMOR KNIGHT / ANGEL / DEMON / MECHA / COSMIC TITAN
      const isMetallic = arch === 'knight' || arch === 'mecha' || arch === 'cosmic_titan' || isArmor || isX;

      // Armored Legs
      drawLimb(ctx, -11, 14, -15 - stride * 7, 42, 10, isMetallic ? sec : prim, 0, isMetallic);
      drawLimb(ctx, 11, 14, 15 + stride * 7, 42, 10, isMetallic ? sec : prim, 0, isMetallic);

      // Heroic Armored V-Tapered Torso
      ctx.fillStyle = isMetallic ? makeMetalGrad(ctx, -20, -18, 20, 20, prim) : makeSphereGrad(ctx, 0, 0, 26, prim);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.lineTo(20, -14);
      ctx.lineTo(13, 18);
      ctx.lineTo(-13, 18);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Glowing Chest Reactor Core / Digi-Crest
      if (!silhouette) {
        ctx.fillStyle = acc;
        ctx.shadowColor = acc;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(7, 1);
        ctx.lineTo(0, 9);
        ctx.lineTo(-7, 1);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Massive Shoulder Pauldrons
      [-1, 1].forEach(dir => {
        ctx.fillStyle = makeMetalGrad(ctx, dir * 14, -22, dir * 30, -4, sec);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(dir * 22, -11, 11, 8, dir * 0.25, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      });

      // Heroic Arms + Signature Weapons!
      const armLift = pose === 'ATTACK' ? -16 : Math.sin(time * 3) * 3;
      drawLimb(ctx, -22, -6, -34, 14 + armLift, 8.5, prim, id === 'WARGREYMON' ? 3 : 0, isMetallic);
      drawLimb(ctx, 22, -6, 34, 14 - armLift * 0.5, 8.5, prim, id === 'WARGREYMON' ? 3 : 0, isMetallic);

      // ICONIC SIGNATURE WEAPONS!
      if (!silhouette) {
        if (id.startsWith('OMNIMON')) {
          // Grey Sword (Left) & Garuru Cannon (Right)
          ctx.fillStyle = makeMetalGrad(ctx, -40, 12, -56, -34, '#38bdf8');
          ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(-32, 12 + armLift); ctx.lineTo(-54, -28 + armLift); ctx.lineTo(-44, -30 + armLift); ctx.lineTo(-28, 10 + armLift);
          ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
          // Cannon Barrel
          ctx.fillStyle = makeMetalGrad(ctx, 30, 8, 52, 22, '#3b82f6');
          ctx.beginPath(); ctx.roundRect(30, 8, 22, 10, 4); ctx.fill(); ctx.stroke();
        } else if (id.startsWith('GALLANTMON') || id === 'JESMON' || id === 'ALPHAMON_OURYUKEN' || arch === 'knight') {
          // Gleaming Energy Lance / Greatsword
          ctx.fillStyle = makeMetalGrad(ctx, 32, -32, 48, 20, acc);
          ctx.shadowColor = acc; ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(32, 16); ctx.lineTo(44, -36); ctx.lineTo(36, -24); ctx.lineTo(28, 14);
          ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
        } else if (arch === 'angel') {
          // Golden Holy Staff
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#fde047'; ctx.shadowBlur = 8;
          ctx.beginPath(); ctx.moveTo(35, -36); ctx.lineTo(35, 38); ctx.stroke();
          ctx.shadowBlur = 0;
        } else if (arch === 'mecha') {
          // Twin Shoulder Cannons
          [-1, 1].forEach(dir => {
            ctx.fillStyle = makeMetalGrad(ctx, dir * 14, -30, dir * 26, -12, '#64748b');
            ctx.beginPath(); ctx.roundRect(dir * 16 - 4, -34, 8, 20, 2); ctx.fill(); ctx.stroke();
          });
        }
      }

      // Sculpted Helmet / Head
      ctx.fillStyle = isMetallic ? makeMetalGrad(ctx, -14, -40, 14, -14, prim) : makeSphereGrad(ctx, 0, -27, 15, prim);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -27, 13, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Helmet Crest / Halo / Horns
      const hStyle = arch === 'angel' ? 3 : (arch === 'demon' ? 0 : (arch === 'mecha' ? 4 : (seed % 3 === 0 ? 2 : 0)));
      drawHeadgear(ctx, hStyle, prim, sec, acc, -38);

      if (!silhouette) {
        if (arch === 'angel' || arch === 'mecha') {
          // Sleek Visor + Glowing Eyes
          ctx.fillStyle = makeMetalGrad(ctx, -12, -34, 12, -26, sec);
          ctx.beginPath(); ctx.roundRect(-12, -34, 24, 9, 3); ctx.fill(); ctx.stroke();
          ctx.fillStyle = acc; ctx.shadowColor = acc; ctx.shadowBlur = 8;
          ctx.fillRect(-8, -30, 5, 2.5); ctx.fillRect(3, -30, 5, 2.5);
          ctx.shadowBlur = 0;
        } else {
          drawGlossyEye(ctx, -5, -26, 3.4, 4, acc, blink, true, true);
          drawGlossyEye(ctx, 5, -26, 3.4, 4, acc, blink, true, true);
        }
      }
    } else {
      // CLASSIC DINO / DRAGON / BEAST-BIPED / GOLEM / GHOST / CHIMERA RIG
      // Sweeping Muscular Tail (except ghost/golem)
      if (arch !== 'ghost' && arch !== 'golem') {
        ctx.save();
        ctx.translate(-14, 16);
        ctx.rotate(tailWag * 0.16);
        ctx.fillStyle = makeSphereGrad(ctx, -20, 0, 20, prim);
        ctx.strokeStyle = shadeHex(prim, -0.55);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(-24, -4, -38, 12);
        ctx.quadraticCurveTo(-22, 16, 0, 8);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Sturdy Legs
      if (arch !== 'ghost') {
        drawLimb(ctx, -11, 18, -15 - stride * 7, 40, arch === 'golem' ? 12 : 9.5, prim, 3, isArmor);
        drawLimb(ctx, 11, 18, 15 + stride * 7, 40, arch === 'golem' ? 12 : 9.5, prim, 3, isArmor);
      }

      // Muscular Torso
      ctx.fillStyle = arch === 'ghost'
        ? hexAlpha(prim, 0.85)
        : (isX ? makeMetalGrad(ctx, -22, -16, 22, 24, prim) : makeSphereGrad(ctx, 0, 6, 28, prim));
      ctx.strokeStyle = shadeHex(prim, -0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (arch === 'ghost') {
        ctx.moveTo(-22, 34);
        ctx.bezierCurveTo(-26, -24, 26, -24, 22, 34);
        ctx.lineTo(12, 24); ctx.lineTo(0, 36); ctx.lineTo(-12, 24);
        ctx.closePath();
      } else {
        ctx.ellipse(0, 8, arch === 'golem' ? 24 : 19, 22, 0.06, 0, Math.PI * 2);
      }
      ctx.fill(); ctx.stroke();

      // Shaded Belly Plate + Guilmon/Veemon Emblem
      if (arch !== 'ghost') {
        ctx.fillStyle = makeSphereGrad(ctx, 4, 10, 16, sec);
        ctx.beginPath();
        ctx.ellipse(4, 10, 11, 15, 0.08, 0, Math.PI * 2);
        ctx.fill();
      }

      // Forearms with Claws
      const punch = pose === 'ATTACK' ? 10 : 0;
      drawLimb(ctx, -14, -2, -26 - punch * 0.4, 10, arch === 'golem' ? 11 : 7.5, prim, 3, isArmor);
      drawLimb(ctx, 14, -2, 28 + punch, 8 - punch * 0.3, arch === 'golem' ? 11 : 7.5, prim, 3, isArmor);

      // Sculpted Reptilian / Beast Head
      ctx.save();
      ctx.translate(4, -20);
      ctx.fillStyle = makeSphereGrad(ctx, 0, 0, 20, id === 'GREYMON' ? sec : prim);
      ctx.strokeStyle = shadeHex(prim, -0.55);
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 14, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Extended Snout for Dino / Dragon
      if (arch === 'dino' || arch === 'dragon_winged' || arch === 'chimera') {
        ctx.beginPath();
        ctx.moveTo(8, -9);
        ctx.quadraticCurveTo(26, -8, 28, 2);
        ctx.quadraticCurveTo(24, 11, 6, 10);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Sharp White Fang + Nostril
        if (!silhouette) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(22, -2, 1.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(18, 6); ctx.lineTo(20, 11); ctx.lineTo(23, 6);
          ctx.closePath(); ctx.fill();
        }
      }

      // Headgear / Horns / Helmet Crest
      if (id === 'GREYMON' || id === 'GEOGREYMON' || id === 'BLACKGREYMON' || stage >= 3) {
        drawHeadgear(ctx, 0, prim, sec, acc, -10);
      } else if (id === 'VEEMON' || id === 'GUILMON') {
        drawHeadgear(ctx, 5, prim, sec, acc, -10);
      } else if (stage >= 2) {
        drawHeadgear(ctx, seed % 8, prim, sec, acc, -12);
      }

      // Expressive Glossy Eyes
      if (!silhouette) {
        if (arch === 'dino' || arch === 'dragon_winged') {
          drawGlossyEye(ctx, 7, -3, 4.6, 5.2, acc, blink, fierce, stage >= 4 || isShadow || isX);
        } else {
          drawGlossyEye(ctx, -6, -2, 4.3, 5, acc, blink, fierce, isShadow || isX);
          drawGlossyEye(ctx, 6, -2, 4.3, 5, acc, blink, fierce, isShadow || isX);
        }
      }
      ctx.restore();
    }

    // 4. X-Antibody Crystalline Facet Overlay
    if (isX && !silhouette && !hitFlash) {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, -6); ctx.lineTo(10, 14);
      ctx.moveTo(10, -6); ctx.lineTo(-10, 14);
      ctx.stroke();
    }

    ctx.restore();
  }

  // ==========================================================================
  // 4. HD 3D VOLUMETRIC DIGITAMA EGG RENDERER
  // ==========================================================================
  function drawHDEgg(ctx, eggType, cx, cy, size = 84, hatchProgress = 0, time = 0) {
    const palMap = {
      PYRO:    ['#f97316', '#fde047', '#dc2626'],
      AQUA:    ['#0284c7', '#bae6fd', '#22d3ee'],
      MECHA:   ['#64748b', '#e2e8f0', '#38bdf8'],
      FLORA:   ['#16a34a', '#bef264', '#f472b6'],
      SHADOW:  ['#3b0764', '#c084fc', '#f43f5e'],
      ANCIENT: ['#b45309', '#fde68a', '#f59e0b'],
      X_EGG:   ['#0e7490', '#22d3ee', '#fde047'],
      COSMIC:  ['#312e81', '#818cf8', '#fde047'],
      BOSS:    ['#881337', '#fb7185', '#fde047']
    };
    const [p, s, a] = palMap[eggType] || palMap.PYRO;
    const wobble = Math.sin(time * (4 + hatchProgress * 0.08)) * (0.04 + hatchProgress * 0.0012);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wobble);
    const r = size * 0.44;

    // Radiant egg aura
    const ag = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.45);
    ag.addColorStop(0, hexAlpha(a, 0.35));
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2); ctx.fill();

    // 3D Porcelain Egg Shell Shape
    ctx.fillStyle = makeSphereGrad(ctx, 0, 2, r * 1.25, p, -0.35, -0.38);
    ctx.strokeStyle = shadeHex(p, -0.55);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.18);
    ctx.bezierCurveTo(r * 0.92, -r * 1.05, r * 1.08, r * 0.65, 0, r * 1.02);
    ctx.bezierCurveTo(-r * 1.08, r * 0.65, -r * 0.92, -r * 1.05, 0, -r * 1.18);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Elemental Shell Patterns
    ctx.save();
    ctx.clip();
    ctx.fillStyle = hexAlpha(s, 0.65);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * r * 0.62, Math.abs(i) * r * 0.25, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = hexAlpha(a, 0.72);
    ctx.beginPath();
    ctx.arc(0, -r * 0.35, r * 0.22, 0, Math.PI * 2);
    ctx.fill();

    // Glossy Specular Arc Reflection
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -r * 0.36, r * 0.22, r * 0.44, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Hatch Cracks
    if (hatchProgress > 0) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.1);
      ctx.lineTo(-r * 0.15, r * 0.12);
      ctx.lineTo(r * 0.12, -r * 0.15);
      if (hatchProgress >= 50) ctx.lineTo(r * 0.55, r * 0.08);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // ==========================================================================
  // 5. PHOTOREALISTIC / ANIME-FILM ATMOSPHERIC BIOME BACKGROUNDS (OFFSCREEN CACHED!)
  // ==========================================================================
  let bgCacheCanvas = null;
  let bgCacheKey = '';

  function buildStaticBackgroundCache(W, H, biome, period) {
    if (typeof document === 'undefined') return null;
    if (!bgCacheCanvas) bgCacheCanvas = document.createElement('canvas');
    if (bgCacheCanvas.width !== W || bgCacheCanvas.height !== H) {
      bgCacheCanvas.width = W;
      bgCacheCanvas.height = H;
    }
    const bctx = bgCacheCanvas.getContext('2d');
    bctx.clearRect(0, 0, W, H);

    // 1. Volumetric Sky Gradient
    const sky = bctx.createLinearGradient(0, 0, 0, H * 0.76);
    if (period === 'NIGHT') {
      sky.addColorStop(0, '#050816');
      sky.addColorStop(0.55, '#17153b');
      sky.addColorStop(1, '#2e236c');
    } else if (period === 'DAWN') {
      sky.addColorStop(0, '#312e81');
      sky.addColorStop(0.48, '#f43f5e');
      sky.addColorStop(1, '#fde68a');
    } else if (period === 'SUNSET') {
      sky.addColorStop(0, '#451a03');
      sky.addColorStop(0.45, '#ea580c');
      sky.addColorStop(1, '#fef08a');
    } else {
      sky.addColorStop(0, biome.sky[0]);
      sky.addColorStop(1, biome.sky[1]);
    }
    bctx.fillStyle = sky;
    bctx.fillRect(0, 0, W, H);

    // 2. Celestial Bodies (Static part: Nebula + Moon OR Sun Halo)
    if (period === 'NIGHT') {
      const neb = bctx.createRadialGradient(W * 0.3, H * 0.25, 10, W * 0.3, H * 0.25, W * 0.45);
      neb.addColorStop(0, 'rgba(99, 102, 241, 0.26)');
      neb.addColorStop(0.5, 'rgba(236, 72, 153, 0.12)');
      neb.addColorStop(1, 'rgba(0,0,0,0)');
      bctx.fillStyle = neb;
      bctx.fillRect(0, 0, W, H * 0.75);

      const mx = W * 0.82, my = H * 0.22;
      const mh = bctx.createRadialGradient(mx, my, 12, mx, my, 52);
      mh.addColorStop(0, 'rgba(254, 249, 195, 0.45)');
      mh.addColorStop(1, 'rgba(254, 249, 195, 0)');
      bctx.fillStyle = mh;
      bctx.beginPath(); bctx.arc(mx, my, 52, 0, Math.PI * 2); bctx.fill();

      bctx.fillStyle = '#fef9c3';
      bctx.beginPath(); bctx.arc(mx, my, 18, 0, Math.PI * 2); bctx.fill();
      bctx.fillStyle = '#17153b';
      bctx.beginPath(); bctx.arc(mx + 7, my - 4, 15, 0, Math.PI * 2); bctx.fill();
    } else {
      const sx = W * 0.82, sy = H * 0.22;
      const sg = bctx.createRadialGradient(sx, sy, 6, sx, sy, 85);
      sg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      sg.addColorStop(0.22, 'rgba(254, 240, 138, 0.72)');
      sg.addColorStop(0.55, 'rgba(251, 146, 60, 0.18)');
      sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      bctx.fillStyle = sg;
      bctx.beginPath(); bctx.arc(sx, sy, 85, 0, Math.PI * 2); bctx.fill();
    }

    // 3. Layered Atmospheric Parallax Mountains / Landmarks
    const horizonY = H * 0.72;
    const drawMountainLayer = (offset, amp, color, baseY) => {
      bctx.fillStyle = color;
      bctx.beginPath();
      bctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) {
        const y = baseY - Math.abs(Math.sin(x * 0.011 + offset) * amp + Math.cos(x * 0.023 + offset) * (amp * 0.45));
        bctx.lineTo(x, y);
      }
      bctx.lineTo(W, H);
      bctx.closePath();
      bctx.fill();
    };
    const isDark = period === 'NIGHT';
    drawMountainLayer(1.2, 44, isDark ? 'rgba(30,41,59,0.75)' : hexAlpha(biome.groundDark, 0.35), horizonY);
    drawMountainLayer(3.4, 28, isDark ? 'rgba(15,23,42,0.88)' : hexAlpha(biome.groundDark, 0.62), horizonY + 8);

    if (biome.id === 'CYBER_CITY' || biome.id === 'QUANTUM_NEXUS') {
      bctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      for (let bx = 14; bx < W; bx += 42) {
        const bh = 38 + ((bx * 17) % 52);
        bctx.fillRect(bx, horizonY - bh + 12, 26, bh);
        bctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        for (let wy = horizonY - bh + 18; wy < horizonY + 4; wy += 8) {
          bctx.fillRect(bx + 5, wy, 4, 3);
          bctx.fillRect(bx + 15, wy, 4, 3);
        }
        bctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      }
    }

    // 4. Shaded Foreground Terrain & Static Cyber Grid
    const gg = bctx.createLinearGradient(0, horizonY, 0, H);
    gg.addColorStop(0, isDark ? shadeHex(biome.groundDark, -0.35) : biome.ground);
    gg.addColorStop(0.5, isDark ? '#0f172a' : shadeHex(biome.ground, -0.25));
    gg.addColorStop(1, isDark ? '#020617' : biome.groundDark);
    bctx.fillStyle = gg;
    bctx.fillRect(0, horizonY, W, H - horizonY);

    bctx.fillStyle = isDark ? 'rgba(99, 102, 241, 0.18)' : 'rgba(255, 255, 255, 0.25)';
    bctx.fillRect(0, horizonY - 1, W, 3);

    if (biome.id === 'CYBER_CITY' || biome.id === 'QUANTUM_NEXUS') {
      bctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      bctx.lineWidth = 1.2;
      for (let gx = -120; gx <= W + 120; gx += 40) {
        bctx.beginPath();
        bctx.moveTo(W / 2 + (gx - W / 2) * 0.25, horizonY);
        bctx.lineTo(gx, H);
        bctx.stroke();
      }
      for (let gy = horizonY + 12; gy < H; gy += 16) {
        bctx.beginPath(); bctx.moveTo(0, gy); bctx.lineTo(W, gy); bctx.stroke();
      }
    }
    return bgCacheCanvas;
  }

  function drawHDBackground(ctx, W, H, biome, period, weather, time) {
    const key = `${W}x${H}_${biome.id}_${period}`;
    if (bgCacheKey !== key || !bgCacheCanvas) {
      buildStaticBackgroundCache(W, H, biome, period);
      bgCacheKey = key;
    }

    ctx.save();
    if (bgCacheCanvas) {
      ctx.drawImage(bgCacheCanvas, 0, 0);
    }

    const horizonY = H * 0.72;
    const isDark = period === 'NIGHT';

    // Lightweight dynamic overlay (twinkling stars / soft drifting clouds / subtle ripples)
    if (isDark) {
      for (let i = 0; i < 18; i++) {
        const sx = (i * 79 + 23) % (W - 12) + 6;
        const sy = 44 + ((i * 47) % Math.floor(H * 0.44));
        const a = 0.35 + Math.abs(Math.sin(time * 2 + i)) * 0.65;
        ctx.fillStyle = `rgba(254, 249, 195, ${a.toFixed(2)})`;
        ctx.fillRect(sx, sy, (i % 4 === 0) ? 2 : 1, (i % 4 === 0) ? 2 : 1);
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      const drawCloud = (cx, cy, sc) => {
        ctx.beginPath();
        ctx.arc(cx - 22 * sc, cy + 4 * sc, 14 * sc, 0, Math.PI * 2);
        ctx.arc(cx - 4 * sc, cy - 4 * sc, 19 * sc, 0, Math.PI * 2);
        ctx.arc(cx + 18 * sc, cy + 2 * sc, 15 * sc, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCloud(((time * 10) % (W + 140)) - 70, H * 0.24, 1.0);
      drawCloud(((time * 6 + 220) % (W + 140)) - 70, H * 0.33, 0.72);
    }

    if (biome.id === 'ABYSS_OCEAN') {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const wy = horizonY + 14 + i * 18;
        const wx = ((time * 18 + i * 95) % (W + 80)) - 40;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 22, wy - 3, wx + 44, wy);
        ctx.stroke();
      }
    } else if (biome.id !== 'CYBER_CITY' && biome.id !== 'QUANTUM_NEXUS') {
      const sway = Math.sin(time * 2.4) * 3;
      ctx.strokeStyle = isDark ? 'rgba(71, 85, 105, 0.45)' : hexAlpha(biome.groundDark, 0.6);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let gx = 16; gx < W; gx += 42) {
        const gy = horizonY + 12 + ((gx * 7) % 34);
        ctx.moveTo(gx, gy + 8);
        ctx.quadraticCurveTo(gx + sway, gy, gx + sway * 1.4, gy - 4);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHDWeather(ctx, W, H, weather, drops, time) {
    if (weather === 'SUNNY') return;
    ctx.save();
    drops.forEach((d, idx) => {
      const x = (d.x / 160) * W;
      const y = (d.y / 120) * H;
      if (weather === 'RAIN') {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.58)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + 14);
        ctx.stroke();
      } else if (weather === 'SNOW') {
        const r = 1.8 + (idx % 3) * 1.1;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (weather === 'DATA_STORM') {
        ctx.fillStyle = 'rgba(74, 222, 128, 0.78)';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(d.ch, x, y);
      } else if (weather === 'METEOR') {
        const mx = ((x - time * 80) % W + W) % W;
        const my = (y * 0.6) + 38;
        const g = ctx.createLinearGradient(mx, my, mx + 26, my - 12);
        g.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        g.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + 26, my - 12);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  // ==========================================================================
  // 6. HD PROPS, FOOD, PROJECTILES & CINEMATIC BATTLE FX
  // ==========================================================================
  function drawHDProp(ctx, kind, x, y, size = 28, time = 0, palette = null) {
    ctx.save();
    ctx.translate(x, y);
    const r = size * 0.5;

    if (kind === 'MEAT') {
      // Sizzling Anime Bone-In Meat
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-r * 1.15, -r * 0.22, r * 2.3, r * 0.44, 5);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = makeSphereGrad(ctx, 0, 0, r * 0.95, '#dc2626');
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.82, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.5)';
      ctx.beginPath(); ctx.ellipse(-r * 0.22, -r * 0.22, r * 0.26, r * 0.14, -0.3, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'PROTEIN') {
      // Sci-Fi Glowing Capsule
      ctx.fillStyle = makeMetalGrad(ctx, -r * 0.6, -r, r * 0.6, r, '#0284c7');
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-r * 0.55, -r * 0.85, r * 1.1, r * 1.7, r * 0.55); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.roundRect(-r * 0.45, -r * 0.72, r * 0.9, r * 0.65, r * 0.4); ctx.fill();
    } else if (kind === 'CANDY') {
      // Sparkling Pink Bond Candy
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.5); ctx.lineTo(-r * 0.4, 0); ctx.lineTo(-r, r * 0.5); ctx.closePath();
      ctx.moveTo(r, -r * 0.5); ctx.lineTo(r * 0.4, 0); ctx.lineTo(r, r * 0.5); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = makeSphereGrad(ctx, 0, 0, r * 0.65, '#ec4899');
      ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'FIREBALL') {
      const c1 = (palette && palette[0]) || '#f97316';
      const c2 = (palette && palette[1]) || '#fde047';
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.35);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, c2);
      g.addColorStop(0.7, c1);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'BOLT') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.4); ctx.lineTo(-r * 0.2, -r * 0.1);
      ctx.lineTo(-r * 0.4, r * 0.35); ctx.lineTo(r, 0);
      ctx.stroke();
    } else if (kind === 'ICE') {
      ctx.fillStyle = makeMetalGrad(ctx, -r, -r, r, r, '#38bdf8');
      ctx.shadowColor = '#bae6fd'; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(r * 1.2, 0); ctx.lineTo(0, -r * 0.65); ctx.lineTo(-r * 1.1, 0); ctx.lineTo(0, r * 0.65);
      ctx.closePath(); ctx.fill();
    } else if (kind === 'CAPTURE_RING') {
      ctx.rotate(time * 8);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'HEART') {
      ctx.fillStyle = '#f43f5e';
      ctx.shadowColor = '#fb7185'; ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.6);
      ctx.bezierCurveTo(-r, 0, -r, -r * 0.8, 0, -r * 0.25);
      ctx.bezierCurveTo(r, -r * 0.8, r, 0, 0, r * 0.6);
      ctx.fill();
    } else if (kind === 'STAR') {
      ctx.rotate(time * 3);
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#facc15'; ctx.shadowBlur = 12;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.42;
        const a = (i * Math.PI) / 5;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill();
    } else if (kind === 'BUTTERFLY') {
      const wf = 0.55 + Math.abs(Math.sin(time * 14)) * 0.55;
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.ellipse(-r * 0.45 * wf, -r * 0.2, r * 0.5 * wf, r * 0.4, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.45 * wf, -r * 0.2, r * 0.5 * wf, r * 0.4, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'BALL') {
      ctx.fillStyle = makeSphereGrad(ctx, 0, 0, r, '#ef4444');
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.25, r * 0.25, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'POOP') {
      ctx.fillStyle = makeSphereGrad(ctx, 0, 4, r, '#92400e');
      ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, r * 0.4, r * 0.85, r * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r * 0.35, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -r * 0.36, r * 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (kind === 'SKULL') {
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -2, r * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(-r * 0.25, -2, r * 0.18, 0, Math.PI * 2); ctx.arc(r * 0.25, -2, r * 0.18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ==========================================================================
  // 7. CINEMATIC ANIME-STYLE BATTLE VISUAL EFFECTS SUITE
  // ==========================================================================
  function drawVSIntro(ctx, W, H, playerSp, enemySp, progress, isBoss, advLabel, options = {}) {
    const usePixelSprites = Boolean(options && options.usePixelSprites && root.DIGI_SPRITE_ASSETS);
    const nowMs = (options && options.nowMs) || (progress * 2000);
    ctx.save();
    // Dramatic darkened anime diagonal clash backdrop
    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.fillRect(0, 0, W, H);

    // Sweeping speed lines
    ctx.strokeStyle = isBoss ? 'rgba(244, 63, 94, 0.35)' : 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const y = (i * 25 + progress * 120) % H;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y - 16);
      ctx.stroke();
    }

    // Diagonal color split banners
    const slide = Math.min(1, progress * 2.4);
    const ease = 1 - Math.pow(1 - slide, 3);

    // Player left blue-gold sash
    ctx.fillStyle = 'rgba(14, 165, 233, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 62); ctx.lineTo(W * 0.58 * ease, 62);
    ctx.lineTo(W * 0.44 * ease, 272); ctx.lineTo(0, 272);
    ctx.closePath(); ctx.fill();

    // Enemy right crimson-violet sash
    ctx.fillStyle = isBoss ? 'rgba(225, 29, 72, 0.34)' : 'rgba(168, 85, 247, 0.25)';
    ctx.beginPath();
    ctx.moveTo(W, 62); ctx.lineTo(W - W * 0.58 * ease, 62);
    ctx.lineTo(W - W * 0.44 * ease, 272); ctx.lineTo(W, 272);
    ctx.closePath(); ctx.fill();

    // Slide-in Portraits (Pixel Sprite PNG tajam di mode SPRITE, atau HD 2.5D)
    if (playerSp) {
      const px = -40 + 148 * ease;
      if (usePixelSprites) {
        root.DIGI_SPRITE_ASSETS.drawPixelSprite(ctx, playerSp, px, 238, {
          animState: 'attack',
          nowMs,
          flipX: false,
          showShadow: true,
          showAura: true
        });
      } else {
        drawHDDigimon(ctx, playerSp, px, 182, 132, { flipX: false, time: progress * 2, pose: 'ATTACK' });
      }
    }
    if (enemySp) {
      const ex = W + 40 - 148 * ease;
      if (usePixelSprites) {
        root.DIGI_SPRITE_ASSETS.drawPixelSprite(ctx, enemySp, ex, 238, {
          animState: 'attack',
          nowMs: nowMs + 300,
          flipX: true,
          showShadow: true,
          showAura: true
        });
      } else {
        drawHDDigimon(ctx, enemySp, ex, 182, 132, { flipX: true, time: progress * 2 + 1, pose: 'ATTACK' });
      }
    }

    // Glowing VS Emblem in Center!
    const pulse = 1 + Math.sin(progress * 18) * 0.08;
    ctx.save();
    ctx.translate(W / 2, 166);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = isBoss ? '#fb7185' : '#fde047';
    ctx.lineWidth = 4;
    ctx.shadowColor = isBoss ? '#f43f5e' : '#facc15';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.font = '900 28px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.fillText('VS', 0, 2);
    ctx.restore();

    // Banner Titles
    ctx.font = '900 18px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = isBoss ? '#fb7185' : '#38bdf8';
    ctx.fillText(isBoss ? '👑 BOSS SHOWDOWN!' : '⚔️ WILD ENCOUNTER!', W / 2, 34);

    if (advLabel) {
      ctx.font = '800 13px "Inter", sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.fillText(advLabel, W / 2, 304);
    }
    ctx.restore();
  }

  function drawChargeOrb(ctx, cx, cy, progress, colors, time) {
    const c1 = (colors && colors[0]) || '#f97316';
    const c2 = (colors && colors[1]) || '#fde047';
    const c3 = (colors && colors[2]) || '#38bdf8';
    const rad = 10 + progress * 26 + Math.sin(time * 32) * 3;

    ctx.save();
    // Converging energy intake streams
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI * 2) / 10 + time * 5;
      const dist = Math.max(8, (1 - ((progress * 1.6 + i * 0.13) % 1)) * 74);
      const sx = cx + Math.cos(a) * dist;
      const sy = cy + Math.sin(a) * dist;
      ctx.strokeStyle = hexAlpha(i % 2 === 0 ? c2 : c3, 0.85);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(cx + Math.cos(a) * (dist * 0.55), cy + Math.sin(a) * (dist * 0.55));
      ctx.stroke();
    }

    // Rotating tech/arcane charge ring
    ctx.translate(cx, cy);
    ctx.rotate(time * 6);
    ctx.strokeStyle = hexAlpha(c2, 0.8);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 1.25, 0, Math.PI * 1.4);
    ctx.stroke();

    // Glowing volumetric energy core
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rad * 1.35);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, c2);
    g.addColorStop(0.7, c1);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSkillCutIn(ctx, W, H, digimon, skillName, progress, isPlayer, options = {}) {
    const usePixelSprites = Boolean(options && options.usePixelSprites && root.DIGI_SPRITE_ASSETS);
    const nowMs = (options && options.nowMs) || (progress * 3000);
    ctx.save();
    const bandY = 112;
    const bandH = 128;
    const prim = (digimon && digimon.palette && digimon.palette[0]) || (isPlayer ? '#0284c7' : '#be123c');
    const acc  = (digimon && digimon.palette && digimon.palette[2]) || '#fde047';

    // Dark vignette backdrop
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fillRect(0, 0, W, H);

    // Vibrant angled cut-in band
    const bg = ctx.createLinearGradient(0, bandY, W, bandY + bandH);
    bg.addColorStop(0, shadeHex(prim, -0.55));
    bg.addColorStop(0.5, prim);
    bg.addColorStop(1, shadeHex(prim, -0.45));
    ctx.fillStyle = bg;
    ctx.fillRect(0, bandY, W, bandH);

    // High-speed anime action lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 14; i++) {
      const ly = bandY + 8 + ((i * 19) % (bandH - 16));
      const lx = ((progress * 520 + i * 73) % (W + 120)) - 120;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 90, ly);
      ctx.stroke();
    }

    // Glowing border rails
    ctx.fillStyle = '#fde047';
    ctx.fillRect(0, bandY, W, 4);
    ctx.fillRect(0, bandY + bandH - 4, W, 4);

    // Zoomed-in Attacking Digimon
    const slide = Math.min(1, progress * 3.2);
    const ease = 1 - Math.pow(1 - slide, 3);
    const px = isPlayer ? (-40 + 135 * ease) : (W + 40 - 135 * ease);
    if (digimon) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bandY + 4, W, bandH - 8);
      ctx.clip();
      if (usePixelSprites) {
        root.DIGI_SPRITE_ASSETS.drawPixelSprite(ctx, digimon, px, bandY + bandH - 6, {
          animState: 'attack',
          nowMs,
          flipX: !isPlayer,
          showShadow: false,
          showAura: true
        });
      } else {
        drawHDDigimon(ctx, digimon, px, bandY + 72, 164, { flipX: !isPlayer, time: progress * 3, pose: 'ATTACK' });
      }
      ctx.restore();
    }

    // Blazing Skill Name Typography
    const tx = isPlayer ? 295 : 185;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 12px "Inter", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(isPlayer ? '⚡ SPECIAL BURST!' : '⚠️ ENEMY SPECIAL!', tx, bandY + 38);

    ctx.font = '900 22px "Inter", sans-serif';
    ctx.shadowColor = acc;
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#090d16';
    ctx.fillText(skillName + '!', tx + 2, bandY + 72);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(skillName + '!', tx, bandY + 70);
    ctx.restore();
  }

  function drawProjectileWithTrail(ctx, kind, x, y, dir, size, colors, time) {
    const c1 = (colors && colors[0]) || '#f97316';
    const c2 = (colors && colors[1]) || '#fde047';
    ctx.save();
    // Long glowing comet wake trail behind projectile
    const trailLen = size * 2.8;
    const tg = ctx.createLinearGradient(x, y, x - dir * trailLen, y);
    tg.addColorStop(0, hexAlpha(c2, 0.9));
    tg.addColorStop(0.45, hexAlpha(c1, 0.55));
    tg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(x, y - size * 0.45);
    ctx.lineTo(x - dir * trailLen, y);
    ctx.lineTo(x, y + size * 0.45);
    ctx.closePath();
    ctx.fill();

    // Orbiting sparks around projectile
    for (let i = 0; i < 4; i++) {
      const a = time * 14 + i * (Math.PI / 2);
      const sx = x - dir * (i * 9) + Math.cos(a) * 10;
      const sy = y + Math.sin(a) * (size * 0.48);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    drawHDProp(ctx, kind, x, y, size, time, colors);
    ctx.restore();
  }

  function drawEnergyBeam(ctx, x1, y1, x2, y2, thickness, colors, time) {
    const c1 = (colors && colors[0]) || '#f97316';
    const c2 = (colors && colors[1]) || '#fde047';
    const pulse = thickness + Math.sin(time * 40) * 5;

    ctx.save();
    // Outer volumetric bloom
    ctx.lineCap = 'round';
    ctx.strokeStyle = hexAlpha(c1, 0.48);
    ctx.lineWidth = pulse * 2.0;
    ctx.shadowColor = c1;
    ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    // Mid vibrant energy layer
    ctx.strokeStyle = c2;
    ctx.lineWidth = pulse * 1.05;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    // White-hot plasma core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(4, pulse * 0.45);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    // Crackling side energy lightning arcs
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const bx = x1 + (x2 - x1) * f;
      const by = y1 + (y2 - y1) * f + (i === 0 || i === steps ? 0 : Math.sin(time * 50 + i * 2.7) * pulse * 0.9);
      if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
    }
    ctx.stroke();

    // Muzzle flash sphere
    const mg = ctx.createRadialGradient(x1, y1, 2, x1, y1, pulse * 1.4);
    mg.addColorStop(0, '#ffffff');
    mg.addColorStop(0.5, c2);
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(x1, y1, pulse * 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBeamClash(ctx, W, H, clashX, playerColors, enemyColors, time) {
    const cy = 186;
    drawEnergyBeam(ctx, 108, cy, clashX, cy, 18, playerColors, time);
    drawEnergyBeam(ctx, W - 108, cy, clashX, cy, 18, enemyColors, time + 1.5);

    // Violent turbulent central collision sphere!
    ctx.save();
    const rad = 32 + Math.sin(time * 48) * 7;
    const cg = ctx.createRadialGradient(clashX, cy, 4, clashX, cy, rad * 1.7);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.35, '#fef08a');
    cg.addColorStop(0.65, 'rgba(56, 189, 248, 0.7)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(clashX, cy, rad * 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Crackling spark bolts radiating from clash point
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = time * 10 + (i * Math.PI) / 4;
      const r1 = rad * 0.6;
      const r2 = rad * 1.85 + Math.sin(time * 30 + i) * 10;
      ctx.beginPath();
      ctx.moveTo(clashX + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(clashX + Math.cos(a + 0.12) * r2, cy + Math.sin(a + 0.12) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawShockwaveExplosion(ctx, cx, cy, progress, colors, isCrit = false) {
    const c1 = (colors && colors[0]) || '#f97316';
    const c2 = (colors && colors[1]) || '#fde047';
    const alpha = Math.max(0, 1 - progress);
    const maxR = isCrit ? 115 : 82;

    ctx.save();
    // Bright impact core flash (first 35%)
    if (progress < 0.4) {
      const fAlpha = (1 - progress / 0.4) * 0.9;
      const fg = ctx.createRadialGradient(cx, cy, 2, cx, cy, maxR * 0.85);
      fg.addColorStop(0, `rgba(255,255,255,${fAlpha.toFixed(2)})`);
      fg.addColorStop(0.45, hexAlpha(c2, fAlpha * 0.85));
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(cx, cy, maxR * 0.85, 0, Math.PI * 2); ctx.fill();
    }

    // Outer primary shockwave ring
    ctx.strokeStyle = hexAlpha(c2, alpha);
    ctx.lineWidth = Math.max(1.5, (1 - progress) * (isCrit ? 9 : 6));
    ctx.beginPath();
    ctx.arc(cx, cy, 12 + progress * maxR, 0, Math.PI * 2);
    ctx.stroke();

    // Inner secondary shockwave ring
    if (progress > 0.12) {
      const p2 = (progress - 0.12) / 0.88;
      ctx.strokeStyle = hexAlpha(c1, (1 - p2) * 0.85);
      ctx.lineWidth = Math.max(1, (1 - p2) * 5);
      ctx.beginPath();
      ctx.arc(cx, cy, 8 + p2 * maxR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Anime radial impact burst spikes
    const spikes = isCrit ? 12 : 8;
    ctx.strokeStyle = hexAlpha('#ffffff', alpha * 0.9);
    ctx.lineWidth = isCrit ? 3 : 2;
    for (let i = 0; i < spikes; i++) {
      const a = (i * Math.PI * 2) / spikes + 0.2;
      const r1 = 14 + progress * maxR * 0.55;
      const r2 = 28 + progress * maxR * 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBarrierDome(ctx, cx, cy, r, isParry, time) {
    ctx.save();
    const col = isParry ? '#fde047' : '#38bdf8';
    const g = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
    g.addColorStop(0, hexAlpha(col, 0.08));
    g.addColorStop(0.75, hexAlpha(col, 0.34));
    g.addColorStop(1, hexAlpha('#ffffff', 0.82));
    ctx.fillStyle = g;
    ctx.strokeStyle = col;
    ctx.lineWidth = isParry ? 3.5 : 2.5;
    ctx.shadowColor = col;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(cx, cy, r + Math.sin(time * 24) * 2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Hexagonal energy facets inside shield
    ctx.strokeStyle = hexAlpha('#ffffff', 0.55);
    ctx.lineWidth = 1.4;
    ctx.translate(cx, cy);
    ctx.rotate(time * 2);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const hx = Math.cos(a) * r * 0.68;
      const hy = Math.sin(a) * r * 0.68;
      if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawCaptureSphere(ctx, cx, cy, pulseCount, progress, time) {
    ctx.save();
    const rad = 52 + Math.sin(time * 16) * 3;
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, rad);
    g.addColorStop(0, 'rgba(56, 189, 248, 0.15)');
    g.addColorStop(0.7, 'rgba(34, 211, 238, 0.42)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0.85)');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Rotating orbital scan rings
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rad * 1.15, rad * 0.35, time * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rad * 1.15, rad * 0.35, -time * 2.5 + 1, 0, Math.PI * 2);
    ctx.stroke();

    // Expanding scan pulse wave
    const pWave = (progress * 3) % 1;
    ctx.strokeStyle = hexAlpha('#ffffff', 1 - pWave);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, rad * (0.6 + pWave * 0.9), 0, Math.PI * 2);
    ctx.stroke();

    // Lock-on pip indicators (1..3)
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < pulseCount ? '#4ade80' : 'rgba(148,163,184,0.4)';
      ctx.beginPath();
      ctx.arc(cx - 18 + i * 18, cy - rad - 14, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawKODissolve(ctx, cx, cy, progress, color = '#38bdf8') {
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const seed = (i * 137.5) % 360;
      const spreadX = Math.sin(seed) * (24 + progress * 48);
      const liftY = -progress * (45 + (i % 5) * 26) + Math.cos(seed) * 18;
      const sz = Math.max(2, (1 - progress) * (6 + (i % 4) * 3));
      const a = Math.max(0, 1 - progress * 1.05);
      ctx.fillStyle = i % 3 === 0 ? hexAlpha('#ffffff', a) : hexAlpha(color, a);
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.fillRect(cx + spreadX - sz / 2, cy + liftY - sz / 2, sz, sz);
    }
    ctx.restore();
  }

  // ==========================================================================
  // 8. CACHED HD THUMBNAIL RENDERER FOR 2,048 DIGIDEX & BANK CARDS
  // ==========================================================================
  const hdPreviewCache = new Map();

  function renderHDPreviewDataURL(digimon, silhouette = false) {
    if (!digimon || typeof document === 'undefined') return '';
    const key = `${digimon.id}_${silhouette ? 'S' : 'U'}`;
    if (hdPreviewCache.has(key)) return hdPreviewCache.get(key);

    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const cctx = c.getContext('2d');
    drawHDDigimon(cctx, digimon, 48, 52, 78, { time: 0.4, pose: 'IDLE', silhouette });

    const url = c.toDataURL('image/png');
    if (hdPreviewCache.size > 420) {
      const oldest = hdPreviewCache.keys().next().value;
      hdPreviewCache.delete(oldest);
    }
    hdPreviewCache.set(key, url);
    return url;
  }

  const exported = {
    shadeHex,
    hexAlpha,
    drawHDDigimon,
    drawHDEgg,
    drawHDBackground,
    drawHDWeather,
    drawHDProp,
    drawVSIntro,
    drawChargeOrb,
    drawSkillCutIn,
    drawProjectileWithTrail,
    drawEnergyBeam,
    drawBeamClash,
    drawShockwaveExplosion,
    drawBarrierDome,
    drawCaptureSphere,
    drawKODissolve,
    renderHDPreviewDataURL
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.DIGI_HD = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
