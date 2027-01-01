import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Play, RotateCcw, Trophy } from "lucide-react";
import { getArcadeGame, UNIVERSE_BY_ID } from "./catalog";
import { applyUniverse, clearUniverse } from "@/design-system/universeTheme";
import { IMPLS } from "./games/impls";
import { mulberry32, sfx } from "./kernel/prng";
import { getProgress, recordRun, type ArcadeProgress } from "./kernel/types";

const REFLECTIONS: Record<string, string> = {
  drishti: "You held one thing. How much of life is lost by holding none?",
  smriti: "What you truly remember is what you truly valued.",
  pratyahara: "The senses asked for you. You came home instead.",
  dhyana: "The stream did not need pushing. Neither did you.",
  viveka: "The real one did not shout. Truth rarely does.",
  vairagya: "The hand opened. What stayed is yours.",
};

const DURATION: Record<string, number> = { short: 72, medium: 90, deep: 120 };

type Phase = "intro" | "play" | "done";

export default function ArcadePlayer() {
  const { gameId = "" } = useParams();
  const navigate = useNavigate();
  const game = useMemo(() => getArcadeGame(gameId), [gameId]);
  const uni = game ? UNIVERSE_BY_ID[game.universe] : undefined;
  const factory = game ? IMPLS[game.id] : undefined;

  const [phase, setPhase] = useState<Phase>("intro");
  const [hud, setHud] = useState({ score: 0, time: 0, combo: 0 });
  const [prog, setProg] = useState<ArcadeProgress>({ best: 0, plays: 0, stars: 0 });
  const [finalScore, setFinalScore] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (game) setProg(getProgress(game.id));
    setPhase("intro");
  }, [game]);

  useEffect(() => {
    applyUniverse(uni?.id);
    return () => clearUniverse();
  }, [uni?.id]);

  const accent = uni?.color || "#a78bfa";
  const duration = game ? DURATION[game.mode] || 45 : 45;

  useEffect(() => {
    if (phase !== "play" || !game || !factory) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(240, rect.width);
      h = Math.max(240, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const impl = factory({
      w,
      h,
      accent,
      bg: "#05060a",
      bright: accent,
      rng: mulberry32((Date.now() & 0xffffff) >>> 0),
      sfx,
    });

    const input = { px: w / 2, py: h / 2, down: false, justDown: false, justUp: false };
    const onDown = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      input.px = e.clientX - r.left;
      input.py = e.clientY - r.top;
      input.down = true;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      input.px = e.clientX - r.left;
      input.py = e.clientY - r.top;
    };
    const onUp = () => {
      input.down = false;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    let raf = 0;
    let last = performance.now();
    let hudAcc = 0;
    let prevDown = false;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      const score = Math.round(impl.score);
      setFinalScore(score);
      setProg(recordRun(game.id, score));
      setPhase("done");
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // keep canvas dims in sync (resize observer may have changed them)
      if (Math.abs(w - parseFloat(canvas.style.width)) > 1) resize();
      input.justDown = input.down && !prevDown;
      input.justUp = !input.down && prevDown;
      prevDown = input.down;
      impl.step(dt, input);
      impl.score = impl.score || 0;

      g.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      const grad = g.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      grad.addColorStop(0, accent + "55");
      grad.addColorStop(0.55, "#070b16");
      grad.addColorStop(1, "#000000");
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      impl.draw(g);

      hudAcc += dt;
      if (hudAcc > 0.08) {
        hudAcc = 0;
        setHud({ score: Math.round(impl.score), time: Math.max(0, duration - impl.t), combo: 0 });
      }
      if (impl.done || impl.t >= duration) {
        finish();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [phase, game, factory, accent, duration]);

  if (!game || !uni) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-black text-white">
        <p className="text-white/60">Game not found.</p>
        <button onClick={() => navigate("/app/arcade")} className="rounded-full border border-white/20 px-5 py-2 text-sm">
          Back to Arcade
        </button>
      </div>
    );
  }

  const pct = Math.max(0, Math.min(100, (hud.time / duration) * 100));

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-black text-white">
      <div className="relative z-10 flex items-center gap-3 px-4 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/app/arcade")}
          className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/30 text-white/80 backdrop-blur transition hover:bg-black/50"
          aria-label="Back to arcade"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{game.name}</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">
            {uni.name} · {game.mode} · {game.curve}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold tabular-nums" style={{ color: accent }}>
            {hud.score}
          </p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            {phase === "play" ? `${Math.ceil(hud.time)}s` : `best ${prog.best}`}
          </p>
        </div>
      </div>

      {phase === "play" && (
        <div className="relative z-10 mx-4 mt-2 h-1 overflow-hidden rounded-full bg-white/10 sm:mx-6">
          <div className="h-full rounded-full transition-[width] duration-100" style={{ width: `${pct}%`, background: accent }} />
        </div>
      )}

      <div ref={wrapRef} className="relative z-10 mx-auto flex min-h-0 w-full max-w-3xl flex-1 px-3 pb-4 pt-2 sm:px-6">
        <canvas
          ref={canvasRef}
          className={`relative z-10 h-full w-full touch-none rounded-3xl border border-white/10 ${
            phase === "play" ? "" : "opacity-20"
          }`}
        />

        {phase === "intro" && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: accent }}>
              {uni.name} · {uni.faculty}
            </p>
            <h1 className="mt-3 text-4xl font-light tracking-tight sm:text-5xl">{game.name}</h1>
            <p className="mt-3 max-w-sm text-sm text-white/60">{game.fantasy}.</p>
            <p className="mt-1 max-w-sm text-xs text-white/40">{game.verb}.</p>
            <div className="mt-2 text-[11px] text-white/40">
              {duration}s · best {prog.best}
            </div>
            {factory ? (
              <button
                type="button"
                onClick={() => setPhase("play")}
                className="mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-medium text-black transition hover:brightness-110"
                style={{ background: accent }}
              >
                <Play className="h-4 w-4" /> Begin
              </button>
            ) : (
              <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-xs text-white/60">
                <p className="font-medium text-white/80">In build</p>
                <p className="mt-1">{game.obstacle}.</p>
                <p className="mt-1">Twist: {game.twist}.</p>
              </div>
            )}
          </div>
        )}

        {phase === "done" && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
            <Trophy className="mb-3 h-8 w-8" style={{ color: accent }} />
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">Session complete</p>
            <p className="mt-2 text-5xl font-light tabular-nums" style={{ color: accent }}>
              {finalScore}
            </p>
            <p className="mt-2 text-xs text-white/50">personal best {prog.best}</p>
            <p className="mt-5 max-w-sm text-sm italic text-white/70">
              “{REFLECTIONS[game.universe] || "Stay with what you noticed."}”
            </p>
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPhase("intro")}
                className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium text-black transition hover:brightness-110"
                style={{ background: accent }}
              >
                <RotateCcw className="h-4 w-4" /> Play again
              </button>
              <button
                type="button"
                onClick={() => navigate("/app/arcade")}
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
