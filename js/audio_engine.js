/**
 * ============================================================================
 * DIGI-PULSE D3 ULTIMATE — 8-BIT CHIPTUNE SYNTHESIZER, DIGIMON CRIES & BGM
 * ============================================================================
 */
(function (root) {
  'use strict';

  class RetroAudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.bgmEnabled = false;
      this.bgmTheme = 'HOME';
      this.bgmTimer = null;
      this.bgmStep = 0;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = root.AudioContext || root.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    playTone(freq, duration = 0.08, type = 'square', delay = 0, gainVal = 0.065, slideTo = null) {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    // Classic Digivice UI Beeps
    beepSelect() { this.playTone(980, 0.045, 'square', 0, 0.055); }
    beepConfirm() {
      this.playTone(1174, 0.05, 'square', 0, 0.065);
      this.playTone(1568, 0.08, 'square', 0.05, 0.065);
    }
    beepCancel() {
      this.playTone(660, 0.05, 'square', 0, 0.055);
      this.playTone(440, 0.08, 'square', 0.05, 0.055);
    }
    beepShake() {
      this.playTone(540, 0.038, 'triangle', 0, 0.075, 860);
      this.playTone(810, 0.045, 'square', 0.035, 0.055);
    }
    beepAlert() {
      this.playTone(1320, 0.065, 'square', 0, 0.075);
      this.playTone(1320, 0.065, 'square', 0.12, 0.075);
    }
    playFootstep() {
      this.playTone(260, 0.025, 'triangle', 0, 0.035, 190);
    }
    playPetPurr() {
      this.playTone(720, 0.06, 'triangle', 0, 0.07, 1080);
      this.playTone(960, 0.08, 'sine', 0.065, 0.075, 1380);
    }
    playCrunch() {
      this.playTone(320, 0.04, 'sawtooth', 0, 0.06, 150);
      this.playTone(420, 0.045, 'square', 0.06, 0.05, 220);
    }
    playSplash() {
      this.playTone(600, 0.12, 'triangle', 0, 0.06, 200);
      this.playTone(420, 0.16, 'sine', 0.09, 0.06, 980);
    }
    playEggCrack() {
      this.playTone(900, 0.03, 'sawtooth', 0, 0.08, 300);
      this.playTone(1240, 0.05, 'square', 0.05, 0.06, 1600);
    }
    playHappy() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => this.playTone(n, 0.085, 'square', i * 0.075, 0.065));
    }
    playHit() {
      this.playTone(240, 0.065, 'sawtooth', 0, 0.10, 95);
      this.playTone(150, 0.10, 'square', 0.04, 0.09, 70);
    }
    playCrit() {
      this.playTone(880, 0.05, 'square', 0, 0.09, 1760);
      this.playTone(220, 0.12, 'sawtooth', 0.04, 0.11, 80);
      this.playTone(1320, 0.12, 'square', 0.08, 0.08);
    }
    playGuard() {
      this.playTone(1200, 0.045, 'triangle', 0, 0.08, 1680);
      this.playTone(1680, 0.07, 'square', 0.045, 0.06);
    }
    playCapture() {
      [587, 740, 880, 1175, 1480].forEach((n, i) => this.playTone(n, 0.09, 'triangle', i * 0.07, 0.075));
    }
    playChargeUp() {
      this.playTone(220, 0.22, 'sawtooth', 0, 0.045, 760);
      this.playTone(330, 0.24, 'triangle', 0.08, 0.045, 980);
    }
    playSpecialCutIn() {
      [523, 659, 784, 1046, 1568].forEach((n, i) => {
        this.playTone(n, i === 4 ? 0.24 : 0.06, 'square', i * 0.055, 0.08);
      });
    }
    playBeamFire() {
      this.playTone(940, 0.14, 'sawtooth', 0, 0.075, 280);
      this.playTone(580, 0.16, 'square', 0.04, 0.06, 190);
    }
    playExplosion() {
      this.playTone(180, 0.14, 'sawtooth', 0, 0.11, 55);
      this.playTone(120, 0.22, 'square', 0.05, 0.10, 42);
      this.playTone(320, 0.08, 'triangle', 0.02, 0.07, 90);
    }
    playClashSpark() {
      this.playTone(620 + Math.random() * 440, 0.045, 'square', 0, 0.055, 320);
    }
    playScanPulse(step = 1) {
      const base = 520 + step * 190;
      this.playTone(base, 0.09, 'triangle', 0, 0.075, base * 1.18);
    }
    playKODissolve() {
      [880, 740, 622, 494, 370, 261].forEach((n, i) => {
        this.playTone(n, 0.11, 'sine', i * 0.085, 0.065, n * 0.85);
      });
    }
    playVictory() {
      const notes = [523, 659, 784, 659, 784, 1046];
      const times = [0, 0.085, 0.17, 0.27, 0.36, 0.47];
      notes.forEach((n, i) => this.playTone(n, i === 5 ? 0.26 : 0.075, 'square', times[i], 0.075));
    }
    playEvolution() {
      [392, 440, 494, 523, 587, 659, 784, 988, 1046].forEach((n, i) => {
        this.playTone(n, i === 8 ? 0.38 : 0.08, 'square', i * 0.075, 0.08);
      });
    }
    playJogress() {
      const seq = [330, 440, 554, 659, 880, 1108, 1318, 1760];
      seq.forEach((n, i) => {
        this.playTone(n, 0.11, 'square', i * 0.065, 0.07);
        this.playTone(n * 0.75, 0.11, 'triangle', i * 0.065, 0.06);
      });
    }
    playGachaReveal(rarity) {
      if (rarity === 'MYTHIC' || rarity === 'LEGENDARY') {
        [523, 659, 784, 1046, 1318, 1568, 2093].forEach((n, i) => {
          this.playTone(n, i === 6 ? 0.34 : 0.08, i % 2 === 0 ? 'square' : 'triangle', i * 0.065, 0.075);
        });
      } else if (rarity === 'EPIC' || rarity === 'RARE') {
        [523, 659, 784, 1046].forEach((n, i) => this.playTone(n, 0.09, 'square', i * 0.07, 0.065));
      } else {
        this.beepConfirm();
      }
    }

    // Procedural Unique Vocal Cry for EVERY single one of the 2,048 Digimon!
    playDigimonCry(digimon) {
      if (!this.enabled || !digimon) return;
      const seed = digimon.seed || 42;
      const stage = digimon.stage || 1;
      const fam = digimon.family || 'DRAGON';

      // Pitch range scales inversely with stage (Baby = cute high chirp, Mega/Ultra = resonant deep power cry)
      const stageBase = [920, 740, 540, 410, 310, 240][Math.min(5, Math.max(0, stage - 1))];
      const freq1 = stageBase + ((seed % 9) - 4) * 32;
      const freq2 = freq1 * (1.15 + ((seed >> 3) % 5) * 0.09);
      const freq3 = freq1 * (0.85 + ((seed >> 6) % 6) * 0.08);

      const waveMap = {
        DRAGON: 'sawtooth', BEAST: 'sawtooth', BIRD: 'triangle', INSECT: 'square',
        PLANT: 'sine', AQUA: 'sine', HOLY: 'triangle', DARK: 'sawtooth',
        MECHA: 'square', MUTANT: 'square', ANCIENT: 'sawtooth', COSMIC: 'triangle'
      };
      const wave = waveMap[fam] || 'square';

      this.playTone(freq1, 0.07, wave, 0, 0.065, freq2);
      this.playTone(freq2, 0.08, wave, 0.075, 0.065, freq3);
      if (stage >= 4) {
        this.playTone(freq3 * 0.5, 0.14, 'square', 0.14, 0.06, freq1 * 0.75);
      }
    }

    // Lightweight 8-Bit Chiptune BGM Sequencer
    setBgm(enabled) {
      this.bgmEnabled = Boolean(enabled);
      if (this.bgmEnabled) {
        this.unlock();
        this.startBgmLoop();
      } else {
        this.stopBgmLoop();
      }
    }

    setBgmTheme(theme) {
      if (this.bgmTheme !== theme) {
        this.bgmTheme = theme;
        this.bgmStep = 0;
      }
    }

    startBgmLoop() {
      this.stopBgmLoop();
      const melodies = {
        HOME:   [523, 0, 659, 784, 0, 659, 587, 523, 440, 0, 523, 659, 587, 0, 494, 0],
        QUEST:  [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 1046, 880, 784, 659, 0],
        BATTLE: [330, 392, 440, 494, 523, 494, 440, 392, 330, 330, 494, 440, 392, 330, 294, 330]
      };
      this.bgmTimer = setInterval(() => {
        if (!this.bgmEnabled || !this.enabled) return;
        const seq = melodies[this.bgmTheme] || melodies.HOME;
        const note = seq[this.bgmStep % seq.length];
        this.bgmStep++;
        if (note > 0) {
          this.playTone(note, 0.12, this.bgmTheme === 'BATTLE' ? 'square' : 'triangle', 0, 0.022);
        }
      }, 210);
    }

    stopBgmLoop() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  root.DIGI_AUDIO = new RetroAudioEngine();
})(typeof window !== 'undefined' ? window : globalThis);
