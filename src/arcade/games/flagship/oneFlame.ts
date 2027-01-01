import type { ArcadeImplFactory } from "../../kernel/types";
import { clamp } from "../../kernel/prng";
import { glow, noGlow } from "../../kernel/kit";

/**
 * The One Flame — flagship implementation (Drishti, short).
 * Five acts, each evolving the core verb:
 *   I.  Kindling  — hold the flame; presence fills.
 *   II. Shadows   — hungry shadows drift in; pop them while pulsing, keep the flame.
 *   III. Twin     — two flames: one true (steady core), one imitation (jitter). Hold the true.
 *   IV.  Wind     — gusts push the flame; shelter it from the windward side.
 *   V.   Night    — everything falls away; stay with the single flame until the bloom.
 * Score, presence, combo and a closing bloom make every run feel complete.
 */

interface Ember { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; }
interface Shadow { x: number; y: number; r: number; vx: number; vy: number; phase: number; hungry: number; alive: boolean; }
interface Gust { x: number; y: number; vx: number; life: number; dir: number; }

const ACTS = [
  { at: 0, name: "I · Kindling", sub: "Hold the flame" },
  { at: 14, name: "II · Shadows", sub: "Let the shadows come — clear them when they hunger" },
  { at: 28, name: "III · Twin Flame", sub: "One is real. Its core is steady." },
  { at: 42, name: "IV · Wind", sub: "Shelter the flame from the windward side" },
  { at: 56, name: "V · Night", sub: "Everything falls away. Stay." },
] as const;
const RUN = 72;

const oneFlameFlagship: ArcadeImplFactory = (c) => {
  const R = Math.min(c.w, c.h);
  let act = 0;
  let presence = 0; // 0..100
  let combo = 0;
  let bannerT = 3.2;
  let shake = 0;
  let bloom = 0;

  // Flame state
  const flame = { x: c.w / 2, y: c.h / 2, vx: 0, vy: 0, wob: 0 };
  const twin = { x: c.w / 2, y: c.h / 2, fakeX: c.w / 2, fakeY: c.h / 2, phase: 0, trueLeft: true };

  const embers: Ember[] = [];
  const shadows: Shadow[] = [];
  const gusts: Gust[] = [];
  let shadowSpawn = 1.2;
  let gustSpawn = 1.0;
  let gustDir = 1;

  const actOf = (t: number) => {
    let idx = 0;
    for (let i = 0; i < ACTS.length; i++) if (t >= ACTS[i].at) idx = i;
    return idx;
  };

  const spawnEmber = () => {
    if (embers.length > 70) return;
    embers.push({
      x: flame.x + (c.rng() - 0.5) * 16,
      y: flame.y + (c.rng() - 0.5) * 16,
      vx: (c.rng() - 0.5) * 26,
      vy: -20 - c.rng() * 42,
      life: 1.6 + c.rng() * 1.4,
      max: 3,
      r: 1.5 + c.rng() * 2.5,
    });
  };

  const spawnShadow = () => {
    const a = c.rng() * Math.PI * 2;
    const d = R * (0.45 + c.rng() * 0.18);
    shadows.push({
      x: c.w / 2 + Math.cos(a) * d,
      y: c.h / 2 + Math.sin(a) * d,
      r: 15 + c.rng() * 9,
      vx: -Math.cos(a) * (24 + c.rng() * 22),
      vy: -Math.sin(a) * (24 + c.rng() * 22),
      phase: c.rng() * 6.28,
      hungry: 0,
      alive: true,
    });
  };

  const addScore = (n: number) => {
    impl.score += n;
  };

  const impl = {
    score: 0,
    t: 0,
    done: false,
    step(dt: number, inp: any) {
      impl.t += dt;
      const prevAct = act;
      act = actOf(impl.t);
      if (act !== prevAct) {
        bannerT = 3.4;
        c.sfx([440, 520, 620, 520, 700][act] || 520, 0.18, "triangle", 0.05);
      }
      bannerT = Math.max(0, bannerT - dt);
      shake = Math.max(0, shake - dt * 3);
      const inFlame = Math.hypot(inp.px - flame.x, inp.py - flame.y);

      if (act === 0) {
        // Kindling: hold the flame. Aura grows with presence.
        flame.wob += dt;
        flame.x += Math.sin(impl.t * 0.6) * 6 * dt;
        flame.y += Math.cos(impl.t * 0.5) * 4 * dt;
        const aura = R * (0.11 + presence * 0.0012);
        if (inp.down && inFlame < aura) {
          presence = Math.min(100, presence + dt * 14);
          addScore(dt * 12);
          combo += dt * 0.4;
          if (c.rng() < dt * 14) spawnEmber();
        } else if (inp.down && inFlame >= aura) {
          presence = Math.max(0, presence - dt * 6);
          combo = Math.max(0, combo - dt * 2);
        }
      } else if (act === 1) {
        // Shadows: hungry ones pulse; pop them. Keep the flame too.
        shadowSpawn -= dt;
        if (shadowSpawn <= 0) {
          shadowSpawn = Math.max(0.5, 1.05 - (impl.t - 14) * 0.03);
          spawnShadow();
        }
        const aura = R * 0.13;
        if (inp.down && inFlame < aura) {
          presence = Math.min(100, presence + dt * 7);
          addScore(dt * 8);
          combo += dt * 0.25;
        } else {
          presence = Math.max(0, presence - dt * 2);
        }
        for (const s of shadows) {
          if (!s.alive) continue;
          s.phase += dt * 3.2;
          s.hungry = Math.sin(s.phase) > 0.35 ? 1 : 0;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          if (inp.justDown && Math.hypot(inp.px - s.x, inp.py - s.y) < s.r + 14) {
            if (s.hungry) {
              s.alive = false;
              addScore(6 + Math.min(12, Math.floor(combo)));
              presence = Math.min(100, presence + 4);
              c.sfx(640 + Math.min(200, combo * 6), 0.05, "triangle");
              for (let k = 0; k < 4; k++) spawnEmber();
            } else {
              // mis-tap: the shadow drinks a little presence
              presence = Math.max(0, presence - 6);
              shake = 0.25;
              c.sfx(160, 0.1, "sawtooth", 0.03);
            }
          }
          if (s.hungry && Math.hypot(s.x - flame.x, s.y - flame.y) < R * 0.14) {
            presence = Math.max(0, presence - dt * 8);
          }
        }
        if (c.rng() < dt * 8) spawnEmber();
      } else if (act === 2) {
        // Twin: two flames wander; one is true (steady core), one jitters.
        twin.phase += dt;
        const a = twin.phase * 0.55;
        twin.x = c.w / 2 + Math.cos(a) * c.w * 0.16;
        twin.y = c.h / 2 + Math.sin(a * 1.2) * c.h * 0.12;
        // True flame moves to one of two slots each 4.2s
        const slot = Math.floor(impl.t / 4.2) % 2;
        twin.trueLeft = slot === 0;
        const tx = c.w / 2 + (twin.trueLeft ? -1 : 1) * c.w * 0.18 + Math.sin(a) * 26;
        const ty = c.h / 2 + Math.cos(a * 1.4) * c.h * 0.1;
        twin.x = tx;
        twin.y = ty;
        twin.fakeX = c.w / 2 + (twin.trueLeft ? 1 : -1) * c.w * 0.18 + Math.cos(a * 1.3) * 26;
        twin.fakeY = c.h / 2 + Math.sin(a * 1.8) * c.h * 0.1;
        const dTrue = Math.hypot(inp.px - tx, inp.py - ty);
        const dFake = Math.hypot(inp.px - twin.fakeX, inp.py - twin.fakeY);
        const aura = R * 0.13;
        if (inp.down && dTrue < aura) {
          presence = Math.min(100, presence + dt * 9);
          addScore(dt * 10);
          combo += dt * 0.3;
        } else if (inp.down && dFake < aura) {
          presence = Math.max(0, presence - dt * 12);
          combo = Math.max(0, combo - dt * 2);
          shake = Math.max(shake, 0.12);
        } else {
          presence = Math.max(0, presence - dt * 2);
        }
        flame.x = tx;
        flame.y = ty;
        if (c.rng() < dt * 8) spawnEmber();
      } else if (act === 3) {
        // Wind: gusts push the flame; shelter from the windward side.
        gustSpawn -= dt;
        if (gustSpawn <= 0) {
          gustSpawn = Math.max(0.45, 1.0 - (impl.t - 42) * 0.025);
          gustDir = c.rng() < 0.5 ? -1 : 1;
          gustSpawn = gustSpawn;
          for (let i = 0; i < 7; i++) {
            gusts.push({
              x: gustDir < 0 ? c.w + 10 : -10,
              y: c.h * (0.25 + c.rng() * 0.5),
              vx: gustDir * (260 + c.rng() * 140),
              life: 1.4,
              dir: gustDir,
            });
          }
          c.sfx(240, 0.18, "sine", 0.03);
        }
        flame.x = c.w / 2 + Math.sin(impl.t * 0.9) * c.w * 0.16;
        flame.y = c.h / 2 + Math.cos(impl.t * 0.7) * c.h * 0.12;
        for (const gu of gusts) {
          gu.x += gu.vx * dt;
          gu.life -= dt;
        }
        // Active gust dir = most recent gust
        const activeDir = gustDir;
        const aura = R * 0.16;
        // Windward side: pointer must be on the side the wind comes from
        const side = (inp.px - flame.x) * activeDir;
        const d = Math.hypot(inp.px - flame.x, inp.py - flame.y);
        const sheltering = inp.down && d < aura && side > -6;
        if (sheltering) {
          presence = Math.min(100, presence + dt * 8);
          addScore(dt * 12);
          combo += dt * 0.25;
        } else {
          presence = Math.max(0, presence - dt * 5);
          combo = Math.max(0, combo - dt);
        }
        if (c.rng() < dt * 10) spawnEmber();
      } else if (act === 4) {
        // Night: single flame, hold. Score and presence blossom.
        flame.x = c.w / 2 + Math.sin(impl.t * 0.4) * 18;
        flame.y = c.h / 2 + Math.cos(impl.t * 0.33) * 12;
        const aura = R * (0.14 + presence * 0.0008);
        if (inp.down && Math.hypot(inp.px - flame.x, inp.py - flame.y) < aura) {
          presence = Math.min(100, presence + dt * 8);
          addScore(dt * (12 + presence * 0.06));
          combo += dt * 0.3;
        } else {
          presence = Math.max(0, presence - dt * 2.5);
        }
        if (c.rng() < dt * 12) spawnEmber();
        if (impl.t >= 69) {
          bloom = Math.min(1, bloom + dt * 0.7);
          addScore(dt * presence * 0.5);
        }
      }

      // Update particles
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.vy -= 12 * dt;
        e.life -= dt;
        if (e.life <= 0) embers.splice(i, 1);
      }
      for (let i = shadows.length - 1; i >= 0; i--) {
        if (!shadows[i].alive) shadows.splice(i, 1);
      }
      for (let i = gusts.length - 1; i >= 0; i--) {
        if (gusts[i].life <= 0) gusts.splice(i, 1);
      }
      if (impl.t >= RUN) impl.done = true;
      if (impl.t >= RUN - 0.5) bloom = Math.min(1, bloom + dt);
    },

    draw(g: CanvasRenderingContext2D) {
      const w = c.w;
      const h = c.h;
      const shx = shake > 0 ? (c.rng() - 0.5) * shake * 26 : 0;
      const shy = shake > 0 ? (c.rng() - 0.5) * shake * 26 : 0;
      g.save();
      g.translate(shx, shy);

      // Act-specific atmosphere
      const dim = act === 4 ? 0.55 : 1;
      g.globalAlpha = 0.28 * dim;
      g.strokeStyle = c.accent;
      g.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const rr = (R * 0.12 + i * R * 0.065) * (1 + Math.sin(impl.t * 0.7 + i) * 0.02);
        g.beginPath();
        g.arc(w / 2, h / 2, rr, 0, Math.PI * 2);
        g.stroke();
      }
      g.globalAlpha = 1;

      // Shadows
      for (const s of shadows) {
        if (!s.alive) continue;
        g.globalAlpha = 0.55;
        g.fillStyle = "#05070d";
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
        if (s.hungry) {
          glow(g, "#f97316", 22);
          g.strokeStyle = "#f97316";
          g.lineWidth = 2.5;
          g.beginPath();
          g.arc(s.x, s.y, s.r + 5 + Math.sin(s.phase * 2) * 2, 0, Math.PI * 2);
          g.stroke();
          noGlow(g);
        } else {
          g.strokeStyle = "rgba(255,255,255,0.1)";
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          g.stroke();
        }
      }

      // Wind streaks
      for (const gu of gusts) {
        g.globalAlpha = Math.min(0.5, gu.life * 0.4);
        g.strokeStyle = "#cbd5e1";
        g.lineWidth = 2;
        const len = 46;
        g.beginPath();
        g.moveTo(gu.x, gu.y);
        g.lineTo(gu.x + gu.dir * len, gu.y);
        g.stroke();
        g.globalAlpha = 1;
      }

      // Embers
      for (const e of embers) {
        const a = clamp(e.life / 1.2, 0, 1);
        g.globalAlpha = a * 0.9;
        g.fillStyle = a > 0.5 ? c.bright : c.accent;
        g.beginPath();
        g.arc(e.x, e.y, e.r * (0.6 + a * 0.6), 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;

      // Twin fake flame
      if (act === 2) {
        const fx = twin.fakeX + Math.sin(impl.t * 23) * 5;
        const fy = twin.fakeY + Math.cos(impl.t * 27) * 5;
        g.globalAlpha = 0.8;
        glow(g, "#64748b", 16);
        g.fillStyle = "#475569";
        g.beginPath();
        g.arc(fx, fy, R * 0.052, 0, Math.PI * 2);
        g.fill();
        noGlow(g);
        // erratic core
        const jx = fx + (c.rng() - 0.5) * 7;
        const jy = fy + (c.rng() - 0.5) * 7;
        g.fillStyle = "#94a3b8";
        g.beginPath();
        g.arc(jx, jy, R * 0.02, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
      }

      // Main flame
      const breath = 1 + Math.sin(impl.t * 1.6) * 0.08;
      const fr = R * (0.06 + presence * 0.00065) * breath;
      const flick = 10 + presence * 0.12;
      glow(g, c.bright, 38 + presence * 0.35);
      g.fillStyle = c.accent;
      g.beginPath();
      g.moveTo(flame.x, flame.y - fr * 2.1 - Math.sin(impl.t * 11) * 4);
      g.quadraticCurveTo(flame.x + fr * 1.15, flame.y - fr * 0.2, flame.x, flame.y + fr * 1.1);
      g.quadraticCurveTo(flame.x - fr * 1.15, flame.y - fr * 0.2, flame.x, flame.y - fr * 2.1 - Math.sin(impl.t * 11) * 4);
      g.fill();
      noGlow(g);
      g.fillStyle = c.bright;
      g.beginPath();
      g.ellipse(flame.x, flame.y, fr * 0.42, fr * 0.8, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(flame.x, flame.y, fr * 0.2, 0, Math.PI * 2);
      g.fill();

      // Aura ring (shows the target zone)
      g.strokeStyle = "rgba(255,255,255,0.18)";
      g.lineWidth = 1.5;
      g.setLineDash([5, 7]);
      const auraR =
        act === 2 ? R * 0.13 : act === 3 ? R * 0.16 : R * (0.11 + presence * 0.0012);
      g.beginPath();
      g.arc(flame.x, flame.y, auraR, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);

      // Wind shelter hint
      if (act === 3) {
        g.fillStyle = "rgba(255,255,255,0.45)";
        g.font = "500 11px ui-sans-serif, system-ui, sans-serif";
        g.textAlign = "center";
        g.fillText(gustDir < 0 ? "shelter the right side →" : "← shelter the left side", w / 2, h - 22);
      }

      // Bloom
      if (act === 4) {
        const b = Math.sin(Math.min(1, Math.max(0, (impl.t - 66) / 6)) * Math.PI);
        g.globalAlpha = b * 0.45;
        glow(g, c.bright, 60);
        g.fillStyle = c.bright;
        g.beginPath();
        g.arc(flame.x, flame.y, fr * (3 + b * 3), 0, Math.PI * 2);
        g.fill();
        noGlow(g);
        g.globalAlpha = 1;
      }

      // Presence bar + act dots (canvas HUD)
      g.fillStyle = "rgba(255,255,255,0.1)";
      g.fillRect(20, 18, 110, 4);
      g.fillStyle = c.bright;
      g.fillRect(20, 18, (110 * presence) / 100, 4);
      g.fillStyle = "rgba(255,255,255,0.55)";
      g.font = "600 9px ui-sans-serif, system-ui, sans-serif";
      g.textAlign = "left";
      g.fillText("PRESENCE", 20, 12);
      for (let i = 0; i < ACTS.length; i++) {
        g.beginPath();
        g.arc(w - 24 - i * 14, 20, 3.5, 0, Math.PI * 2);
        g.fillStyle = i <= act ? c.bright : "rgba(255,255,255,0.18)";
        g.fill();
      }

      // Act banner
      if (bannerT > 0) {
        const a = clamp(bannerT / 1.2, 0, 1);
        g.globalAlpha = a;
        g.textAlign = "center";
        g.fillStyle = c.bright;
        g.font = "300 22px ui-sans-serif, system-ui, sans-serif";
        g.fillText(ACTS[act].name, w / 2, h * 0.18);
        g.fillStyle = "rgba(255,255,255,0.6)";
        g.font = "400 12px ui-sans-serif, system-ui, sans-serif";
        g.fillText(ACTS[act].sub, w / 2, h * 0.18 + 22);
        g.globalAlpha = 1;
      }

      g.restore();
    },
  };
  return impl;
};

export default oneFlameFlagship;
