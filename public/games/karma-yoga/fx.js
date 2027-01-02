/* ═══════════════════════════════════════════════════════════════════════════
   KARMA YOGA · ATMOSPHERE ENGINE (FX)
   A quiet cinematic layer behind the text: per-chapter sky, moving sun,
   dust motes, and ember bursts when a choice is made.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var PALETTES = {
    1: { a: '#1a0e06', b: '#0a0806', glow: '#b07a2e', mote: '#e8c877', sun: '#e2a24a' }, // Sankata · ember dawn
    2: { a: '#171008', b: '#0a0806', glow: '#c9a24a', mote: '#e8c877', sun: '#d9b26a' }, // Karma · gold dust
    3: { a: '#1a0e12', b: '#0a0806', glow: '#a8714f', mote: '#f2c9a4', sun: '#e0a070' }, // Svabhava · rose sand
    4: { a: '#1c1206', b: '#0a0806', glow: '#d9a441', mote: '#ffe1a0', sun: '#f0c060' }, // Samatva · amber noon
    5: { a: '#0d1020', b: '#080810', glow: '#7a86c9', mote: '#c7d2ff', sun: '#9aa8e8' }, // Bhakti · night violet
    6: { a: '#121320', b: '#090a10', glow: '#c9c2a2', mote: '#fff5d6', sun: '#f2e6c2' }  // Sakshi · pale dawn
  };

  var FX = {
    canvas: null,
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    raf: null,
    running: false,
    reduced: false,
    chapter: 1,
    pal: PALETTES[1],
    glyph: '',
    glyphPhase: 0,
    motes: [],
    embers: [],
    progress: 0,
    last: 0,

    init: function () {
      if (this.canvas) return;
      try {
        this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch (e) { this.reduced = false; }

      var c = document.createElement('canvas');
      c.id = 'fx-canvas';
      c.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(c, document.body.firstChild);

      this.canvas = c;
      try {
        this.ctx = c.getContext('2d');
      } catch (e) { this.ctx = null; }
      if (!this.ctx) return;

      this.resize();
      window.addEventListener('resize', function () { FX.resize(); });

      var count = Math.max(28, Math.min(90, Math.round((this.w * this.h) / 26000)));
      this.motes = [];
      for (var i = 0; i < count; i++) this.motes.push(this.newMote(true));

      this.draw();
      if (!this.reduced) this.start();
    },

    resize: function () {
      if (!this.canvas) return;
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      this.canvas.style.width = this.w + 'px';
      this.canvas.style.height = this.h + 'px';
      if (this.ctx) this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    newMote: function (anywhere) {
      return {
        x: Math.random() * this.w,
        y: anywhere ? Math.random() * this.h : this.h + 10 + Math.random() * 40,
        r: 0.6 + Math.random() * 1.8,
        vy: -(0.08 + Math.random() * 0.24),
        vx: (Math.random() - 0.5) * 0.16,
        alpha: 0.12 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8
      };
    },

    setChapter: function (ch, progress, glyph) {
      ch = Number(ch) || 1;
      if (!PALETTES[ch]) ch = 1;
      this.chapter = ch;
      this.pal = PALETTES[ch];
      if (glyph) this.glyph = String(glyph);
      if (typeof progress === 'number') this.progress = Math.max(0, Math.min(1, progress));
      if (document.body && document.body.style) {
        document.body.style.setProperty('--chapter-glow', this.pal.glow);
        document.body.style.setProperty('--chapter-sun', this.pal.sun);
      }
      if (this.reduced) this.draw();
    },

    /** Ember burst when a choice is made. */
    burst: function (x, y, kind) {
      if (!this.ctx || this.reduced) return;
      var pal = this.pal;
      var count = kind === 'negative' ? 16 : 22;
      for (var i = 0; i < count; i++) {
        var ang = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 1.2;
        var sp = 1.2 + Math.random() * 3.4;
        this.embers.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          life: 1,
          decay: 0.012 + Math.random() * 0.016,
          r: 1 + Math.random() * 2.4,
          color: kind === 'negative' ? '#f87171' : pal.sun
        });
      }
      if (this.embers.length > 160) this.embers = this.embers.slice(-160);
    },

    start: function () {
      if (this.running) return;
      this.running = true;
      this.last = 0;
      var self = this;
      var loop = function (ts) {
        if (!self.running) return;
        self.raf = requestAnimationFrame(loop);
        if (ts && self.last && ts - self.last < 30) return; // ~30fps cap
        self.last = ts || 0;
        self.step();
        self.draw();
      };
      this.raf = requestAnimationFrame(loop);
    },

    stop: function () {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
    },

    step: function () {
      this.glyphPhase += 0.0025;
      for (var i = 0; i < this.motes.length; i++) {
        var m = this.motes[i];
        m.y += m.vy;
        m.x += m.vx;
        m.phase += 0.01 * m.speed;
        if (m.y < -12) this.motes[i] = this.newMote(false);
      }
      for (var j = this.embers.length - 1; j >= 0; j--) {
        var e = this.embers[j];
        e.x += e.vx;
        e.y += e.vy;
        e.vy += 0.02;
        e.vx *= 0.985;
        e.life -= e.decay;
        if (e.life <= 0) this.embers.splice(j, 1);
      }
    },

    draw: function () {
      var ctx = this.ctx;
      if (!ctx) return;
      var w = this.w;
      var h = this.h;
      var pal = this.pal;

      ctx.clearRect(0, 0, w, h);

      // Sky wash
      var sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, pal.a);
      sky.addColorStop(0.55, pal.b);
      sky.addColorStop(1, pal.b);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // The sun travelling across the field as the chapter progresses
      var t = this.progress || 0;
      var sx = w * (0.12 + t * 0.76);
      var arc = Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.85));
      var sy = h * (0.52 - arc * 0.34);

      var halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(w, h) * 0.55);
      halo.addColorStop(0, this.hexA(pal.glow, 0.28));
      halo.addColorStop(0.35, this.hexA(pal.glow, 0.1));
      halo.addColorStop(1, this.hexA(pal.glow, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      ctx.beginPath();
      ctx.arc(sx, sy, 26, 0, Math.PI * 2);
      ctx.fillStyle = this.hexA(pal.sun, 0.5);
      ctx.fill();

      // Chapter glyph — a slow, breath-sized watermark of the chapter's name
      if (this.glyph) {
        ctx.save();
        var size = Math.min(w, h) * 0.62;
        ctx.font = size + 'px "Noto Sans Devanagari", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        var gx = w * 0.72;
        var gy = h * 0.40;
        var drift = Math.sin(this.glyphPhase) * 10;
        var breathe = 0.028 + (Math.sin(this.glyphPhase * 1.4) * 0.5 + 0.5) * 0.022;
        ctx.fillStyle = this.hexA(pal.glow, breathe);
        ctx.fillText(this.glyph, gx + drift, gy);
        ctx.restore();
      }

      // Field horizon haze
      var haze = ctx.createLinearGradient(0, h * 0.62, 0, h);
      haze.addColorStop(0, this.hexA(pal.glow, 0));
      haze.addColorStop(1, this.hexA(pal.glow, 0.09));
      ctx.fillStyle = haze;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);

      // Dust motes
      for (var i = 0; i < this.motes.length; i++) {
        var m = this.motes[i];
        var a = m.alpha * (0.6 + 0.4 * Math.sin(m.phase));
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = this.hexA(pal.mote, a);
        ctx.fill();
      }

      // Embers
      for (var j = 0; j < this.embers.length; j++) {
        var e = this.embers[j];
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * e.life, 0, Math.PI * 2);
        ctx.fillStyle = this.hexA(e.color, e.life * 0.8);
        ctx.fill();
      }
    },

    hexA: function (hex, alpha) {
      var h = String(hex || '#c9a24a').replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var r = parseInt(h.slice(0, 2), 16) || 0;
      var g = parseInt(h.slice(2, 4), 16) || 0;
      var b = parseInt(h.slice(4, 6), 16) || 0;
      return 'rgba(' + r + ',' + g + ',' + b + ',' + Math.max(0, Math.min(1, alpha)).toFixed(3) + ')';
    }
  };

  global.KYFX = FX;
})(window);
