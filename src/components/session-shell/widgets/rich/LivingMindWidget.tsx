/**
 * LivingMindWidget — thoughts as drifting particles (upgrades thought_label_thought).
 *
 * The generic observation renderer asks the reader to tap a category chip
 * per thought. Here thoughts are objects in a field: they drift, you catch
 * one, label it or release it, and the field visibly empties. Particles are
 * DOM/motion elements (drag + drift transforms), no canvas.
 *
 * Payload: { released, labeled, total, durationSec } — honest counts the
 * Twin records as observation evidence.
 */
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Tag, Wind, Check } from "lucide-react";

const TYPES = [
  { key: "planning", color: "#d4a94e" },
  { key: "worrying", color: "#e0708a" },
  { key: "remembering", color: "#4ec9b0" },
  { key: "judging", color: "#b48ce0" },
  { key: "unknown", color: "#8a8fa3" },
] as const;

interface Particle {
  id: number;
  x: number; // percent
  y: number; // percent
  driftX: number;
  driftY: number;
  driftSec: number;
  phase: number;
  r: number;
  typeIdx: number | null; // null = unlabeled
  state: "alive" | "releasing" | "gone";
}

interface Props {
  durationSeconds: number;
  prompt?: string;
  onComplete: (payload: Record<string, unknown>) => void;
}

export function LivingMindWidget({ prompt, onComplete }: Props) {
  const startedRef = useRef(Date.now());
  const finishedRef = useRef(false);

  const [particles, setParticles] = useState<Particle[]>(() =>
    Array.from({ length: 7 }, (_, i) => ({
      id: i,
      x: 12 + Math.random() * 68,
      y: 14 + Math.random() * 58,
      driftX: 10 + Math.random() * 22,
      driftY: 6 + Math.random() * 14,
      driftSec: 6 + Math.random() * 6,
      phase: Math.random() * 6,
      r: 12 + Math.random() * 8,
      typeIdx: null,
      state: "alive" as const,
    })),
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [releasedCount, setReleasedCount] = useState(0);
  const [labeledCount, setLabeledCount] = useState(0);

  const alive = particles.filter((p) => p.state !== "gone");
  const selected = particles.find((p) => p.id === selectedId && p.state === "alive") ?? null;

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onComplete({
      released: releasedCount,
      labeled: labeledCount,
      total: particles.length,
      observations: particles.filter((p) => p.typeIdx !== null).length,
      durationSec: Math.round((Date.now() - startedRef.current) / 1000),
    });
  };

  const labelSelected = () => {
    if (!selected) return;
    setParticles((ps) =>
      ps.map((p) => {
        if (p.id !== selected.id) return p;
        const cur = p.typeIdx ?? TYPES.length - 1;
        return { ...p, typeIdx: (cur + 1) % TYPES.length };
      }),
    );
    setLabeledCount((n) => n + 1);
  };

  const releaseSelected = () => {
    if (!selected) return;
    const id = selected.id;
    setSelectedId(null);
    setParticles((ps) => ps.map((p) => (p.id === id ? { ...p, state: "releasing" } : p)));
    window.setTimeout(() => {
      setParticles((ps) => ps.map((p) => (p.id === id ? { ...p, state: "gone" } : p)));
      setReleasedCount((n) => {
        const next = n + 1;
        if (next >= particles.length) {
          window.setTimeout(finish, 800);
        }
        return next;
      });
    }, 480);
  };

  const typeColor = (p: Particle) => (p.typeIdx !== null ? TYPES[p.typeIdx].color : "#d4a94e");

  return (
    <div className="w-full space-y-3">
      {prompt && (
        <p className="text-sm text-muted-foreground font-body leading-relaxed text-center px-2">{prompt}</p>
      )}

      <div className="relative h-72 sm:h-80 overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_center,#0d1017_0%,#07090e_70%)]">
        {alive.map((p) => (
          <motion.div
            key={p.id}
            className="absolute"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            animate={{
              x: [0, p.driftX, 0, -p.driftX * 0.6, 0],
              y: [0, p.driftY, 0, -p.driftY * 0.5, 0],
              opacity: p.state === "releasing" ? 0 : 1,
              scale: p.state === "releasing" ? 1.8 : 1,
            }}
            transition={{
              duration: p.driftSec,
              repeat: Infinity,
              ease: "easeInOut",
              delay: p.phase,
            }}
          >
            <motion.button
              type="button"
              drag
              dragMomentum={false}
              onDragStart={() => setSelectedId(p.id)}
              onClick={() => setSelectedId(p.id)}
              aria-label={p.typeIdx !== null ? `Thought: ${TYPES[p.typeIdx].key}` : "An unlabeled thought"}
              className="relative block rounded-full cursor-grab active:cursor-grabbing touch-none"
              style={{ width: p.r * 2.4, height: p.r * 2.4 }}
              whileTap={{ scale: 1.15 }}
            >
              <span
                aria-hidden
                className="absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${typeColor(p)}55 0%, transparent 70%)`,
                }}
              />
              <span
                aria-hidden
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5ecd8]"
                style={{ width: p.r * 0.55, height: p.r * 0.55 }}
              />
              {selectedId === p.id && (
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-full border-2 border-[#f0cd7a]"
                />
              )}
            </motion.button>
            {selectedId === p.id && (
              <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-body text-[#f0cd7a]">
                {p.typeIdx !== null ? TYPES[p.typeIdx].key : "unlabeled"}
              </span>
            )}
          </motion.div>
        ))}

        <p className="absolute bottom-2.5 left-3.5 text-[10px] font-body text-muted-foreground/70 tabular-nums">
          released {releasedCount}/{particles.length} · labeled {labeledCount}
        </p>
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={labelSelected}
          disabled={!selected}
          className="inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-card/50 px-3.5 py-2 text-xs font-display text-foreground/85 transition-colors hover:border-primary/40 disabled:opacity-40"
        >
          <Tag className="h-3.5 w-3.5" /> Label thought
        </button>
        <button
          type="button"
          onClick={releaseSelected}
          disabled={!selected}
          className="inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-card/50 px-3.5 py-2 text-xs font-display text-foreground/85 transition-colors hover:border-primary/40 disabled:opacity-40"
        >
          <Wind className="h-3.5 w-3.5" /> Release
        </button>
        <button
          type="button"
          onClick={finish}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-display font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Check className="h-3.5 w-3.5" /> Finish observing
        </button>
      </div>
      <p className="text-center text-[10px] text-muted-foreground/60 font-body">
        Drag a thought to move it · tap to catch it · none of them are you
      </p>
    </div>
  );
}
