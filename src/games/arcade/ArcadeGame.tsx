import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Play, RotateCcw, Trophy } from "lucide-react";
import { getArcadeGame, MECHANIC_LABEL, type ArcadeGame as ArcadeDef } from "./catalog";

type Phase = "intro" | "play" | "done";

let audioCtx: AudioContext | null = null;
function tone(freq: number, dur = 0.07, type: OscillatorType = "sine", vol = 0.045) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || (window as any).webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(vol, audioCtx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur + 0.02);
  } catch {
    /* audio optional */
  }
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function glow(ctx: CanvasRenderingContext2D, color: string, blur: number) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}
function noGlow(ctx: CanvasRenderingContext2D) {
  ctx.shadowBlur = 0;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

type Sim = any;

function makeSim(def: ArcadeDef): Sim {
  const s: Sim = {
    score: 0,
    combo: 0,
    best: 0,
    dead: false,
    w: 800,
    h: 600,
    px: 0,
    py: 0,
    downAt: { x: 0, y: 0 },
    held: false,
    t: 0,
  };

  switch (def.mechanic) {
    case "aim": {
      s.targets = [];
      s.spawn = 0.2;
      s.hits = 0;
      s.step = (dt: number) => {
        s.spawn -= dt;
        if (s.spawn <= 0) {
          s.spawn = Math.max(0.35, 0.8 - def.difficulty * 0.06);
          const r = rand(26, 40);
          s.targets.push({
            x: rand(r + 20, Math.max(r + 21, s.w - r - 20)),
            y: rand(r + 76, Math.max(r + 77, s.h - r - 20)),
            r,
            life: rand(1.6, 2.6),
            ttl: 2.6,
            vx: rand(-70, 70),
            vy: rand(-50, 50),
            hue: rand(0, 360),
          });
        }
        for (const t of s.targets) {
          t.life -= dt;
          t.x += t.vx * dt;
          t.y += t.vy * dt;
          if (t.x < t.r + 12) t.vx = Math.abs(t.vx);
          if (t.x > s.w - t.r - 12) t.vx = -Math.abs(t.vx);
          if (t.y < t.r + 64) t.vy = Math.abs(t.vy);
          if (t.y > s.h - t.r - 12) t.vy = -Math.abs(t.vy);
        }
        s.targets = s.targets.filter((t: any) => t.life > 0);
      };
      s.down = (x: number, y: number) => {
        let hit = false;
        for (let i = s.targets.length - 1; i >= 0; i--) {
          const t = s.targets[i];
          if ((x - t.x) ** 2 + (y - t.y) ** 2 <= (t.r + 14) ** 2) {
            hit = true;
            s.score += 10 + s.combo * 2;
            s.combo += 1;
            s.hits += 1;
            s.targets.splice(i, 1);
            tone(480 + Math.min(s.combo, 10) * 40, 0.06, "triangle");
            break;
          }
        }
        if (!hit) s.combo = 0;
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        for (const t of s.targets) {
          const a = clamp(t.life / 1.2, 0, 1);
          ctx.globalAlpha = 0.25 * a;
          ctx.strokeStyle = def.palette[2];
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.r + 16 + Math.sin(s.t * 4 + t.hue) * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = a;
          glow(ctx, def.palette[2], 26);
          ctx.fillStyle = def.palette[1];
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
          ctx.fill();
          noGlow(ctx);
          ctx.fillStyle = def.palette[2];
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.r * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      };
      break;
    }

    case "reflex": {
      s.target = null;
      s.flash = 0;
      s.spawn = () => {
        const r = rand(34, 48);
        s.target = {
          x: rand(r + 26, Math.max(r + 27, s.w - r - 26)),
          y: rand(r + 78, Math.max(r + 79, s.h - r - 26)),
          r,
          ttl: Math.max(0.65, 1.55 - def.difficulty * 0.12),
          max: 1,
        };
        s.target.max = s.target.ttl;
      };
      s.step = (dt: number) => {
        if (!s.target) s.spawn();
        s.flash = Math.max(0, s.flash - dt);
        s.target.ttl -= dt;
        if (s.target.ttl <= 0) {
          s.combo = 0;
          s.spawn();
        }
      };
      s.down = (x: number, y: number) => {
        const t = s.target;
        if (!t) return;
        if ((x - t.x) ** 2 + (y - t.y) ** 2 <= (t.r + 18) ** 2) {
          s.score += 10 + s.combo * 2;
          s.combo += 1;
          s.flash = 0.2;
          tone(520 + Math.min(s.combo, 10) * 45, 0.06, "square", 0.035);
          s.spawn();
        } else {
          s.combo = 0;
        }
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        const t = s.target;
        if (!t) return;
        const ratio = clamp(t.ttl / t.max, 0, 1);
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = def.palette[2];
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r + 26 * ratio + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        glow(ctx, def.palette[2], 34 + s.flash * 200);
        ctx.fillStyle = s.flash > 0 ? "#ffffff" : def.palette[1];
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fill();
        noGlow(ctx);
        ctx.fillStyle = def.palette[2];
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      };
      break;
    }

    case "sequence": {
      const gridN = 3;
      const cellAt = (x: number, y: number) => {
        const size = Math.min(s.w, s.h) * 0.62;
        const cell = size / gridN;
        const x0 = (s.w - size) / 2;
        const y0 = (s.h - size) / 2 + 8;
        const c = Math.floor((x - x0) / cell);
        const r = Math.floor((y - y0) / cell);
        if (c < 0 || c >= gridN || r < 0 || r >= gridN) return -1;
        return r * gridN + c;
      };
      s.cellRect = (idx: number) => {
        const size = Math.min(s.w, s.h) * 0.62;
        const cell = size / gridN;
        const x0 = (s.w - size) / 2;
        const y0 = (s.h - size) / 2 + 8;
        return { x: x0 + (idx % gridN) * cell + 6, y: y0 + Math.floor(idx / gridN) * cell + 6, w: cell - 12, h: cell - 12 };
      };
      s.newSeq = (len: number) => {
        s.seq = Array.from({ length: len }, () => Math.floor(Math.random() * gridN * gridN));
        s.mode = "show";
        s.showClock = 0;
        s.showIdx = -1;
        s.inIdx = 0;
      };
      s.newSeq(3);
      s.flashCell = -1;
      s.flashT = 0;
      s.step = (dt: number) => {
        s.flashT = Math.max(0, s.flashT - dt);
        if (s.mode === "show") {
          s.showClock += dt;
          const step = 0.5;
          const i = Math.floor(s.showClock / step);
          if (i < s.seq.length) s.showIdx = i;
          else {
            s.mode = "input";
            s.showIdx = -1;
            s.inIdx = 0;
          }
        }
      };
      s.down = (x: number, y: number) => {
        if (s.mode !== "input") return;
        const idx = cellAt(x, y);
        if (idx < 0) return;
        if (idx === s.seq[s.inIdx]) {
          s.flashCell = idx;
          s.flashT = 0.18;
          s.inIdx += 1;
          s.score += 4;
          tone(360 + idx * 40, 0.05, "sine");
          if (s.inIdx >= s.seq.length) {
            s.score += s.seq.length * 2;
            s.combo += 1;
            s.newSeq(Math.min(8, s.seq.length + 1));
            tone(660, 0.1, "triangle");
          }
        } else {
          s.combo = 0;
          s.flashCell = -2;
          s.flashT = 0.2;
          s.newSeq(3);
        }
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        for (let i = 0; i < gridN * gridN; i++) {
          const r = s.cellRect(i);
          const showing = s.mode === "show" && s.showIdx >= 0 && s.seq[s.showIdx] === i;
          const flash = s.flashT > 0 && s.flashCell === i;
          const wrong = s.flashT > 0 && s.flashCell === -2;
          ctx.globalAlpha = 1;
          ctx.fillStyle = showing || flash ? def.palette[1] : wrong ? "#7f1d1d" : "rgba(255,255,255,0.05)";
          if (showing || flash) glow(ctx, def.palette[2], 30);
          roundRect(ctx, r.x, r.y, r.w, r.h, 16);
          ctx.fill();
          noGlow(ctx);
          ctx.strokeStyle = "rgba(255,255,255,0.14)";
          ctx.lineWidth = 1.5;
          roundRect(ctx, r.x, r.y, r.w, r.h, 16);
          ctx.stroke();
        }
      };
      break;
    }

    case "memory": {
      const gridN = 4;
      s.cells = () => {
        const size = Math.min(s.w, s.h) * 0.68;
        const cell = size / gridN;
        return { size, cell, x0: (s.w - size) / 2, y0: (s.h - size) / 2 + 8 };
      };
      s.newRound = () => {
        const n = 3 + Math.min(4, def.difficulty);
        const idxs = Array.from({ length: gridN * gridN }, (_, i) => i).sort(() => Math.random() - 0.5);
        s.targets = new Set(idxs.slice(0, n));
        s.found = new Set<number>();
        s.missed = new Set<number>();
        s.mode = "show";
        s.showLeft = 2.4;
      };
      s.newRound();
      s.step = (dt: number) => {
        if (s.mode === "show") {
          s.showLeft -= dt;
          if (s.showLeft <= 0) s.mode = "play";
        }
      };
      s.down = (x: number, y: number) => {
        if (s.mode !== "play") return;
        const { cell, x0, y0 } = s.cells();
        const c = Math.floor((x - x0) / cell);
        const r = Math.floor((y - y0) / cell);
        if (c < 0 || c >= gridN || r < 0 || r >= gridN) return;
        const idx = r * gridN + c;
        if (s.found.has(idx) || s.missed.has(idx)) return;
        if (s.targets.has(idx)) {
          s.found.add(idx);
          s.score += 12;
          s.combo += 1;
          tone(520 + s.found.size * 40, 0.06, "sine");
          if (s.found.size >= s.targets.size) {
            s.score += 10;
            s.newRound();
            tone(760, 0.12, "triangle");
          }
        } else {
          s.missed.add(idx);
          s.combo = 0;
          s.score = Math.max(0, s.score - 4);
          tone(200, 0.1, "sawtooth", 0.03);
        }
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        const { cell, x0, y0 } = s.cells();
        for (let i = 0; i < gridN * gridN; i++) {
          const x = x0 + (i % gridN) * cell + 5;
          const y = y0 + Math.floor(i / gridN) * cell + 5;
          const w = cell - 10;
          const isTarget = s.targets.has(i);
          const found = s.found.has(i);
          const missed = s.missed.has(i);
          const show = s.mode === "show" && isTarget;
          ctx.globalAlpha = 1;
          ctx.fillStyle = show || found ? def.palette[1] : missed ? "rgba(120,30,30,0.35)" : "rgba(255,255,255,0.05)";
          if (show || found) glow(ctx, def.palette[2], 24);
          roundRect(ctx, x, y, w, w, 12);
          ctx.fill();
          noGlow(ctx);
          ctx.strokeStyle = "rgba(255,255,255,0.14)";
          ctx.lineWidth = 1.5;
          roundRect(ctx, x, y, w, w, 12);
          ctx.stroke();
          if (found) {
            ctx.strokeStyle = def.palette[2];
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x + w * 0.32, y + w * 0.52);
            ctx.lineTo(x + w * 0.46, y + w * 0.66);
            ctx.lineTo(x + w * 0.7, y + w * 0.36);
            ctx.stroke();
          }
        }
      };
      break;
    }

    case "rhythm": {
      s.period = Math.max(0.55, 0.95 - def.difficulty * 0.07);
      s.cool = 0;
      s.flash = 0;
      s.hit = false;
      s.step = (dt: number) => {
        s.cool = Math.max(0, s.cool - dt);
        s.flash = Math.max(0, s.flash - dt);
        const cyc = (s.t % s.period) / s.period;
        if (cyc < 0.1) s.hit = false;
      };
      s.down = () => {
        if (s.cool > 0) return;
        const cyc = (s.t % s.period) / s.period;
        const maxR = Math.min(s.w, s.h) * 0.38;
        const targetR = Math.min(s.w, s.h) * 0.2;
        const radius = maxR + (28 - maxR) * cyc;
        const acc = Math.abs(radius - targetR);
        s.cool = 0.12;
        if (acc < 16) {
          s.score += 20 + s.combo;
          s.combo += 1;
          s.flash = 0.2;
          tone(620 + Math.min(s.combo, 8) * 40, 0.07, "triangle");
        } else if (acc < 44) {
          s.score += 8;
          s.combo += 1;
          s.flash = 0.12;
          tone(440, 0.06, "sine");
        } else {
          s.combo = 0;
          tone(180, 0.08, "sawtooth", 0.03);
        }
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        const cx = s.w / 2;
        const cy = s.h / 2;
        const maxR = Math.min(s.w, s.h) * 0.38;
        const targetR = Math.min(s.w, s.h) * 0.2;
        const cyc = (s.t % s.period) / s.period;
        const radius = maxR + (28 - maxR) * cyc;
        ctx.strokeStyle = "rgba(255,255,255,0.14)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
        ctx.stroke();
        glow(ctx, def.palette[2], 26);
        ctx.strokeStyle = def.palette[2];
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, targetR, 0, Math.PI * 2);
        ctx.stroke();
        noGlow(ctx);
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = s.flash > 0 ? "#ffffff" : def.palette[1];
        ctx.lineWidth = s.flash > 0 ? 7 : 4;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = def.palette[1];
        ctx.beginPath();
        ctx.arc(cx, cy, 10 + (1 - cyc) * 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      };
      break;
    }

    case "dodge": {
      s.player = { x: 0.5, y: 0.84 };
      s.obs = [];
      s.orbs = [];
      s.lives = 3;
      s.inv = 0;
      s.spawn = 0;
      s.orbSpawn = 0.5;
      s.step = (dt: number) => {
        const target = clamp(s.px / s.w, 0, 1);
        s.player.x += (target - s.player.x) * clamp(dt * 10, 0, 1);
        s.inv = Math.max(0, s.inv - dt);
        s.player.y = 0.84;
        s.spawn -= dt;
        if (s.spawn <= 0) {
          s.spawn = Math.max(0.16, 0.42 - def.difficulty * 0.035);
          const r = rand(10, 22);
          s.obs.push({
            x: rand(r, s.w - r),
            y: -r,
            r,
            vy: rand(140, 220) + def.difficulty * 22,
            vx: rand(-40, 40),
          });
        }
        s.orbSpawn -= dt;
        if (s.orbSpawn <= 0) {
          s.orbSpawn = rand(0.7, 1.4);
          s.orbs.push({ x: rand(30, Math.max(31, s.w - 30)), y: -12, r: 9, vy: rand(90, 150) });
        }
        const px = s.player.x * s.w;
        const py = s.player.y * s.h;
        for (const o of s.obs) {
          o.y += o.vy * dt;
          o.x += o.vx * dt;
          if (s.inv <= 0 && (o.x - px) ** 2 + (o.y - py) ** 2 <= (o.r + 16) ** 2) {
            s.lives -= 1;
            s.inv = 0.9;
            s.combo = 0;
            o.y = s.h + 100;
            tone(140, 0.2, "sawtooth", 0.05);
            if (s.lives <= 0) s.dead = true;
          }
        }
        for (const o of s.orbs) {
          o.y += o.vy * dt;
          if ((o.x - px) ** 2 + (o.y - py) ** 2 <= (o.r + 20) ** 2) {
            s.score += 8 + s.combo;
            s.combo += 1;
            o.y = s.h + 100;
            tone(780, 0.05, "sine");
          }
        }
        s.obs = s.obs.filter((o: any) => o.y < s.h + 40);
        s.orbs = s.orbs.filter((o: any) => o.y < s.h + 40);
        s.score += dt * 3;
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        const px = s.player.x * s.w;
        const py = s.player.y * s.h;
        for (const o of s.obs) {
          glow(ctx, "#f97316", 20);
          ctx.fillStyle = "#fb923c";
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
          ctx.fill();
          noGlow(ctx);
        }
        for (const o of s.orbs) {
          glow(ctx, def.palette[2], 18);
          ctx.fillStyle = def.palette[2];
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
          ctx.fill();
          noGlow(ctx);
        }
        ctx.globalAlpha = s.inv > 0 && Math.sin(s.t * 40) > 0 ? 0.25 : 1;
        glow(ctx, def.palette[2], 30);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();
        noGlow(ctx);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.font = "13px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("♥".repeat(Math.max(0, s.lives)), 16, 26);
      };
      break;
    }

    case "balance": {
      s.dot = { x: 0, y: 0, vx: 0, vy: 0 };
      s.zone = { x: 0, y: 0, r: 74 };
      s.step = (dt: number) => {
        const cx = s.w / 2 + Math.sin(s.t * 0.35) * s.w * 0.22;
        const cy = s.h / 2 + Math.cos(s.t * 0.27 + 1.1) * s.h * 0.18;
        const r = Math.max(46, 84 - s.t * 0.45);
        s.zone = { x: cx, y: cy, r };
        const tx = s.held ? s.px : s.w / 2;
        const ty = s.held ? s.py : s.h / 2;
        s.dot.vx += (tx - s.dot.x) * 5.2 * dt;
        s.dot.vy += (ty - s.dot.y) * 5.2 * dt;
        s.dot.vx *= Math.pow(0.12, dt);
        s.dot.vy *= Math.pow(0.12, dt);
        s.dot.x += s.dot.vx * dt;
        s.dot.y += s.dot.vy * dt;
        s.dot.x = clamp(s.dot.x, 0, s.w);
        s.dot.y = clamp(s.dot.y, 0, s.h);
        const inside = (s.dot.x - cx) ** 2 + (s.dot.y - cy) ** 2 <= r * r;
        if (inside) {
          s.score += dt * 11;
          s.combo += dt * 0.4;
        } else {
          s.combo = Math.max(0, s.combo - dt * 2);
        }
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        const { x, y, r } = s.zone;
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.dot.x, s.dot.y);
        ctx.lineTo(x, y);
        ctx.stroke();
        glow(ctx, def.palette[2], 30);
        ctx.strokeStyle = def.palette[2];
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        noGlow(ctx);
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        glow(ctx, def.palette[2], 24);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(s.dot.x, s.dot.y, 13, 0, Math.PI * 2);
        ctx.fill();
        noGlow(ctx);
      };
      break;
    }

    case "breath": {
      s.cycle = 10;
      s.guide = (t: number) => {
        const cyc = (t % s.cycle) / s.cycle;
        const inhale = cyc < 0.4;
        const p = inhale ? cyc / 0.4 : 1 - (cyc - 0.4) / 0.6;
        const rmin = Math.min(s.w, s.h) * 0.12;
        const rmax = Math.min(s.w, s.h) * 0.36;
        return { r: rmin + (rmax - rmin) * p, inhale, p };
      };
      s.step = (dt: number) => {
        const g = s.guide(s.t);
        const cx = s.w / 2;
        const cy = s.h / 2;
        const d = Math.hypot(s.px - cx, s.py - cy);
        if (s.held && Math.abs(d - g.r) < 30) {
          s.score += dt * 12;
          s.combo += dt * 0.5;
        } else {
          s.combo = Math.max(0, s.combo - dt * 1.5);
        }
      };
      s.down = () => {};
      s.draw = (ctx: CanvasRenderingContext2D) => {
        const cx = s.w / 2;
        const cy = s.h / 2;
        const g = s.guide(s.t);
        glow(ctx, def.palette[2], 26);
        ctx.strokeStyle = def.palette[2];
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, g.r, 0, Math.PI * 2);
        ctx.stroke();
        noGlow(ctx);
        ctx.fillStyle = "rgba(255,255,255,0.05)";
        ctx.beginPath();
        ctx.arc(cx, cy, g.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.font = "600 13px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(g.inhale ? "INHALE" : "EXHALE", cx, cy + 5);
        if (s.held) {
          ctx.fillStyle = def.palette[2];
          ctx.beginPath();
          ctx.arc(s.px, s.py, 10, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      break;
    }

    case "search": {
      s.newGrid = () => {
        const n = Math.min(6, 3 + Math.floor(def.difficulty / 2));
        const cells = n * n;
        const oddIdx = Math.floor(Math.random() * cells);
        s.grid = { n, cells, oddIdx, colorA: `hsl(${rand(0, 360)} 70% 60%)`, colorB: `hsl(${rand(0, 360)} 70% 45%)`, shape: Math.random() < 0.5 ? "circle" : "square" };
      };
      s.newGrid();
      s.step = () => {};
      s.down = (x: number, y: number) => {
        const size = Math.min(s.w, s.h) * 0.7;
        const cell = size / s.grid.n;
        const x0 = (s.w - size) / 2;
        const y0 = (s.h - size) / 2 + 6;
        const c = Math.floor((x - x0) / cell);
        const r = Math.floor((y - y0) / cell);
        if (c < 0 || c >= s.grid.n || r < 0 || r >= s.grid.n) return;
        const idx = r * s.grid.n + c;
        if (idx === s.grid.oddIdx) {
          s.score += 10 + s.combo * 2;
          s.combo += 1;
          tone(540, 0.06, "sine");
          s.newGrid();
        } else {
          s.combo = 0;
          s.score = Math.max(0, s.score - 3);
          tone(180, 0.06, "sawtooth", 0.03);
        }
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        const size = Math.min(s.w, s.h) * 0.7;
        const cell = size / s.grid.n;
        const x0 = (s.w - size) / 2;
        const y0 = (s.h - size) / 2 + 6;
        for (let i = 0; i < s.grid.cells; i++) {
          const x = x0 + (i % s.grid.n) * cell + cell / 2;
          const y = y0 + Math.floor(i / s.grid.n) * cell + cell / 2;
          const odd = i === s.grid.oddIdx;
          ctx.fillStyle = odd ? s.grid.colorB : s.grid.colorA;
          const r = cell * (odd ? 0.25 : 0.31);
          glow(ctx, odd ? s.grid.colorB : s.grid.colorA, odd ? 24 : 8);
          if (s.grid.shape === "circle" || odd) {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            roundRect(ctx, x - r, y - r, r * 2, r * 2, 6);
            ctx.fill();
          }
          noGlow(ctx);
        }
      };
      break;
    }

    case "math": {
      s.q = null;
      s.newQ = () => {
        const maxN = 8 + def.difficulty * 3;
        const a = Math.floor(rand(2, maxN));
        const b = Math.floor(rand(2, maxN));
        const op = def.difficulty > 2 && Math.random() < 0.3 ? "×" : Math.random() < 0.5 ? "+" : "−";
        const ans = op === "+" ? a + b : op === "−" ? a - b : a * b;
        const opts = new Set<number>([ans]);
        while (opts.size < 4) {
          const d = ans + Math.floor(rand(-12, 13));
          if (d !== ans) opts.add(d);
        }
        s.q = { a, b, op, ans, options: [...opts].sort(() => Math.random() - 0.5), rects: [] };
      };
      s.newQ();
      s.step = () => {};
      s.down = (x: number, y: number) => {
        const q = s.q;
        if (!q) return;
        for (let i = 0; i < q.rects.length; i++) {
          const r = q.rects[i];
          if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
            if (q.options[i] === q.ans) {
              s.score += 15 + s.combo * 2;
              s.combo += 1;
              tone(700, 0.07, "triangle");
            } else {
              s.combo = 0;
              s.score = Math.max(0, s.score - 5);
              tone(180, 0.1, "sawtooth", 0.03);
            }
            s.newQ();
            return;
          }
        }
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        const q = s.q;
        if (!q) return;
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "300 46px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText(`${q.a} ${q.op} ${q.b} = ?`, s.w / 2, s.h * 0.34);
        const bw = Math.min(150, s.w / 2.6);
        const bh = 58;
        const gap = 14;
        const total = bw * 2 + gap;
        const x0 = (s.w - total) / 2;
        const y0 = s.h * 0.58;
        q.rects = [];
        q.options.forEach((opt: number, i: number) => {
          const x = x0 + (i % 2) * (bw + gap);
          const y = y0 + Math.floor(i / 2) * (bh + gap);
          q.rects.push({ x, y, w: bw, h: bh });
          ctx.fillStyle = "rgba(255,255,255,0.06)";
          ctx.strokeStyle = def.palette[2];
          ctx.lineWidth = 1.5;
          roundRect(ctx, x, y, bw, bh, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.font = "500 22px ui-sans-serif, system-ui, sans-serif";
          ctx.fillText(String(opt), x + bw / 2, y + bh / 2 + 1);
        });
      };
      break;
    }

    case "trace": {
      s.trail = [];
      s.guidePos = (t: number) => {
        const gx = s.w * 0.5 + Math.sin(t * 0.7) * s.w * 0.3 + Math.sin(t * 1.9) * 34;
        const gy = s.h * 0.5 + Math.sin(t * 1.1 + Math.sin(t * 0.33) * 2) * s.h * 0.22;
        return { gx, gy };
      };
      s.step = (dt: number) => {
        const { gx, gy } = s.guidePos(s.t);
        s.trail.push({ x: gx, y: gy });
        if (s.trail.length > 90) s.trail.shift();
        const d = Math.hypot(s.px - gx, s.py - gy);
        if (s.held && d < 42) {
          s.score += dt * 14;
          s.combo += dt * 0.5;
        } else {
          s.combo = Math.max(0, s.combo - dt * 2);
        }
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        ctx.strokeStyle = def.palette[2];
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        s.trail.forEach((p: any, i: number) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.globalAlpha = 1;
        const { gx, gy } = s.guidePos(s.t);
        glow(ctx, def.palette[2], 28);
        ctx.fillStyle = def.palette[1];
        ctx.beginPath();
        ctx.arc(gx, gy, 16, 0, Math.PI * 2);
        ctx.fill();
        noGlow(ctx);
        ctx.strokeStyle = "rgba(255,255,255,0.25)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(gx, gy, 42, 0, Math.PI * 2);
        ctx.stroke();
        if (s.held) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(s.px, s.py, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      break;
    }

    case "tap": {
      s.charge = 0;
      s.charging = false;
      s.flash = 0;
      s.sweet = 0.62;
      s.step = (dt: number) => {
        s.sweet = 0.62 + Math.sin(s.t * 0.8) * 0.14;
        s.flash = Math.max(0, s.flash - dt);
        if (s.charging) s.charge = Math.min(1, s.charge + dt * 0.62);
      };
      s.down = () => {
        if (!s.charging) {
          s.charging = true;
          s.charge = 0;
        }
      };
      s.up = () => {
        if (!s.charging) return;
        s.charging = false;
        const acc = Math.abs(s.charge - s.sweet);
        if (acc < 0.05) {
          s.score += 18 + s.combo * 2;
          s.combo += 1;
          s.flash = 0.2;
          tone(720, 0.08, "triangle");
        } else if (acc < 0.12) {
          s.score += 8;
          s.combo += 1;
          s.flash = 0.1;
          tone(500, 0.06, "sine");
        } else {
          s.combo = 0;
          tone(180, 0.08, "sawtooth", 0.03);
        }
        s.charge = 0;
      };
      s.draw = (ctx: CanvasRenderingContext2D) => {
        const bw = 34;
        const bh = Math.min(300, s.h * 0.6);
        const x = s.w / 2 - bw / 2;
        const y = s.h / 2 - bh / 2;
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        roundRect(ctx, x, y, bw, bh, 17);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.lineWidth = 1.5;
        roundRect(ctx, x, y, bw, bh, 17);
        ctx.stroke();
        const sweetY = y + bh * (1 - s.sweet);
        ctx.fillStyle = def.palette[1];
        glow(ctx, def.palette[2], 20);
        roundRect(ctx, x - 8, sweetY - 9, bw + 16, 18, 9);
        ctx.fill();
        noGlow(ctx);
        const h = bh * s.charge;
        ctx.fillStyle = s.flash > 0 ? "#ffffff" : def.palette[2];
        roundRect(ctx, x + 6, y + bh - h, bw - 12, h, 8);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = "12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("HOLD   ·   RELEASE", s.w / 2, y + bh + 28);
      };
      break;
    }
  }

  return s;
}

export default function ArcadeGame() {
  const { gameId = "" } = useParams();
  const navigate = useNavigate();
  const def = useMemo(() => getArcadeGame(gameId), [gameId]);
  const [phase, setPhase] = useState<Phase>("intro");
  const [hud, setHud] = useState({ score: 0, time: def?.durationSec || 30, combo: 0 });
  const [best, setBest] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<Sim>(null);
  const rafRef = useRef(0);
  const bestKey = def ? `arcade-best-${def.id}` : "";

  useEffect(() => {
    setPhase("intro");
    setHud({ score: 0, time: def?.durationSec || 30, combo: 0 });
    try {
      setBest(Number(localStorage.getItem(bestKey) || 0));
    } catch {
      setBest(0);
    }
  }, [def, bestKey]);

  const finish = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    setPhase("done");
    const final = Math.round(sim.score);
    try {
      const prev = Number(localStorage.getItem(bestKey) || 0);
      if (final > prev) {
        localStorage.setItem(bestKey, String(final));
        setBest(final);
      }
    } catch {
      /* ignore */
    }
  }, [bestKey]);

  const start = useCallback(() => {
    if (!def) return;
    simRef.current = makeSim(def);
    setHud({ score: 0, time: def.durationSec, combo: 0 });
    setPhase("play");
  }, [def]);

  useEffect(() => {
    if (phase !== "play" || !def) return;
    let last = performance.now();
    let hudAcc = 0;
    let alive = true;

    const loop = (now: number) => {
      if (!alive) return;
      const sim = simRef.current;
      if (!sim) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      sim.t += dt;
      sim.step(dt);
      const time = Math.max(0, def.durationSec - sim.t);
      hudAcc += dt;
      if (hudAcc > 0.08) {
        hudAcc = 0;
        setHud({ score: Math.round(sim.score), time, combo: Math.floor(sim.combo) });
      }
      if (sim.dead || time <= 0) {
        finish();
        return;
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      alive = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [phase, def, finish]);

  // Draw loop (independent so resize / phase transitions don't reset sim)
  useEffect(() => {
    if (phase !== "play" || !def) return;
    let alive = true;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, rect.width);
      const h = Math.max(240, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (simRef.current) {
        simRef.current.w = w;
        simRef.current.h = h;
        if (!simRef.current.px && !simRef.current.py) {
          simRef.current.px = w / 2;
          simRef.current.py = h * 0.84;
        }
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const render = () => {
      if (!alive) return;
      const sim = simRef.current;
      if (sim) {
        const w = sim.w;
        const h = sim.h;
        ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
        const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
        g.addColorStop(0, def.palette[1] + "55");
        g.addColorStop(0.55, def.palette[0]);
        g.addColorStop(1, "#000000");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        sim.draw(ctx);
        const e = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
        e.addColorStop(0, "rgba(0,0,0,0)");
        e.addColorStop(1, "rgba(0,0,0,0.45)");
        ctx.fillStyle = e;
        ctx.fillRect(0, 0, w, h);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      requestAnimationFrame(render);
    };
    rafRef.current = requestAnimationFrame(render);
    return () => {
      alive = false;
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [phase, def]);

  const toLocal = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "play") return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    const { x, y } = toLocal(e);
    const sim = simRef.current;
    if (!sim) return;
    sim.px = x;
    sim.py = y;
    sim.held = true;
    sim.down && sim.down(x, y);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim) return;
    const { x, y } = toLocal(e);
    sim.px = x;
    sim.py = y;
    sim.move && sim.move(x, y);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim) return;
    const { x, y } = toLocal(e);
    sim.px = x;
    sim.py = y;
    sim.held = false;
    sim.up && sim.up(x, y);
  };

  if (!def) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <button onClick={() => navigate("/app/games/arcade")} className="rounded-full border border-white/20 px-5 py-2 text-sm">
          Back to arcade
        </button>
      </div>
    );
  }

  const [bg, accent, bright] = def.palette;
  const pct = Math.max(0, Math.min(100, (hud.time / def.durationSec) * 100));

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-black text-white" style={{ background: bg }}>
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{ background: `radial-gradient(circle at 50% 35%, ${accent}44, transparent 60%)` }}
      />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-3 px-4 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/app/games/arcade")}
          className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/30 text-white/80 backdrop-blur transition hover:bg-black/50"
          aria-label="Back to arcade"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{def.name}</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">
            {MECHANIC_LABEL[def.mechanic]} · d{def.difficulty}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold tabular-nums" style={{ color: bright }}>
            {hud.score}
          </p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            {phase === "play" ? `${Math.ceil(hud.time)}s` : `best ${best}`}
          </p>
        </div>
      </div>

      {phase === "play" && (
        <div className="relative z-10 mx-4 mt-2 h-1 overflow-hidden rounded-full bg-white/10 sm:mx-6">
          <div className="h-full rounded-full transition-[width] duration-100" style={{ width: `${pct}%`, background: bright }} />
        </div>
      )}

      <div ref={wrapRef} className="relative z-10 mx-auto flex min-h-0 w-full max-w-3xl flex-1 px-3 pb-4 pt-2 sm:px-6">
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`relative z-10 h-full w-full touch-none rounded-3xl border border-white/10 ${phase === "play" ? "" : "opacity-30"}`}
          style={{ display: phase === "play" ? "block" : "none" }}
        />

        {phase === "intro" && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: bright }}>
              {MECHANIC_LABEL[def.mechanic]} · {def.category}
            </p>
            <h1 className="mt-3 text-4xl font-light tracking-tight sm:text-5xl">{def.name}</h1>
            <p className="mt-3 max-w-sm text-sm text-white/60">{def.oneLine}</p>
            <div className="mt-5 flex items-center gap-1.5">
              {Array.from({ length: 5 }, (_, i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: i < def.difficulty ? bright : "rgba(255,255,255,0.15)" }}
                />
              ))}
            </div>
            <div className="mt-2 text-[11px] text-white/40">
              {def.durationSec}s · best {best}
            </div>
            <button
              type="button"
              onClick={start}
              className="mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-medium text-black transition hover:brightness-110"
              style={{ background: bright }}
            >
              <Play className="h-4 w-4" /> Begin
            </button>
          </div>
        )}

        {phase === "done" && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
            <Trophy className="mb-3 h-8 w-8" style={{ color: bright }} />
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">Session complete</p>
            <p className="mt-2 text-5xl font-light tabular-nums" style={{ color: bright }}>
              {Math.round(simRef.current?.score || 0)}
            </p>
            <p className="mt-2 text-xs text-white/50">personal best {best}</p>
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={start}
                className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium text-black transition hover:brightness-110"
                style={{ background: bright }}
              >
                <RotateCcw className="h-4 w-4" /> Play again
              </button>
              <button
                type="button"
                onClick={() => navigate("/app/games/arcade")}
                className="rounded-full border border-white/20 px-5 py-2.5 text-sm text-white/80 hover:bg-white/10"
              >
                Arcade
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
