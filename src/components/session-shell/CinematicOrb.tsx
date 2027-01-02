import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type OrbState =
  | "idle"
  | "holding"
  | "composing"
  | "reveal"
  | "chapter"
  | "step-breath"
  | "step-writing"
  | "step-stillness"
  | "summary";

interface OrbView {
  top: string;
  left: string;
  scale: number;
  behavior: "breathe" | "pull" | "spin" | "pulse" | "still" | "burst";
}

/** State → position / size / behaviour (positions are viewport percentages). */
export const ORB_VIEW: Record<OrbState, OrbView> = {
  idle: { top: "24%", left: "50%", scale: 1, behavior: "breathe" },
  holding: { top: "24%", left: "50%", scale: 1.35, behavior: "pull" },
  composing: { top: "24%", left: "50%", scale: 0.8, behavior: "spin" },
  reveal: { top: "10%", left: "50%", scale: 0.65, behavior: "still" },
  chapter: { top: "50%", left: "50%", scale: 0.9, behavior: "pulse" },
  "step-breath": { top: "50%", left: "50%", scale: 1, behavior: "breathe" },
  "step-writing": { top: "14%", left: "50%", scale: 0.5, behavior: "still" },
  "step-stillness": { top: "50%", left: "50%", scale: 1, behavior: "still" },
  summary: { top: "14%", left: "50%", scale: 0.8, behavior: "burst" },
};

export interface CinematicOrbProps {
  state: OrbState;
  /** Framework hue 0-360. Defaults to the app's gold. */
  hue?: number;
  /** Progress 0-1 for the hold ring (holding state). */
  holdProgress?: number;
  /** Hide on screens that need the full stage. */
  hidden?: boolean;
  className?: string;
}

function usePageVisible() {
  const [visible, setVisible] = useState(typeof document === "undefined" ? true : document.visibilityState !== "hidden");
  useEffect(() => {
    if (typeof document === "undefined") return;
    const update = () => setVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}

/**
 * The living orb. One instance sits above route content for the whole flow.
 *
 * Decorative by design: hidden from screen readers, pointer-events none.
 * Particle field is a 2D canvas (DPR capped at 2, ≤220 particles on mobile,
 * ≤600 on desktop), paused when the tab is hidden. Under reduced motion the
 * orb still breathes its colour but the particle field is not rendered.
 */
export function CinematicOrb({ state, hue = 38, holdProgress = 0, hidden = false, className }: CinematicOrbProps) {
  const reduce = useReducedMotion();
  const visible = usePageVisible();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const view = ORB_VIEW[state] ?? ORB_VIEW.idle;

  const palette = useMemo(() => {
    const h = ((hue % 360) + 360) % 360;
    return {
      core: `hsl(${h} 100% 86%)`,
      mid: `hsl(${h} 92% 60%)`,
      deep: `hsl(${h} 78% 32%)`,
      glow: `hsla(${h}, 95%, 62%, 0.4)`,
      particle: `hsl(${h} 100% 88%)`,
    };
  }, [hue]);

  useEffect(() => {
    if (reduce || !visible || hidden) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    // jsdom has no canvas backend; skip the particle field during unit tests.
    if (typeof process !== "undefined" && process.env?.NODE_ENV === "test") return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx) return;

    const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = w < 768 ? 220 : 600;
    const cx = (parseFloat(view.left) / 100) * w;
    const cy = (parseFloat(view.top) / 100) * h;
    const orbit = Math.max(120, Math.min(w, h) * 0.44);
    const particles = Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: orbit * (0.35 + Math.random() * 0.85),
      speed: (0.0006 + Math.random() * 0.0016) * (Math.random() > 0.5 ? 1 : -1),
      size: 0.6 + Math.random() * 1.8,
      alpha: 0.25 + Math.random() * 0.6,
    }));

    const pull = view.behavior === "pull" ? 0.55 + holdProgress * 0.2 : 1;
    const t0 = performance.now();

    const draw = (now: number) => {
      const t = now - t0;
      ctx!.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.angle += p.speed;
        const r = p.radius * pull;
        const x = cx + Math.cos(p.angle) * r;
        const y = cy + Math.sin(p.angle) * r;
        const twinkle = 0.55 + 0.45 * Math.sin(t * 0.0012 + p.angle * 3);
        ctx!.globalAlpha = p.alpha * twinkle;
        ctx!.fillStyle = palette.particle;
        ctx!.beginPath();
        ctx!.arc(x, y, p.size, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reduce, visible, hidden, view.left, view.top, view.behavior, holdProgress, palette.particle]);

  if (hidden) return null;

  const animation = (() => {
    if (reduce) return undefined;
    switch (view.behavior) {
      case "breathe":
        return { scale: [view.scale, view.scale * 1.05, view.scale], opacity: [0.86, 1, 0.86] };
      case "pull":
        return { scale: [view.scale * 0.96, view.scale * 1.08, view.scale * 0.96] };
      case "spin":
        return { rotate: [0, 360] };
      case "pulse":
        return { scale: [view.scale * 0.94, view.scale * 1.08, view.scale] };
      case "burst":
        return { scale: [view.scale * 0.9, view.scale * 1.12, view.scale], opacity: [0.85, 1, 0.85] };
      default:
        return { scale: view.scale, opacity: 0.95 };
    }
  })();

  const transition = (() => {
    if (reduce) return { duration: 0 };
    switch (view.behavior) {
      case "spin":
        return { duration: 12, repeat: Infinity, ease: "linear" as const };
      case "breathe":
        return { duration: 6, repeat: Infinity, ease: "easeInOut" as const };
      case "pull":
        return { duration: 1.4, repeat: Infinity, ease: "easeInOut" as const };
      case "pulse":
        return { duration: 1.6, repeat: 1, ease: "easeInOut" as const };
      case "burst":
        return { duration: 1.8, repeat: Infinity, ease: "easeInOut" as const };
      default:
        return { duration: 0.5 };
    }
  })();

  const ringSize = 190;

  return (
    <div
      aria-hidden="true"
      data-orb-state={state}
      data-orb-hue={Math.round(hue)}
      className={cn("pointer-events-none fixed inset-0 z-[65] overflow-hidden", className)}
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ top: view.top, left: view.left }}
        initial={false}
        animate={{ top: view.top, left: view.left }}
        transition={{ duration: reduce ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          className="relative grid place-items-center"
          style={{ width: ringSize, height: ringSize }}
          initial={false}
          animate={animation}
          transition={transition}
        >
          <span
            className="absolute inset-0 rounded-full blur-3xl"
            style={{ background: `radial-gradient(circle, ${palette.glow} 0%, transparent 68%)` }}
          />
          <span
            className="absolute inset-3 rounded-full border"
            style={{ borderColor: `hsla(${hue}, 90%, 70%, 0.35)` }}
          />
          <span
            className="relative block h-[128px] w-[128px] rounded-full"
            style={{
              background: `radial-gradient(circle at 36% 30%, ${palette.core} 0%, ${palette.mid} 42%, ${palette.deep} 78%, transparent 100%)`,
              boxShadow: `0 0 46px ${palette.glow}, inset 0 0 24px hsla(0,0%,100%,0.22)`,
            }}
          />
          {state === "holding" ? (
            <svg className="absolute inset-0 -rotate-90" viewBox={`0 0 ${ringSize} ${ringSize}`} width={ringSize} height={ringSize}>
              <circle cx={ringSize / 2} cy={ringSize / 2} r={ringSize / 2 - 2} fill="none" stroke="hsla(0,0%,100%,0.12)" strokeWidth="3" />
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={ringSize / 2 - 2}
                fill="none"
                stroke={palette.mid}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * (ringSize / 2 - 2)}
                strokeDashoffset={(2 * Math.PI * (ringSize / 2 - 2)) * (1 - Math.max(0, Math.min(1, holdProgress)))}
              />
            </svg>
          ) : null}
        </motion.div>
      </motion.div>
    </div>
  );
}
