import type { ArcadeImplFactory, ArcadeInput } from "../kernel/types";
import { clamp } from "../kernel/prng";
import { glow, noGlow, rr } from "../kernel/kit";
import { gameSlugId } from "../catalog";
import oneFlameFlagship from "./flagship/oneFlame";

/* 001 — The One Flame (Drishti) */
const oneFlame: ArcadeImplFactory = (c) => {
  const R = Math.min(c.w, c.h);
  let ang = 0;
  let spawn = 0.4;
  const shadows: { x: number; y: number; r: number; vx: number; vy: number; life: number }[] = [];
  let fx = c.w / 2;
  let fy = c.h / 2;
  const impl = {
    score: 0,
    t: 0,
    done: false,
    step(dt: number, inp: any) {
      impl.t += dt;
      ang += dt * 0.35;
      fx = c.w / 2 + Math.cos(ang) * c.w * 0.2;
      fy = c.h / 2 + Math.sin(ang * 1.3) * c.h * 0.14;
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.45, 1.25 - impl.t * 0.014);
        const a = c.rng() * Math.PI * 2;
        const d = R * (0.3 + c.rng() * 0.25);
        shadows.push({
          x: c.w / 2 + Math.cos(a) * d,
          y: c.h / 2 + Math.sin(a) * d,
          r: 14 + c.rng() * 12,
          vx: (c.rng() - 0.5) * 40,
          vy: (c.rng() - 0.5) * 40,
          life: 3.2,
        });
      }
      for (const s of shadows) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
      }
      if (inp.justDown) {
        for (let i = shadows.length - 1; i >= 0; i--) {
          const s = shadows[i];
          if (Math.hypot(inp.px - s.x, inp.py - s.y) < s.r + 16) {
            shadows.splice(i, 1);
            impl.score += 4;
            c.sfx(640, 0.05, "triangle");
          }
        }
      }
      const onFlame = inp.down && Math.hypot(inp.px - fx, inp.py - fy) < R * 0.2;
      if (onFlame) impl.score += dt * 14;
      if (impl.t >= 45) impl.done = true;
      for (let i = shadows.length - 1; i >= 0; i--) if (shadows[i].life <= 0) shadows.splice(i, 1);
    },
    draw(g: CanvasRenderingContext2D) {
      for (const s of shadows) {
        g.globalAlpha = 0.5;
        g.fillStyle = "#0b1020";
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.12)";
        g.lineWidth = 1.5;
        g.stroke();
        g.globalAlpha = 1;
      }
      glow(g, c.bright, 34);
      g.fillStyle = c.accent;
      g.beginPath();
      g.arc(fx, fy, R * 0.075, 0, Math.PI * 2);
      g.fill();
      noGlow(g);
      g.fillStyle = c.bright;
      g.beginPath();
      g.arc(fx, fy, R * 0.03, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.2)";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(fx, fy, R * 0.2, 0, Math.PI * 2);
      g.stroke();
    },
  };
  return impl;
};

/* 301 — The Vanishing List (Smriti) */
const SYMBOLS = ["#6ea8ff", "#f472b6", "#fbbf24", "#34d399", "#a78bfa", "#22d3ee", "#f87171", "#f9a8d4"];
const vanishingList: ArcadeImplFactory = (c) => {
  const drawSymbol = (g: CanvasRenderingContext2D, idx: number, x: number, y: number, r: number, lit: boolean) => {
    const color = SYMBOLS[idx % SYMBOLS.length];
    g.globalAlpha = lit ? 1 : 0.85;
    if (lit) glow(g, color, 24);
    g.fillStyle = color;
    const kind = idx % 4;
    if (kind === 0) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    } else if (kind === 1) {
      rr(g, x - r, y - r, r * 2, r * 2, 6);
      g.fill();
    } else if (kind === 2) {
      g.beginPath();
      g.moveTo(x, y - r);
      g.lineTo(x + r, y + r);
      g.lineTo(x - r, y + r);
      g.closePath();
      g.fill();
    } else {
      g.beginPath();
      g.moveTo(x, y - r);
      g.lineTo(x + r, y);
      g.lineTo(x, y + r);
      g.lineTo(x - r, y);
      g.closePath();
      g.fill();
    }
    noGlow(g);
    g.globalAlpha = 1;
  };
  let len = 3;
  let phase: "show" | "input" = "show";
  let showLeft = 2.4;
  let targets: number[] = [];
  let tiles: number[] = [];
  let picked = new Set<number>();
  let wrongIdx = -1;
  let wrongT = 0;

  const newRound = () => {
    const pool = Array.from({ length: SYMBOLS.length }, (_, i) => i).sort(() => c.rng() - 0.5);
    targets = pool.slice(0, Math.min(len, 8));
    const decoys = pool.filter((i) => !targets.includes(i));
    tiles = [...targets, ...decoys].sort(() => c.rng() - 0.5);
    picked = new Set();
    wrongIdx = -1;
    phase = "show";
    showLeft = 2.6;
  };
  newRound();

  const tileAt = (x: number, y: number) => {
    const cols = Math.ceil(Math.sqrt(tiles.length));
    const rows = Math.ceil(tiles.length / cols);
    const size = Math.min(c.w * 0.82 / cols, c.h * 0.6 / rows, 110);
    const x0 = (c.w - cols * size) / 2;
    const y0 = (c.h - rows * size) / 2 + 10;
    const col = Math.floor((x - x0) / size);
    const row = Math.floor((y - y0) / size);
    if (col < 0 || col >= cols || row < 0 || row >= rows) return -1;
    const i = row * cols + col;
    return i < tiles.length ? i : -1;
  };

  const impl = {
    score: 0,
    t: 0,
    done: false,
    step(dt: number, inp: any) {
      impl.t += dt;
      wrongT = Math.max(0, wrongT - dt);
      if (phase === "show") {
        showLeft -= dt;
        if (showLeft <= 0) phase = "input";
      } else if (inp.justDown) {
        const i = tileAt(inp.px, inp.py);
        if (i >= 0 && !picked.has(i)) {
          if (targets.includes(tiles[i])) {
            picked.add(i);
            impl.score += 12;
            c.sfx(520 + picked.size * 40, 0.05, "triangle");
            if (picked.size >= targets.length) {
              impl.score += 10;
              len = Math.min(8, len + 1);
              newRound();
            }
          } else {
            wrongIdx = i;
            wrongT = 0.25;
            impl.score = Math.max(0, impl.score - 4);
            c.sfx(180, 0.09, "sawtooth");
          }
        }
      }
      if (impl.t >= 45) impl.done = true;
    },
    draw(g: CanvasRenderingContext2D) {
      if (phase === "show") {
        g.fillStyle = "rgba(255,255,255,0.75)";
        g.font = "500 13px ui-sans-serif, system-ui, sans-serif";
        g.textAlign = "center";
        g.fillText("Remember them", c.w / 2, 36);
        const n = targets.length;
        const gap = Math.min(120, (c.w - 80) / Math.max(n, 1));
        const x0 = c.w / 2 - ((n - 1) * gap) / 2;
        targets.forEach((s, i) => drawSymbol(g, s, x0 + i * gap, c.h / 2, Math.min(36, gap * 0.34), true));
      } else {
        const cols = Math.ceil(Math.sqrt(tiles.length));
        const rows = Math.ceil(tiles.length / cols);
        const size = Math.min(c.w * 0.82 / cols, c.h * 0.6 / rows, 110);
        const x0 = (c.w - cols * size) / 2;
        const y0 = (c.h - rows * size) / 2 + 10;
        tiles.forEach((s, i) => {
          const x = x0 + (i % cols) * size + size / 2;
          const y = y0 + Math.floor(i / cols) * size + size / 2;
          const p = picked.has(i);
          g.fillStyle = p ? "rgba(255,255,255,0.1)" : wrongT > 0 && wrongIdx === i ? "rgba(127,29,29,0.5)" : "rgba(255,255,255,0.04)";
          rr(g, x - size / 2 + 8, y - size / 2 + 8, size - 16, size - 16, 14);
          g.fill();
          g.strokeStyle = "rgba(255,255,255,0.12)";
          g.lineWidth = 1.5;
          rr(g, x - size / 2 + 8, y - size / 2 + 8, size - 16, size - 16, 14);
          g.stroke();
          if (p) {
            g.strokeStyle = c.bright;
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(x - 14, y);
            g.lineTo(x - 4, y + 10);
            g.lineTo(x + 16, y - 12);
            g.stroke();
          } else {
            drawSymbol(g, s, x, y, Math.min(24, size * 0.22), false);
          }
        });
      }
    },
  };
  return impl;
};

/* 326 — Closing the Gates (Pratyahara) */
const SENSES = ["sight", "sound", "touch", "taste", "smell"];
const closingGates: ArcadeImplFactory = (c) => {
  let gates = [true, true, true, true, true]; // open = true
  let pulse = -1;
  let pulseLeft = 0;
  let nextPulse = 0.5;
  const R = Math.min(c.w, c.h);
  const gatePos = (i: number) => {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
    return { x: c.w / 2 + Math.cos(a) * R * 0.3, y: c.h / 2 + Math.sin(a) * R * 0.3 };
  };
  const impl = {
    score: 0,
    t: 0,
    done: false,
    step(dt: number, inp: any) {
      impl.t += dt;
      pulseLeft -= dt;
      if (pulseLeft <= 0) {
        pulse = -1;
        nextPulse -= dt;
        if (nextPulse <= 0) {
          const open = gates.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
          if (open.length) {
            pulse = open[Math.floor(c.rng() * open.length)];
            pulseLeft = Math.max(0.55, 0.95 - impl.t * 0.008);
            nextPulse = Math.max(0.28, 0.7 - impl.t * 0.006);
          } else {
            nextPulse = 0.3;
          }
        }
      }
      if (inp.justDown) {
        for (let i = 0; i < 5; i++) {
          const p = gatePos(i);
          if (Math.hypot(inp.px - p.x, inp.py - p.y) < 42) {
            if (gates[i] && pulse === i) {
              gates[i] = false;
              impl.score += 12;
              c.sfx(600 - i * 40, 0.07, "triangle");
              pulse = -1;
              pulseLeft = 0.1;
              if (gates.every((v) => !v)) {
                impl.score += 25;
                c.sfx(820, 0.12, "sine");
                gates = [true, true, true, true, true];
              }
            } else if (gates[i]) {
              impl.score = Math.max(0, impl.score - 3);
              c.sfx(180, 0.08, "sawtooth");
            }
          }
        }
      }
      if (impl.t >= 40) impl.done = true;
    },
    draw(g: CanvasRenderingContext2D) {
      const cx = c.w / 2;
      const cy = c.h / 2;
      g.strokeStyle = "rgba(255,255,255,0.12)";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, R * 0.3, 0, Math.PI * 2);
      g.stroke();
      for (let i = 0; i < 5; i++) {
        const p = gatePos(i);
        const open = gates[i];
        const active = pulse === i;
        if (active) glow(g, c.bright, 30);
        g.fillStyle = active ? c.bright : open ? c.accent : "rgba(255,255,255,0.08)";
        g.beginPath();
        g.arc(p.x, p.y, 26 + (active ? Math.sin(impl.t * 18) * 4 : 0), 0, Math.PI * 2);
        g.fill();
        noGlow(g);
        g.fillStyle = open ? "#0b1020" : c.bright;
        g.font = "600 10px ui-sans-serif, system-ui, sans-serif";
        g.textAlign = "center";
        g.fillText(SENSES[i].toUpperCase(), p.x, p.y + 3.5);
      }
      g.fillStyle = "rgba(255,255,255,0.7)";
      g.font = "500 12px ui-sans-serif, system-ui, sans-serif";
      g.fillText("Close each gate as it pulses", cx, cy);
    },
  };
  return impl;
};

/* 351 — The Unbroken Stream (Dhyana) */
const unbrokenStream: ArcadeImplFactory = (c) => {
  let combo = 0;
  const impl = {
    score: 0,
    t: 0,
    done: false,
    step(dt: number, inp: any) {
      impl.t += dt;
      const laneX = c.w / 2 + Math.sin(impl.t * 1.15) * c.w * 0.2 + Math.sin(impl.t * 2.1) * 26;
      const d = Math.abs(inp.px - laneX);
      if (inp.down && d < 42) {
        impl.score += dt * 16;
        combo += dt * 0.5;
      } else {
        combo = Math.max(0, combo - dt * 2);
      }
      if (impl.t >= 40) impl.done = true;
    },
    draw(g: CanvasRenderingContext2D) {
      glow(g, c.accent, 26);
      g.strokeStyle = c.accent;
      g.lineWidth = 5;
      g.beginPath();
      for (let y = 30; y <= c.h - 30; y += 10) {
        const x = c.w / 2 + Math.sin(impl.t * 1.15 + (y - c.h / 2) * 0.004) * c.w * 0.2 + Math.sin(impl.t * 2.1 + y * 0.01) * 26;
        if (y === 30) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      noGlow(g);
      g.fillStyle = "rgba(255,255,255,0.65)";
      g.font = "500 12px ui-sans-serif, system-ui, sans-serif";
      g.textAlign = "center";
      g.fillText("Hold the stream", c.w / 2, 24);
    },
  };
  return impl;
};

/* 376 — The Real Thing (Viveka) */
const theRealThing: ArcadeImplFactory = (c) => {
  let real = 0;
  let jitter = 14;
  let wobble = 0;
  let round = 0;
  let flash = 0;
  let msg = "";
  const R = Math.min(c.w, c.h);

  const newRound = () => {
    real = c.rng() < 0.5 ? 0 : 1;
    jitter = Math.max(3, 15 - round * 0.8);
    wobble = c.rng() * Math.PI * 2;
    round += 1;
  };
  newRound();

  const impl = {
    score: 0,
    t: 0,
    done: false,
    step(dt: number, inp: any) {
      impl.t += dt;
      flash = Math.max(0, flash - dt);
      if (inp.justDown) {
        const pick = inp.px < c.w / 2 ? 0 : 1;
        if (pick === real) {
          impl.score += 12 + Math.min(round, 8);
          flash = 0.18;
          msg = "real";
          c.sfx(640, 0.06, "triangle");
        } else {
          impl.score = Math.max(0, impl.score - 4);
          msg = "fake";
          c.sfx(170, 0.09, "sawtooth");
        }
        newRound();
      }
      if (impl.t >= 40) impl.done = true;
    },
    draw(g: CanvasRenderingContext2D) {
      const cy = c.h / 2;
      const r = R * 0.11;
      for (let side = 0; side < 2; side++) {
        const cx = c.w / 2 + (side === 0 ? -1 : 1) * c.w * 0.18;
        const isReal = side === real;
        const offX = isReal ? 0 : Math.sin(impl.t * 7 + wobble) * jitter;
        const offY = isReal ? 0 : Math.cos(impl.t * 8.5 + wobble) * jitter;
        const x = cx + offX;
        const y = cy + offY;
        glow(g, c.bright, isReal ? 10 : 0);
        g.fillStyle = c.accent;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
        noGlow(g);
        g.fillStyle = c.bright;
        g.beginPath();
        g.arc(x, y, r * 0.34, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.14)";
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(cx, cy, r + 10, 0, Math.PI * 2);
        g.stroke();
      }
      g.fillStyle = "rgba(255,255,255,0.65)";
      g.font = "500 12px ui-sans-serif, system-ui, sans-serif";
      g.textAlign = "center";
      g.fillText("Which one is still?", c.w / 2, 28);
    },
  };
  return impl;
};

/* 401 — The Open Hand (Vairagya) */
const openHand: ArcadeImplFactory = (c) => {
  let charge = 0;
  let gripping = false;
  let flash = 0;
  let last = 0;
  const impl = {
    score: 0,
    t: 0,
    done: false,
    step(dt: number, inp: any) {
      impl.t += dt;
      flash = Math.max(0, flash - dt);
      if (inp.justDown && !gripping) {
        gripping = true;
        charge = 0;
        c.sfx(380, 0.05, "sine");
      }
      if (gripping) {
        charge = Math.min(1, charge + dt * 0.55);
        if (inp.justUp || !inp.down) {
          gripping = false;
          const acc = Math.abs(charge - 0.72);
          if (acc < 0.06) {
            impl.score += 20;
            flash = 0.2;
            c.sfx(700, 0.08, "triangle");
          } else if (acc < 0.14) {
            impl.score += 8;
            flash = 0.1;
            c.sfx(520, 0.06, "sine");
          } else {
            c.sfx(180, 0.08, "sawtooth");
          }
          last = charge;
          charge = 0;
        } else if (charge >= 0.98) {
          gripping = false;
          impl.score = Math.max(0, impl.score - 2);
          c.sfx(160, 0.09, "sawtooth");
          charge = 0;
        }
      }
      if (impl.t >= 40) impl.done = true;
    },
    draw(g: CanvasRenderingContext2D) {
      const cx = c.w / 2;
      const base = c.h * 0.74;
      g.strokeStyle = c.accent;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(cx, base, 74, Math.PI * 1.08, Math.PI * 1.92);
      g.stroke();
      const bob = Math.sin(impl.t * 1.6) * 6;
      glow(g, c.bright, 26);
      g.fillStyle = gripping ? c.bright : c.accent;
      g.beginPath();
      g.arc(cx, base - 110 + bob, 22, 0, Math.PI * 2);
      g.fill();
      noGlow(g);
      const bw = 30;
      const bh = Math.min(240, c.h * 0.45);
      const x = c.w / 2 + 110;
      const y = c.h / 2 - bh / 2;
      g.fillStyle = "rgba(255,255,255,0.06)";
      rr(g, x, y, bw, bh, 15);
      g.fill();
      const sweetTop = y + bh * (1 - 0.78);
      const sweetBot = y + bh * (1 - 0.66);
      g.fillStyle = "rgba(255,255,255,0.16)";
      rr(g, x, sweetTop, bw, sweetBot - sweetTop, 6);
      g.fill();
      g.fillStyle = flash > 0 ? "#fff" : c.bright;
      rr(g, x + 5, y + bh - bh * charge, bw - 10, Math.max(2, bh * charge), 6);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.65)";
      g.font = "500 12px ui-sans-serif, system-ui, sans-serif";
      g.textAlign = "center";
      g.fillText("Hold to grip · release inside the band", c.w / 2, 30);
    },
  };
  return impl;
};

/* 002 — Thread of Light (Drishti) */
const threadOfLight: ArcadeImplFactory = (c) => {
  const DURATION = 42;
  const GRAB = Math.min(52, c.w * 0.12);
  let slip = 0;
  let streak = 0;
  let best = 0;

  // The thread is a curve in time: x is a function of y and t, so the player
  // drags along it rather than chasing it.
  const threadX = (y: number, t: number) => {
    const u = y / c.h;
    return (
      c.w / 2 +
      Math.sin(t * 0.85 + u * 5.4) * c.w * 0.2 +
      Math.sin(t * 1.6 + u * 10.7) * c.w * 0.06
    );
  };

  // A fork opens every 11s for 4s: two strands, one lit. Follow the lit one.
  const forkAt = (t: number) => {
    const phase = t % 11;
    return phase > 7 && phase < 10.6;
  };

  const strand = (t: number) => (Math.floor(t / 11) % 2 === 0 ? 1 : -1);

  const litX = (y: number, t: number) => {
    const base = threadX(y, t);
    if (!forkAt(t)) return base;
    const u = y / c.h;
    return base + strand(t) * Math.sin(u * Math.PI) * c.w * 0.09;
  };

  const impl = {
    score: 0,
    t: 0,
    done: false,
    step(dt: number, inp: ArcadeInput) {
      impl.t += dt;
      const target = litX(inp.py, impl.t);
      const d = Math.abs(inp.px - target);
      const on = d < GRAB;
      if (on) {
        slip = 0;
        streak += dt;
        best = Math.max(best, streak);
        impl.score += dt * (16 + Math.min(18, streak * 2.2));
      } else {
        slip += dt;
        streak = 0;
      }
      if (slip > 1.6 || impl.t >= DURATION) impl.done = true;
    },
    draw(g: CanvasRenderingContext2D) {
      const t = impl.t;
      const step = 8;

      // Unlit strand (only while forked) — a faint whisper of the other path.
      if (forkAt(t)) {
        g.strokeStyle = "rgba(255,255,255,0.1)";
        g.lineWidth = 2;
        g.beginPath();
        for (let y = 0; y <= c.h; y += step) {
          const base = threadX(y, t);
          const u = y / c.h;
          const x = base - strand(t) * Math.sin(u * Math.PI) * c.w * 0.09;
          if (y === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
      }

      // The lit thread.
      glow(g, c.accent, 26);
      g.strokeStyle = c.accent;
      g.lineWidth = 4;
      g.beginPath();
      for (let y = 0; y <= c.h; y += step) {
        const x = litX(y, t);
        if (y === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      noGlow(g);

      // A travelling pulse of light down the thread.
      const pulseY = ((t * 160) % (c.h + 60)) - 30;
      glow(g, c.bright, 30);
      g.fillStyle = c.bright;
      g.beginPath();
      g.arc(litX(Math.max(0, Math.min(c.h, pulseY)), t), pulseY, 7, 0, Math.PI * 2);
      g.fill();
      noGlow(g);

      // Progress of the run (the thread burns down as time passes).
      g.fillStyle = "rgba(255,255,255,0.08)";
      rr(g, c.w * 0.2, c.h - 16, c.w * 0.6, 4, 2);
      g.fill();
      g.fillStyle = c.accent;
      rr(g, c.w * 0.2, c.h - 16, c.w * 0.6 * Math.min(1, t / DURATION), 4, 2);
      g.fill();

      g.fillStyle = "rgba(255,255,255,0.65)";
      g.font = "500 12px ui-sans-serif, system-ui, sans-serif";
      g.textAlign = "center";
      g.fillText("Drag along the thread · follow the lit strand", c.w / 2, 24);

      if (forkAt(t)) {
        g.fillStyle = c.bright;
        g.font = "600 11px ui-sans-serif, system-ui, sans-serif";
        g.fillText("FORK — follow the light", c.w / 2, 42);
      }
    },
  };
  return impl;
};

export const IMPLS: Record<string, ArcadeImplFactory> = {
  [gameSlugId(1, "The One Flame")]: oneFlameFlagship,
  [gameSlugId(2, "Thread of Light")]: threadOfLight,
  [gameSlugId(301, "The Vanishing List")]: vanishingList,
  [gameSlugId(326, "Closing the Gates")]: closingGates,
  [gameSlugId(351, "The Unbroken Stream")]: unbrokenStream,
  [gameSlugId(376, "The Real Thing")]: theRealThing,
  [gameSlugId(401, "The Open Hand")]: openHand,
};

export function hasArcadeImpl(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(IMPLS, id);
}
