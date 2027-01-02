/* ═══════════════════════════════════════════════════════════════════════════
   KARMA YOGA · AUDIO DIRECTOR
   A quiet score for the field: a tanpura-like drone that shades per chapter,
   wind that breathes, plucked chimes for choices, a bell for chapter ends.
   Everything is synthesised — no sample files, no network.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  // Per-chapter root (Hz) and colour. Low = grounding, higher = airy.
  var ROOTS = {
    1: { root: 102.0, air: 0.05, ratio: 1.5 },
    2: { root: 108.0, air: 0.05, ratio: 1.5 },
    3: { root: 114.0, air: 0.06, ratio: 1.5 },
    4: { root: 120.0, air: 0.05, ratio: 1.5 },
    5: { root: 96.0, air: 0.08, ratio: 1.33 },
    6: { root: 126.0, air: 0.06, ratio: 1.5 }
  };

  // A pentatonic-ish set used for choice plucks.
  var SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

  var A = {
    ctx: null,
    master: null,
    drone: null,
    wind: null,
    on: false,
    chapter: 1,
    volume: 0.9,

    init: function () {
      if (this.ctx) return true;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      try {
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0;
        this.master.connect(this.ctx.destination);
        return true;
      } catch (e) {
        this.ctx = null;
        return false;
      }
    },

    resume: function () {
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        try { this.ctx.resume(); } catch (e) { /* ignore */ }
      }
    },

    start: function () {
      if (!this.init()) return false;
      if (this.on) return true;
      this.resume();
      var ctx = this.ctx;

      // ── Drone: root + fifth + octave, slow beating, low-passed ──
      var cfg = ROOTS[this.chapter] || ROOTS[1];
      var droneGain = ctx.createGain();
      droneGain.gain.value = 0.0;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;
      lp.Q.value = 0.6;
      droneGain.connect(lp);
      lp.connect(this.master);

      var makeOsc = function (freq, gain) {
        var o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = freq;
        var g = ctx.createGain();
        g.gain.value = gain;
        o.connect(g);
        g.connect(droneGain);
        o.start();
        return { o: o, g: g };
      };

      var o1 = makeOsc(cfg.root, 0.34);
      var o2 = makeOsc(cfg.root * cfg.ratio, 0.22);
      var o3 = makeOsc(cfg.root * 2, 0.14);
      var o4 = makeOsc(cfg.root * 2 + 0.6, 0.09); // slow beat

      // Amplitude breathing on the drone
      var lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.06;
      var lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.015;
      lfo.connect(lfoGain);
      lfoGain.connect(droneGain.gain);
      lfo.start();

      // ── Wind: filtered noise with a slow sweep ──
      var windGain = ctx.createGain();
      windGain.gain.value = 0.0;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 320;
      bp.Q.value = 0.5;
      bp.connect(windGain);
      windGain.connect(this.master);

      var noiseSrc = null;
      try {
        var len = Math.floor(ctx.sampleRate * 2.5);
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
        noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = buf;
        noiseSrc.loop = true;
        noiseSrc.connect(bp);
        noiseSrc.start();
      } catch (e) { noiseSrc = null; }

      var windLfo = ctx.createOscillator();
      windLfo.type = 'sine';
      windLfo.frequency.value = 0.045;
      var windLfoGain = ctx.createGain();
      windLfoGain.gain.value = 90;
      windLfo.connect(windLfoGain);
      windLfoGain.connect(bp.frequency);
      windLfo.start();

      // Fade in
      this.master.gain.cancelScheduledValues(ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(this.volume * 0.55, ctx.currentTime + 2.4);
      droneGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 4);
      windGain.gain.linearRampToValueAtTime(cfg.air, ctx.currentTime + 5);

      this.drone = { o1: o1, o2: o2, o3: o3, o4: o4, gain: droneGain, lp: lp, lfo: lfo, cfg: cfg };
      this.wind = { gain: windGain, bp: bp, lfo: windLfo, src: noiseSrc };
      this.on = true;
      return true;
    },

    stop: function () {
      if (!this.on || !this.ctx) { this.on = false; return; }
      var ctx = this.ctx;
      try {
        this.master.gain.cancelScheduledValues(ctx.currentTime);
        this.master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.4);
      } catch (e) { /* ignore */ }

      var drone = this.drone;
      var wind = this.wind;
      var self = this;
      setTimeout(function () {
        try {
          if (drone) {
            drone.o1.o.stop(); drone.o2.o.stop(); drone.o3.o.stop(); drone.o4.o.stop();
            drone.lfo.stop();
          }
          if (wind) {
            if (wind.src) wind.src.stop();
            wind.lfo.stop();
          }
        } catch (e) { /* ignore */ }
        self.drone = null;
        self.wind = null;
      }, 1600);

      this.on = false;
    },

    toggle: function () {
      if (this.on) { this.stop(); return false; }
      this.start();
      return this.on;
    },

    setChapter: function (ch) {
      ch = Number(ch) || 1;
      if (ch === this.chapter) return;
      this.chapter = ch;
      if (!this.on || !this.ctx || !this.drone) return;
      var cfg = ROOTS[ch] || ROOTS[1];
      var t = this.ctx.currentTime;
      try {
        this.drone.o1.o.frequency.linearRampToValueAtTime(cfg.root, t + 2.5);
        this.drone.o2.o.frequency.linearRampToValueAtTime(cfg.root * cfg.ratio, t + 2.5);
        this.drone.o3.o.frequency.linearRampToValueAtTime(cfg.root * 2, t + 2.5);
        this.drone.o4.o.frequency.linearRampToValueAtTime(cfg.root * 2 + 0.6, t + 2.5);
        if (this.wind) this.wind.gain.gain.linearRampToValueAtTime(cfg.air, t + 2.5);
      } catch (e) { /* ignore */ }
    },

    /** Single plucked note (voice-like, short). */
    pluck: function (semitone, gain, dur, when) {
      if (!this.on || !this.ctx) return;
      this.resume();
      var ctx = this.ctx;
      var t = (when || 0) + ctx.currentTime;
      var freq = 216 * Math.pow(2, semitone / 12);

      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, t);
      lp.frequency.exponentialRampToValueAtTime(900, t + dur);

      var o1 = ctx.createOscillator();
      o1.type = 'triangle';
      o1.frequency.setValueAtTime(freq, t);

      var o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(freq * 2, t);
      var g2 = ctx.createGain();
      g2.gain.value = 0.18;

      o1.connect(lp);
      o2.connect(g2);
      g2.connect(lp);
      lp.connect(g);
      g.connect(this.master);

      o1.start(t);
      o2.start(t);
      o1.stop(t + dur + 0.1);
      o2.stop(t + dur + 0.1);
    },

    /** Choice cue: rises for positive, falls for negative, like a sitar answer. */
    chime: function (kind) {
      var seq = [0, 4, 7];
      if (kind === 'negative') seq = [9, 5, 2];
      if (kind === 'reflect') seq = [4, 7, 12];
      if (kind === 'chapter') seq = [0, 7, 12, 19];
      for (var i = 0; i < seq.length; i++) {
        this.pluck(seq[i], 0.05 - i * 0.008, 1.4, i * 0.07);
      }
    },

    /** Bell at chapter close: a low struck bell with a long decay. */
    bell: function () {
      if (!this.on || !this.ctx) return;
      this.resume();
      var ctx = this.ctx;
      var t = ctx.currentTime;
      var base = 196;
      var partials = [1, 2.01, 2.98, 4.02];
      for (var i = 0; i < partials.length; i++) {
        var o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = base * partials[i];
        var g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.05 / (i + 1), t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0006, t + 4.5 - i * 0.5);
        o.connect(g);
        g.connect(this.master);
        o.start(t);
        o.stop(t + 5);
      }
    },

    /** A breath: soft filtered noise swell, used on chapter intro. */
    breath: function () {
      if (!this.on || !this.ctx) return;
      this.resume();
      var ctx = this.ctx;
      var t = ctx.currentTime;
      try {
        var len = Math.floor(ctx.sampleRate * 2.2);
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          var env = Math.sin((i / len) * Math.PI);
          d[i] = (Math.random() * 2 - 1) * 0.4 * env;
        }
        var src = ctx.createBufferSource();
        src.buffer = buf;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(260, t);
        bp.frequency.linearRampToValueAtTime(620, t + 1.2);
        bp.Q.value = 0.6;
        var g = ctx.createGain();
        g.gain.value = 0.12;
        src.connect(bp);
        bp.connect(g);
        g.connect(this.master);
        src.start(t);
      } catch (e) { /* ignore */ }
    }
  };

  global.KYAudio = A;
})(window);
