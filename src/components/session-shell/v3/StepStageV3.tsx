import { useEffect, useId, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play, MoreHorizontal } from "lucide-react";
import type { StepKind } from "@/lib/session-shell/types";
import { useControlIdle } from "@/lib/session-shell/useControlIdle";
import { FilmStrip } from "./FilmStrip";
import { stageTone } from "./stageTone";
import { StageWorld } from "./StageWorld";
import { SceneVoice } from "./SceneVoice";
import { GlassInstrument } from "./GlassInstrument";
import { worldForStep } from "./stageWorlds";

export interface StepStageV3Props {
  index: number;
  total: number;
  /** Family + threshold label, e.g. "Breath · Threshold I of II". */
  eyebrow?: string;
  title: string;
  /** One sentence under the title (the step's prompt or essence). */
  line?: string;
  /** Script beats, spoken one at a time by the SceneVoice. */
  beats?: string[];
  /** Master attributed to this step (title block, right side). */
  masterName?: string;
  kind?: StepKind;
  /** Widget family (V2 aura key or legacy WidgetFamily). */
  family?: string | null;
  /** Stable seed for the world pick (session id + step index). */
  seed?: string;
  /** Live clock string, e.g. "00:31". */
  clock?: string;
  paused?: boolean;
  onPause?: () => void;
  onResume?: () => void;
  /** Opens the overflow sheet owned by the shell. */
  onOverflow?: () => void;
  completed?: number[];
  skipped?: number[];
  /** Full step names for the film-strip's accessible labels. */
  labels?: string[];
  /** Hold-to-seal control rendered above the dock. */
  seal?: ReactNode;
  children: ReactNode;
}

/**
 * StepStageV3 — the live step scene.
 *
 * One viewport, no nested cards: a 3D world behind, a thin HUD line, a
 * lower-third title block, the voice pacing the step's script one beat at a
 * time, the widget as a floating instrument, and a film-strip dock. Chrome
 * fades after 3s idle.
 */
export function StepStageV3({
  index,
  total,
  eyebrow,
  title,
  line,
  beats,
  masterName,
  kind,
  family,
  seed,
  clock,
  paused = false,
  onPause,
  onResume,
  onOverflow,
  completed = [],
  skipped = [],
  labels,
  seal,
  children,
}: StepStageV3Props) {
  const reduce = useReducedMotion();
  const idle = useControlIdle(!paused && !reduce, 3000);
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tone = stageTone(kind, family);
  const worldId = worldForStep({ kind, family, seed: `${seed ?? "sitting"}:${index}` });
  const scriptBeats = (beats ?? []).filter((b) => b && b.trim());
  const hasVoice = scriptBeats.length > 0;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [index]);

  const chrome = idle ? "opacity-30" : "opacity-100";

  return (
    <section
      aria-labelledby={titleId}
      data-stage-hud={idle ? "idle" : "awake"}
      className="relative flex min-h-full w-full flex-col"
    >
      {/* 3D world behind the whole scene */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <StageWorld worldId={worldId} accent={tone.accent} paused={paused} />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-32 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 lg:max-w-3xl">
        {/* HUD line — no card, no border */}
        <div
          data-stage-hud-line
          className={`flex items-center justify-between gap-2 pb-3 text-[10px] uppercase tracking-[0.28em] text-foreground/85 transition-opacity duration-700 focus-within:opacity-100 hover:opacity-100 ${chrome}`}
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: tone.accent, boxShadow: `0 0 10px ${tone.accent}` }}
            />
            <span className="truncate">
              {eyebrow ?? `${total > 1 ? `Threshold ${index + 1} of ${total}` : "Today's threshold"}`}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            {clock ? <span className="pr-1 tabular-nums text-muted-foreground">{clock}</span> : null}
            {onPause || onResume ? (
              <button
                type="button"
                onClick={paused ? onResume : onPause}
                aria-label={paused ? "Resume this sitting" : "Hold this sitting"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            ) : null}
            {onOverflow ? (
              <button
                type="button"
                onClick={onOverflow}
                aria-label="More options"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            ) : null}
          </span>
        </div>

        {/* Lower-third title block */}
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-start justify-between gap-3">
            <h2
              id={titleId}
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-[28px] leading-[1.08] tracking-tight text-foreground outline-none sm:text-[34px]"
            >
              {title}
            </h2>
            {masterName ? (
              <span
                className="mt-2 hidden max-w-[9rem] shrink-0 text-right text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80 sm:block"
                title={masterName}
              >
                {masterName}
              </span>
            ) : null}
          </div>
          {hasVoice ? (
            <SceneVoice
              beats={scriptBeats}
              paused={paused}
              accent={tone.accent}
              className="mt-3"
            />
          ) : line ? (
            <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-foreground/75">{line}</p>
          ) : null}
          <div
            aria-hidden="true"
            className="mx-auto mt-4 h-px w-24"
            style={{ background: `linear-gradient(90deg, transparent, ${tone.soft}, transparent)` }}
          />
        </motion.div>

        {/* Proscenium — the widget is an instrument inside the world */}
        <div className="relative mt-4 flex flex-1 flex-col justify-center py-4">
          <div aria-hidden="true" className="pointer-events-none absolute -inset-x-1 -inset-y-3">
            <span className="absolute left-0 top-0 h-5 w-5 border-l border-t" style={{ borderColor: tone.soft }} />
            <span className="absolute right-0 top-0 h-5 w-5 border-r border-t" style={{ borderColor: tone.soft }} />
            <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l" style={{ borderColor: tone.soft }} />
            <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r" style={{ borderColor: tone.soft }} />
          </div>
          <div
            data-stage-proscenium
            className={paused ? "pointer-events-none select-none opacity-45 transition-opacity" : "transition-opacity"}
          >
            <GlassInstrument accent={tone.accent} still={paused}>
              {children}
            </GlassInstrument>
          </div>
        </div>
      </div>

      {/* Dock — film-strip + seal, sticky, fades with chrome */}
      <div
        data-stage-dock
        className={`sticky bottom-0 z-20 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 transition-opacity duration-700 focus-within:opacity-100 hover:opacity-100 sm:px-6 ${chrome}`}
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.72), transparent)" }}
      >
        <div className="mx-auto w-full max-w-2xl lg:max-w-3xl">
          {seal ? <div className="pb-3">{seal}</div> : null}
          <FilmStrip
            total={total}
            index={index}
            completed={completed}
            skipped={skipped}
            paused={paused}
            accent={tone.accent}
            labels={labels}
          />
        </div>
      </div>
    </section>
  );
}
