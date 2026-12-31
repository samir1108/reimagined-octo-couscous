import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight, Check, ChevronRight, Download, Eye, Layers, Sparkles, Compass,
  HeartPulse, Activity, Brain, Gauge, ShieldQuestion, Info, Network, BookOpen,
} from "lucide-react";
import type { InnerDimension, MirrorModel } from "@/lib/mirror";
import type { ConfirmationStatus, InsightConfirmation } from "@/lib/mirror/confirmations";
import InsightCard from "./InsightCard";
import LoopArchitecture from "./LoopArchitecture";
import CapacitiesRadar from "./CapacitiesRadar";
import EvolutionTimeline from "./EvolutionTimeline";
import PsycheLayers from "./PsycheLayers";
import { DEEP_DIVES } from "./meta";
import { PracticeMasterySection } from "./PracticeMasterySection";

const EASE = [0.16, 1, 0.3, 1] as const;

type Level = 1 | 2 | 3 | 4;

const LEVELS: Array<{ id: Level; label: string; blurb: string }> = [
  { id: 1, label: "Simple", blurb: "Just what matters today" },
  { id: 2, label: "Explore", blurb: "Capacities, beliefs, archetypes" },
  { id: 3, label: "Deep Mirror", blurb: "How everything connects" },
  { id: 4, label: "Research", blurb: "Evidence, confidence, raw model" },
];

const LEVEL_KEY = "mirror:level";

const DIM_ICON: Record<string, typeof Brain> = {
  thought: Brain,
  emotion: HeartPulse,
  body: Activity,
  awareness: Eye,
  behaviour: Layers,
  relationship: Compass,
};

interface Props {
  model: MirrorModel;
  confirmations: Record<string, InsightConfirmation>;
  onConfirm: (insightId: string, status: ConfirmationStatus, note?: string) => void;
  onOpenTab: (tab: string) => void;
  onOpenRoute: (route: string) => void;
  onOpenBand: (band: number) => void;
  onOpenWeeklyMirror: () => void;
}

export default function MirrorDashboard({
  model,
  confirmations,
  onConfirm,
  onOpenTab,
  onOpenRoute,
  onOpenBand,
  onOpenWeeklyMirror,
}: Props) {
  const [level, setLevel] = useState<Level>(1);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(LEVEL_KEY));
      if (saved >= 1 && saved <= 4) setLevel(saved as Level);
    } catch {
      /* ignore */
    }
  }, []);

  const chooseLevel = (next: Level) => {
    setLevel(next);
    try {
      localStorage.setItem(LEVEL_KEY, String(next));
    } catch {
      /* ignore */
    }
  };

  const vl = model.vlevel;
  const isEmpty = model.coverage.observations === 0 && !vl.value;

  if (isEmpty) {
    return (
      <div className="space-y-5">
        <div className="glass-card rounded-3xl border border-border/40 p-8 md:p-12 text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl grid place-items-center bg-primary/10 text-primary mb-4">
          <Sparkles className="w-6 h-6" />
        </div>
        <h2 className="font-editorial text-2xl text-foreground">Your Mirror is still quiet</h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
          Complete your foundation reading, or begin one sitting, and your inner patterns will start to appear here.
          Nothing is invented — the Mirror only speaks when there is evidence.
        </p>
        <button
          type="button"
          onClick={() => onOpenRoute("/app/practice")}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-display font-semibold text-primary-foreground hover:opacity-90 transition"
        >
          Begin a practice <ArrowUpRight className="w-4 h-4" />
        </button>
        </div>
        <PracticeMasterySection level={level} onOpenRoute={onOpenRoute} />
      </div>
    );
  }

  const topLoop = model.patterns[0] || null;

  return (
    <div className="space-y-6">
      {/* ── HOW DEEP DO YOU WANT TO LOOK ─────────────────────── */}
      <div className="space-y-1.5">
        <div
          role="tablist"
          aria-label="Mirror depth"
          className="flex flex-wrap items-center gap-1.5"
        >
          {LEVELS.map((l) => (
            <button
              key={l.id}
              type="button"
              role="tab"
              id={`mirror-level-tab-${l.id}`}
              aria-selected={level === l.id}
              aria-controls="mirror-level-panel"
              tabIndex={level === l.id ? 0 : -1}
              onClick={() => chooseLevel(l.id)}
              title={l.blurb}
              className={`rounded-full px-3.5 py-1.5 text-[11px] font-display border transition ${
                level === l.id
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border/35 text-muted-foreground hover:text-foreground hover:border-border"
              }`}
            >
              <span className="opacity-60 mr-1">{l.id}</span>
              {l.label}
            </button>
          ))}
          <span className="ml-auto hidden sm:block text-[10.5px] text-muted-foreground/60">
            {LEVELS[level - 1].blurb}
          </span>
        </div>
      </div>

      <div
        role="tabpanel"
        id="mirror-level-panel"
        aria-labelledby={`mirror-level-tab-${level}`}
      >
        {level === 1 && (
          <div className="space-y-6">
            {/* ── THE MIRROR ───────────────────────────────────── */}
            <MirrorHero
              model={model}
              onOpenBand={onOpenBand}
              onOpenWeeklyMirror={onOpenWeeklyMirror}
            />

            <PracticeMasterySection level={level} onOpenRoute={onOpenRoute} />

            {/* ── WHAT'S CHANGING ──────────────────────────────── */}
            <section aria-label="What's changing" className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <p className="eyebrow text-muted-foreground/80">What's changing</p>
                <span className="text-[10.5px] text-muted-foreground/60">
                  {model.changing.length} of {model.allInsights.length} findings
                </span>
              </div>
              {model.changing.length === 0 ? (
                <p className="glass-card rounded-2xl border border-border/35 p-5 text-sm text-muted-foreground">
                  Not enough activity yet to name a change. One sitting is enough to start.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {model.changing.map((ins, i) => (
                    <InsightCard
                      key={ins.id}
                      insight={ins}
                      confirmation={confirmations[ins.id]}
                      onConfirm={(status, note) => onConfirm(ins.id, status, note)}
                      onOpenTab={onOpenTab}
                      onOpenRoute={onOpenRoute}
                      featured={i === 0}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* ── YOUR PATTERNS ────────────────────────────────── */}
            <section aria-label="Your patterns" className="space-y-2.5">
              {topLoop ? (
                <LoopArchitecture pattern={topLoop} onOpenLoop={() => onOpenTab("loops")} />
              ) : (
                <div className="glass-card rounded-3xl border border-border/40 p-5">
                  <p className="eyebrow text-muted-foreground/80">Your patterns</p>
                  <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
                    No repeating loop has surfaced yet
                  </h3>
                  <p className="mt-1.5 text-[12.5px] text-muted-foreground leading-relaxed max-w-lg">
                    Loops are found across multiple sittings, journals and reflections. As your record grows, the most
                    relevant one will appear here with its full trigger → action → reinforcement chain.
                  </p>
                </div>
              )}
            </section>

            {/* ── YOUR JOURNEY ─────────────────────────────────── */}
            <EvolutionTimeline vlevel={vl} journey={model.journey} />

            {/* ── WHAT SHOULD I DO NEXT? ───────────────────────── */}
            <NextStepSection model={model} onOpenRoute={onOpenRoute} onOpenTab={onOpenTab} />
          </div>
        )}

        {level === 2 && (
          <div className="space-y-6">
            {/* ── YOUR INNER WORLD ─────────────────────────────── */}
            <section
              aria-label="Your inner world"
              className="glass-card rounded-3xl border border-border/40 p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="eyebrow text-muted-foreground/80">Your inner world</p>
                  <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
                    Six windows, one person
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenTab("dimensions")}
                  className="inline-flex items-center gap-1 text-[11px] font-display text-primary/85 hover:text-primary"
                >
                  Explore <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {model.innerWorld.map((d, i) => (
                  <InnerWorldTile
                    key={d.key}
                    dim={d}
                    index={i}
                    onOpen={() => onOpenTab(d.relatedTab)}
                  />
                ))}
              </div>
              <p className="mt-3 text-[10.5px] text-muted-foreground/60">
                Tap a window to open its deeper view. A dash means the Mirror has no evidence for it yet — not a zero.
              </p>
            </section>

            <ExploreLevel
              model={model}
              onOpenTab={onOpenTab}
              onOpenBand={onOpenBand}
              onOpenRoute={onOpenRoute}
            />
          </div>
        )}

        {level === 3 && (
          <DeepMirrorLevel model={model} onOpenTab={onOpenTab} />
        )}

        {level === 4 && (
          <ResearchLevel model={model} confirmations={confirmations} />
        )}
      </div>
    </div>
  );
}

/* ── Mirror hero ─────────────────────────────────────────────────── */

function MirrorHero({
  model,
  onOpenBand,
  onOpenWeeklyMirror,
}: {
  model: MirrorModel;
  onOpenBand: (b: number) => void;
  onOpenWeeklyMirror: () => void;
}) {
  const vl = model.vlevel;
  const r = 62;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0.03, Math.min(1, vl.value - Math.floor(vl.value)));
  const dir = vl.change.direction;
  const firstInsight = model.changing[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      aria-label="The Mirror"
      className="relative overflow-hidden rounded-[28px] border border-primary/20 p-5 md:p-7 glass-card"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.18),transparent_58%)] pointer-events-none" />
      <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

      <div className="relative flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
        {/* the ring */}
        <div className="relative shrink-0 w-[168px] h-[168px] mx-auto md:mx-0">
          <svg viewBox="0 0 168 168" className="w-full h-full -rotate-90">
            <circle cx="84" cy="84" r={r} fill="none" stroke="hsl(var(--border))" strokeOpacity="0.5" strokeWidth="6" />
            <motion.circle
              cx="84"
              cy="84"
              r={r}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={c}
              initial={{ strokeDashoffset: c }}
              animate={{ strokeDashoffset: c * (1 - frac) }}
              transition={{ duration: 1.2, ease: EASE }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[10px] font-display uppercase tracking-[0.24em] text-muted-foreground/70">
              Band {vl.band} of 10
            </span>
            <span className="mt-1 font-display text-[42px] leading-none font-bold text-foreground tabular-nums">
              {vl.value.toFixed(1)}
            </span>
            <span className="mt-2 text-[9px] font-display uppercase tracking-[0.22em] text-primary/85">
              V-Level
            </span>
          </div>
        </div>

        {/* reading */}
        <div className="min-w-0 flex-1 text-center md:text-left">
          <p className="eyebrow text-primary/80">The Mirror</p>
          <h2 className="mt-1.5 font-editorial text-[30px] md:text-[40px] leading-[1.05] text-foreground">
            {vl.bandName}
          </h2>
          {vl.bandCoreState && (
            <p className="mt-1 text-[13px] text-muted-foreground italic">"{vl.bandCoreState}"</p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-1.5">
            <span className="rounded-full border border-border/40 bg-background/40 px-2.5 py-1 text-[10.5px] text-foreground/80 capitalize">
              {vl.microLevel} · {Math.round(frac * 100)}% into band
            </span>
            <span
              className={`rounded-full border px-2.5 py-1 text-[10.5px] ${
                dir === "rising"
                  ? "border-emerald-400/25 text-emerald-300"
                  : dir === "falling"
                    ? "border-amber-400/25 text-amber-300"
                    : "border-border/40 text-muted-foreground"
              }`}
            >
              {dir === "rising" ? "Rising" : dir === "falling" ? "Dipping" : "Steady"} ·{" "}
              {Math.round(vl.confidence * 100)}% confidence
            </span>
            <button
              type="button"
              onClick={() => onOpenBand(vl.band)}
              className="rounded-full border border-primary/25 bg-primary/8 px-2.5 py-1 text-[10.5px] text-primary/90 hover:bg-primary/12 transition inline-flex items-center gap-1"
            >
              <BookOpen className="w-3 h-3" /> Band guidebook
            </button>
          </div>

          {firstInsight && (
            <p className="mt-4 text-[13px] md:text-[14px] text-foreground/85 leading-relaxed max-w-xl">
              {firstInsight.statement}
            </p>
          )}
        </div>
      </div>

      <div className="relative mt-5 pt-4 border-t border-border/40 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[10.5px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Info className="w-3 h-3 text-primary/60" /> Built from {model.coverage.observations} observations
        </span>
        <span>Stability {Math.round(vl.stability * 100)}%</span>
        <span>{model.coverage.spanDays} days of history</span>
        {model.mind.chittaVritti && (
          <span className="inline-flex items-center gap-1.5">
            <Brain className="w-3 h-3 text-primary/60" /> Mind: {model.mind.chittaVritti.name}
          </span>
        )}
        <button
          type="button"
          onClick={onOpenWeeklyMirror}
          className="ml-auto inline-flex items-center gap-1 text-[11px] font-display text-primary/85 hover:text-primary"
        >
          <Sparkles className="w-3 h-3" /> Weekly mirror
        </button>
      </div>
      <p className="relative mt-2 text-[10.5px] text-muted-foreground/55">
        V-Level is an estimate — a mirror, not a rank.
      </p>
    </motion.section>
  );
}

/* ── Inner world tile ────────────────────────────────────────────── */

function InnerWorldTile({ dim, index, onOpen }: { dim: InnerDimension; index: number; onOpen: () => void }) {
  const Icon = DIM_ICON[dim.key] || Compass;
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4, ease: EASE }}
      className="group text-left rounded-2xl border border-border/35 bg-background/30 p-3 hover:border-primary/35 hover:bg-primary/[0.04] transition"
    >
      <div className="flex items-center justify-between">
        <span className="grid place-items-center w-7 h-7 rounded-full bg-primary/8 text-primary/85">
          <Icon className="w-3.5 h-3.5" />
        </span>
        <span
          className={`text-[8.5px] uppercase tracking-[0.14em] px-1.5 py-0.5 rounded-full border ${
            dim.certainty === "observed"
              ? "border-emerald-400/20 text-emerald-300/80"
              : dim.certainty === "inferred"
                ? "border-amber-400/20 text-amber-300/80"
                : "border-border/30 text-muted-foreground/50"
          }`}
        >
          {dim.certainty}
        </span>
      </div>
      <div className="mt-2.5 flex items-baseline gap-1">
        <span className="font-display text-[22px] font-bold text-foreground tabular-nums leading-none">
          {dim.score === null ? "—" : dim.score}
        </span>
        {dim.score !== null && <span className="text-[10px] text-muted-foreground">/100</span>}
      </div>
      <p className="mt-1 text-[11.5px] font-display text-foreground/85">{dim.label}</p>
      <div className="mt-2 h-1 rounded-full bg-muted/35 overflow-hidden">
        <div
          className="h-full rounded-full bg-primary/60"
          style={{ width: `${dim.score ?? 0}%` }}
        />
      </div>
      <p className="mt-1.5 text-[9.5px] text-muted-foreground/65 leading-snug line-clamp-2">{dim.note}</p>
    </motion.button>
  );
}

/* ── Next step ───────────────────────────────────────────────────── */

function NextStepSection({
  model,
  onOpenRoute,
  onOpenTab,
}: {
  model: MirrorModel;
  onOpenRoute: (route: string) => void;
  onOpenTab: (tab: string) => void;
}) {
  if (model.nextSteps.length === 0) return null;
  const primary = model.nextSteps[0];
  const rest = model.nextSteps.slice(1);

  return (
    <section
      aria-label="What should I do next"
      className="relative overflow-hidden rounded-3xl border border-primary/25 p-5 md:p-6 glass-card"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--primary)/0.12),transparent_60%)] pointer-events-none" />
      <div className="relative flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
        <div className="min-w-0 flex-1">
          <p className="eyebrow text-primary/80">What should I do next?</p>
          <h3 className="mt-1.5 font-editorial text-[22px] md:text-[26px] leading-tight text-foreground">
            {primary.label}
          </h3>
          {primary.reason && (
            <p className="mt-1.5 text-[12.5px] text-muted-foreground leading-relaxed max-w-lg">{primary.reason}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => (primary.kind === "tab" ? onOpenTab(primary.target) : onOpenRoute(primary.target))}
          className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-display font-semibold text-primary-foreground hover:opacity-90 transition"
        >
          Begin <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>
      {rest.length > 0 && (
        <div className="relative mt-4 pt-4 border-t border-border/40 flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/60 mr-1">
            Or
          </span>
          {rest.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => (s.kind === "tab" ? onOpenTab(s.target) : onOpenRoute(s.target))}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/35 bg-background/30 px-3 py-1.5 text-[11px] font-display text-foreground/80 hover:border-primary/35 hover:text-primary transition"
            >
              {s.label} <ChevronRight className="w-3 h-3" />
            </button>
          ))}
        </div>
      )}

      <div className="relative mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => {
            try {
              sessionStorage.setItem(
                "journeySession:aiContext",
                `USER'S MIRROR: ${model.headline}\nV-Level band: ${model.vlevel.band} (${model.vlevel.bandName}). Active pattern: ${model.patterns[0]?.name ?? "none yet"}. Strongest capacity: ${model.topCapacity?.label ?? "unknown"}. Ask the user what feels alive in this reading — do not recite scores or numbers.`,
              );
              sessionStorage.setItem("journeySession:ts", String(Date.now()));
            } catch {
              /* storage can be unavailable */
            }
            onOpenRoute("/app/guide?journey=1");
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.06] px-3 py-1.5 text-[11px] font-display text-primary hover:bg-primary/10 transition"
        >
          Ask the Guide about my Mirror <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
    </section>
  );
}

/* ── Level 2: Explore ────────────────────────────────────────────── */

function ExploreLevel({
  model,
  onOpenTab,
  onOpenBand,
  onOpenRoute,
}: {
  model: MirrorModel;
  onOpenTab: (tab: string) => void;
  onOpenBand: (b: number) => void;
  onOpenRoute: (route: string) => void;
}) {
  const vl = model.vlevel;
  return (
    <div className="space-y-6">
      <SectionDivider level="2" label="Explore" />

      {/* V-Level detail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <section className="glass-card rounded-3xl border border-border/40 p-5">
          <p className="eyebrow text-muted-foreground/80">Vertical development</p>
          <h3 className="mt-1.5 font-display font-semibold text-[16px] text-foreground">
            You are in {vl.bandName}
          </h3>
          <p className="mt-1 text-[12px] text-muted-foreground leading-relaxed">{vl.bandBlurb}</p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <MiniStat label="Confidence" value={`${Math.round(vl.confidence * 100)}%`} />
            <MiniStat label="Stability" value={`${Math.round(vl.stability * 100)}%`} />
            <MiniStat label="Readings" value={String(Math.max(vl.observations, vl.history.length))} />
          </div>

          <div className="mt-4">
            <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70 mb-1.5">
              Plausible bands
            </p>
            <div className="flex flex-wrap gap-1.5">
              {vl.posterior.length === 0 && (
                <span className="text-[11px] text-muted-foreground/70">Not enough data yet.</span>
              )}
              {vl.posterior.map((p) => (
                <span
                  key={p.band}
                  className={`rounded-full border px-2.5 py-1 text-[10.5px] ${
                    p.band === vl.band
                      ? "border-primary/35 bg-primary/10 text-primary"
                      : "border-border/35 text-muted-foreground"
                  }`}
                >
                  Band {p.band} · {Math.round(p.probability * 100)}%
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border/40">
            <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70 mb-1.5">
              Next opportunity
            </p>
            <p className="text-[12.5px] text-foreground/85 leading-relaxed">{vl.nextOpportunity}</p>
            <button
              type="button"
              onClick={() => onOpenBand(vl.band)}
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-display text-primary/85 hover:text-primary"
            >
              Open the band guidebook <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </section>

        {/* Capacities */}
        <section className="glass-card rounded-3xl border border-border/40 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-muted-foreground/80">Human capacities</p>
              <h3 className="mt-1.5 font-display font-semibold text-[16px] text-foreground">
                The twelve ways you meet life
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenTab("chakras")}
              className="inline-flex items-center gap-1 text-[11px] font-display text-primary/85 hover:text-primary"
            >
              Origins <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          <div className="mt-3">
            <CapacitiesRadar capacities={model.capacities} />
          </div>
        </section>
      </div>

      {/* deeper psyche layers */}
      <PsycheLayers model={model} onOpenTab={onOpenTab} />

      {/* archetypes / emotions / beliefs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <section className="glass-card rounded-3xl border border-border/40 p-5">
          <p className="eyebrow text-muted-foreground/80">Archetypes & orientation</p>
          <h3 className="mt-1.5 font-display font-semibold text-[16px] text-foreground">
            Who tends to show up, and when
          </h3>
          {model.archetypes.length === 0 ? (
            <p className="mt-3 text-[12.5px] text-muted-foreground">
              Archetypes will appear as your journey deepens. They are expressions, never fixed labels.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {model.archetypes.map((a) => (
                <li key={a.key} className="flex items-start gap-3 rounded-2xl border border-border/30 bg-background/25 p-3">
                  <span className="text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground/60 w-16 shrink-0 pt-0.5">
                    {a.role}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-display text-foreground">{a.label}</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{a.blurb}</p>
                  </div>
                  <span className="ml-auto text-[10px] text-muted-foreground/60 tabular-nums shrink-0">
                    {Math.round(a.confidence * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-3">
          <section className="glass-card rounded-3xl border border-border/40 p-5">
            <p className="eyebrow text-muted-foreground/80">Emotions</p>
            <h3 className="mt-1.5 font-display font-semibold text-[16px] text-foreground">
              What keeps returning
            </h3>
            {model.emotions.length === 0 ? (
              <p className="mt-3 text-[12.5px] text-muted-foreground">
                No emotional signature recorded yet. Reflections will populate this.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {model.emotions.map((e, i) => (
                  <span
                    key={`${e.label}-${i}`}
                    className={`rounded-full border px-2.5 py-1 text-[11px] ${
                      e.kind === "dominant"
                        ? "border-primary/30 bg-primary/8 text-foreground/85"
                        : e.kind === "suppressed"
                          ? "border-rose-400/25 text-rose-300/80"
                          : "border-border/35 text-muted-foreground"
                    }`}
                  >
                    {e.label}
                    <span className="ml-1.5 text-[9px] opacity-60 uppercase">{e.kind}</span>
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="glass-card rounded-3xl border border-border/40 p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="eyebrow text-muted-foreground/80">Beliefs</p>
                <h3 className="mt-1.5 font-display font-semibold text-[16px] text-foreground">
                  What you may be living from
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onOpenTab("psyche")}
                className="inline-flex items-center gap-1 text-[11px] font-display text-primary/85 hover:text-primary"
              >
                Map <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            {model.beliefs.length === 0 ? (
              <p className="mt-3 text-[12.5px] text-muted-foreground">
                No beliefs inferred yet. These come only from your own words — never from assumptions.
              </p>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {model.beliefs.map((b, i) => (
                  <li
                    key={`${b.statement}-${i}`}
                    className="flex items-start gap-2 rounded-xl border border-border/30 bg-background/25 px-3 py-2"
                  >
                    <span
                      className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                        b.kind === "limiting"
                          ? "bg-amber-400"
                          : b.kind === "empowering"
                            ? "bg-emerald-400"
                            : "bg-primary/70"
                      }`}
                    />
                    <span className="text-[12px] text-foreground/85 leading-relaxed">"{b.statement}"</span>
                    <span className="ml-auto text-[9px] uppercase tracking-wider text-muted-foreground/55 shrink-0 pt-0.5">
                      {b.kind}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2.5 text-[10px] text-muted-foreground/55 italic">
              Inferred hypotheses, not facts. You can correct any of them in the insight's "Why this?" panel.
            </p>
          </section>
        </div>
      </div>

      {/* all patterns */}
      {model.patterns.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <p className="eyebrow text-muted-foreground/80">All active patterns</p>
            <button
              type="button"
              onClick={() => onOpenTab("loops")}
              className="text-[11px] font-display text-primary/85 hover:text-primary"
            >
              Full loop library →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {model.patterns.slice(0, 6).map((p) => (
              <LoopArchitecture key={p.loopId} pattern={p} onOpenLoop={() => onOpenTab("loops")} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ── Level 3: Deep Mirror ────────────────────────────────────────── */

function DeepMirrorLevel({ model, onOpenTab }: { model: MirrorModel; onOpenTab: (tab: string) => void }) {
  return (
    <div className="space-y-6">
      <SectionDivider level="3" label="Deep Mirror" />

      {/* Relationship mirror */}
      <section className="glass-card rounded-3xl border border-border/40 p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow text-muted-foreground/80">Relationship mirror</p>
            <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
              How closeness has felt
            </h3>
          </div>
          <HeartPulse className="w-4 h-4 text-primary/70" />
        </div>
        {model.relationships.length === 0 ? (
          <p className="mt-3 text-[12.5px] text-muted-foreground">
            No relational patterns recorded yet. This is a mirror of tendencies — never a diagnosis.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {model.relationships.map((r) => (
              <div key={r.key} className="rounded-2xl border border-border/30 bg-background/25 p-3">
                <div className="flex items-center gap-2">
                  <p className="text-[12.5px] font-display text-foreground">{r.label}</p>
                  <span className="ml-auto text-[9px] uppercase tracking-wider text-muted-foreground/55">
                    {r.certainty}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">{r.detail}</p>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-[10px] text-muted-foreground/55 italic">
          Attachment patterns here describe tendencies only. They are not clinical categories or diagnoses.
        </p>
      </section>

      {/* Pattern connections */}
      <section className="glass-card rounded-3xl border border-border/40 p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow text-muted-foreground/80">Interconnected patterns</p>
            <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
              How loops travel together
            </h3>
          </div>
          <Network className="w-4 h-4 text-primary/70" />
        </div>
        {model.patterns.length === 0 ? (
          <p className="mt-3 text-[12.5px] text-muted-foreground">
            No loops to connect yet.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {model.patterns.map((p) => (
              <div key={p.loopId} className="rounded-2xl border border-border/30 bg-background/25 p-3.5">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-display text-foreground">{p.name}</span>
                  <span className="ml-auto text-[10px] text-muted-foreground/60">
                    {Math.round(p.awareness * 100)}% aware · intensity {p.severityScore}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                  {p.stages
                    .filter((s) => s.certainty !== "unknown")
                    .map((s, i) => (
                      <span key={s.key} className="inline-flex items-center gap-1.5">
                        {i > 0 && <span className="text-muted-foreground/35">→</span>}
                        <span className="rounded-full border border-border/30 px-2 py-0.5" title={s.text}>
                          {s.label}
                        </span>
                      </span>
                    ))}
                </div>
                {p.relations.length > 0 && (
                  <p className="mt-2 text-[10.5px] text-muted-foreground/70">
                    Often travels with{" "}
                    {p.relations.slice(0, 3).map((r) => r.name).join(", ")} — shared trigger or family, not proven cause.
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Deep dives */}
      <section className="glass-card rounded-3xl border border-border/40 p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow text-muted-foreground/80">Infinite depth</p>
            <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
              Explore any layer of your Mirror
            </h3>
          </div>
          <Layers className="w-4 h-4 text-primary/70" />
        </div>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {DEEP_DIVES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenTab(item.id)}
              className="group rounded-2xl border border-border/35 bg-background/25 p-3 text-left hover:border-primary/35 hover:bg-primary/[0.04] transition"
            >
              <span className="text-[12px] font-display text-foreground/85 group-hover:text-foreground">
                {item.label}
              </span>
              <span className="mt-0.5 block text-[9.5px] text-muted-foreground/60 leading-snug">{item.blurb}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ── Level 4: Research ───────────────────────────────────────────── */

function ResearchLevel({
  model,
  confirmations,
}: {
  model: MirrorModel;
  confirmations: Record<string, InsightConfirmation>;
}) {
  const evidence = model.allInsights.flatMap((i) => i.evidence);

  const exportReport = () => {
    try {
      const report = {
        exportedAt: new Date().toISOString(),
        asOf: model.asOf,
        coverage: model.coverage,
        vlevel: {
          value: model.vlevel.value,
          band: model.vlevel.band,
          bandName: model.vlevel.bandName,
          microLevel: model.vlevel.microLevel,
          confidence: model.vlevel.confidence,
          stability: model.vlevel.stability,
          change: model.vlevel.change,
          posterior: model.vlevel.posterior,
        },
        capacities: model.capacities,
        insights: model.allInsights,
        patterns: model.patterns.map((p) => ({
          loopId: p.loopId,
          name: p.name,
          severityScore: p.severityScore,
          awareness: p.awareness,
          recurrence: p.recurrence,
          stages: p.stages,
        })),
        journey: model.journey,
        confirmations,
      };
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `consciousos-mirror-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      /* export is best-effort */
    }
  };

  return (
    <div className="space-y-6">
      <SectionDivider level="4" label="Research" />

      <section className="glass-card rounded-3xl border border-border/40 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow text-muted-foreground/80">Model transparency</p>
            <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
              What the Mirror is standing on
            </h3>
          </div>
          <button
            type="button"
            onClick={exportReport}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-2 text-[11px] font-display text-primary hover:bg-primary/15 transition"
          >
            <Download className="w-3.5 h-3.5" /> Export report (JSON)
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2.5">
          <MiniStat label="Observations" value={String(model.coverage.observations)} />
          <MiniStat label="Sessions" value={String(model.coverage.sessions)} />
          <MiniStat label="Journals" value={String(model.coverage.journals)} />
          <MiniStat label="Completeness" value={`${Math.round(model.coverage.completeness * 100)}%`} />
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border/30 bg-background/25 p-4">
            <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70 mb-2">
              Confidence distribution
            </p>
            <div className="space-y-1.5">
              {model.allInsights.map((i) => (
                <div key={i.id} className="flex items-center gap-2 text-[11px]">
                  <span className="w-28 truncate text-muted-foreground">{i.category}</span>
                  <div className="flex-1 h-1 rounded-full bg-muted/35 overflow-hidden">
                    <div className="h-full rounded-full bg-primary/65" style={{ width: `${Math.round(i.confidence * 100)}%` }} />
                  </div>
                  <span className="w-8 text-right tabular-nums text-muted-foreground/70">
                    {Math.round(i.confidence * 100)}%
                  </span>
                </div>
              ))}
              {model.allInsights.length === 0 && (
                <p className="text-[11px] text-muted-foreground/70">No insights yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-border/30 bg-background/25 p-4">
            <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/70 mb-2">
              Model notes
            </p>
            <ul className="space-y-1.5 text-[11px] text-muted-foreground leading-relaxed list-disc pl-4">
              <li>V-Level is read from the consciousness engine — never recalculated here.</li>
              <li>Capacities map onto existing measured constructs; missing ones are "unknown", not 0.</li>
              <li>Loops come from the catalogue; unobserved stages are labelled unknown.</li>
              <li>Confidence rises with recurrence; nothing is presented as a diagnosis.</li>
              <li>Your confirmations override the Mirror's framing for that insight.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="glass-card rounded-3xl border border-border/40 p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow text-muted-foreground/80">Evidence ledger</p>
            <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
              Every record behind a claim
            </h3>
          </div>
          <ShieldQuestion className="w-4 h-4 text-primary/70" />
        </div>
        {evidence.length === 0 ? (
          <p className="mt-3 text-[12.5px] text-muted-foreground">No evidence records yet.</p>
        ) : (
          <ul className="mt-4 space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {evidence.slice(0, 40).map((e, i) => (
              <li key={`${e.id}-${i}`} className="flex items-center gap-2 rounded-xl border border-border/25 bg-background/20 px-3 py-1.5 text-[11px]">
                <span className="rounded-full bg-primary/8 text-primary/80 px-1.5 py-0.5 text-[9px] uppercase tracking-wider shrink-0">
                  {e.source}
                </span>
                <span className="truncate text-foreground/80">{e.label}</span>
                {e.at && (
                  <span className="ml-auto shrink-0 text-[10px] text-muted-foreground/55">
                    {String(e.at).slice(0, 10)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ── shared bits ─────────────────────────────────────────────────── */

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/30 bg-background/25 p-3">
      <p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground/70">{label}</p>
      <p className="mt-1 font-display text-[18px] font-bold text-foreground tabular-nums leading-none">{value}</p>
    </div>
  );
}

function SectionDivider({ level, label }: { level: string; label: string }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <span className="grid place-items-center w-7 h-7 rounded-full border border-primary/30 bg-primary/10 text-[11px] font-display text-primary">
        {level}
      </span>
      <p className="eyebrow text-muted-foreground/80">{label}</p>
      <div className="flex-1 h-px bg-border/40" />
    </div>
  );
}
