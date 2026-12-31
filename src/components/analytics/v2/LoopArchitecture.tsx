import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ArrowRight, ArrowUpRight, Repeat2, Eye, Gauge } from "lucide-react";
import type { LoopPattern } from "@/lib/mirror";

const EASE = [0.16, 1, 0.3, 1] as const;

const SEV_TONE: Record<string, string> = {
  dormant: "text-muted-foreground border-border/40",
  mild: "text-sky-300 border-sky-400/25",
  moderate: "text-amber-300 border-amber-400/25",
  severe: "text-orange-300 border-orange-400/25",
  intense: "text-orange-300 border-orange-400/25",
  critical: "text-rose-300 border-rose-400/25",
};

export default function LoopArchitecture({
  pattern,
  onOpenLoop,
  compact,
}: {
  pattern: LoopPattern;
  onOpenLoop: () => void;
  compact?: boolean;
}) {
  const [full, setFull] = useState(false);

  const visible = full ? pattern.stages : pattern.stages.filter((s) => s.certainty !== "unknown");
  const hiddenCount = pattern.stages.filter((s) => s.certainty === "unknown").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE, delay: 0.05 }}
      className="glass-card rounded-3xl border border-border/40 p-5 overflow-hidden relative"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--primary)/0.09),transparent_58%)] pointer-events-none" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-primary/80">Your patterns</p>
          <h3 className="mt-1.5 font-editorial text-[22px] md:text-[26px] leading-tight text-foreground">
            {pattern.name}
          </h3>
          <p className="mt-1 text-[11.5px] text-muted-foreground capitalize">{pattern.category} loop</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`rounded-full border px-2 py-0.5 text-[9.5px] font-display uppercase tracking-wider ${SEV_TONE[pattern.severity] || SEV_TONE.mild}`}>
            {pattern.severity}
          </span>
        </div>
      </div>

      {/* chain */}
      <div className="relative mt-5 flex flex-wrap items-center gap-2">
        {visible.map((stage, i) => (
          <motion.div
            key={stage.key}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05, ease: EASE, duration: 0.4 }}
            className={`group relative flex flex-col gap-0.5 rounded-2xl border px-3 py-2 max-w-[220px] ${
              stage.certainty === "unknown"
                ? "border-dashed border-border/30 bg-transparent opacity-55"
                : "border-primary/20 bg-primary/[0.05]"
            }`}
          >
            <span className="text-[9px] font-display uppercase tracking-[0.18em] text-muted-foreground/70">
              {stage.label}
            </span>
            <span className="text-[11.5px] leading-snug text-foreground/85 line-clamp-2">
              {stage.text}
            </span>
          </motion.div>
        ))}
        {!full && hiddenCount > 0 && (
          <span className="text-[10px] text-muted-foreground/55 px-1">
            + {hiddenCount} stage{hiddenCount === 1 ? "" : "s"} not yet observed
          </span>
        )}
      </div>

      {/* meta */}
      <div className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Repeat2 className="w-3.5 h-3.5 text-primary/70" /> seen across {pattern.recurrence} event{pattern.recurrence === 1 ? "" : "s"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-primary/70" /> you notice it {Math.round(pattern.awareness * 100)}% of the time
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Gauge className="w-3.5 h-3.5 text-primary/70" /> intensity {pattern.severityScore}/100
        </span>
      </div>

      <div className="relative mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFull((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-border/40 px-3 py-1.5 text-[11px] font-display text-muted-foreground hover:text-foreground hover:border-border transition"
        >
          {full ? "Show less" : "Full loop architecture"}
          <ChevronDown className={`w-3 h-3 transition ${full ? "rotate-180" : ""}`} />
        </button>
        <button
          type="button"
          onClick={onOpenLoop}
          className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/25 px-3 py-1.5 text-[11px] font-display text-primary hover:bg-primary/15 transition"
        >
          Explore this loop <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>

      {!compact && pattern.relations.length > 0 && (
        <div className="relative mt-4 pt-4 border-t border-border/40">
          <p className="text-[9.5px] font-display uppercase tracking-[0.2em] text-muted-foreground/70 mb-2">
            Often travels with
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {pattern.relations.slice(0, 4).map((r, i) => (
              <span key={`${r.loopId}-${i}`} className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                {i > 0 && <ArrowRight className="w-3 h-3 text-muted-foreground/40" />}
                <span
                  className="rounded-full border border-border/35 bg-background/30 px-2.5 py-1"
                  title={r.why}
                >
                  {r.name}
                </span>
              </span>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-muted-foreground/55 italic">
            Linked by shared triggers or family — an observed association, not a proven cause.
          </p>
        </div>
      )}
    </motion.div>
  );
}
