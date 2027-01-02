/**
 * OvertureScene — the sitting's title card.
 *
 * Replaces the pre-session reading wall (whisper card, "how it was built"
 * card, step list, expanders) with one cinematic frame: the 3D world of the
 * opening threshold, the session's name, the path as a film-strip of
 * thresholds, and a single Begin. Everything else lives behind "peek" and the
 * assembled-why disclosure.
 */

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Feather, Compass } from "lucide-react";
import type { SessionPlanMeta, SessionStep } from "@/lib/session-shell/types";
import { getStepThreshold } from "@/lib/sessionThresholds";
import { PathFrames } from "./PathFrames";
import { StageWorld } from "./StageWorld";
import { worldForStep } from "./stageWorlds";
import { getImperativeTitle, getStepMaster, getStepWhy, pickKeystoneIndex, explainOrder } from "../stepRevolution";
import { humanizeWhy, stepExpectation, stepFrame, masterShortName } from "../sessionFrame";
import { stageTone } from "./stageTone";

export interface OvertureSceneProps {
  steps: SessionStep[];
  totalMin: number;
  title: string;
  intro?: string;
  invocation: string;
  gateLine: string;
  angle?: string;
  whisperText?: string | null;
  meta?: SessionPlanMeta | null;
  seed?: string;
  onBegin: () => void;
}

export function OvertureScene({
  steps,
  totalMin,
  title,
  intro,
  invocation,
  gateLine,
  angle,
  whisperText,
  meta,
  seed,
  onBegin,
}: OvertureSceneProps) {
  const reduce = useReducedMotion();
  const [peek, setPeek] = useState<number | null>(null);
  const [showBuilt, setShowBuilt] = useState(false);

  const firstStep = steps[0];
  const tone = stageTone(firstStep?.kind, undefined);
  const worldId = worldForStep({
    kind: firstStep?.kind,
    seed: `${seed ?? "sitting"}:overture`,
  });
  const keystoneIdx = pickKeystoneIndex(steps);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="pointer-events-none fixed inset-0 z-0">
        <StageWorld worldId={worldId} accent={tone.accent} />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col px-5 pb-28 pt-4 sm:px-6 lg:max-w-2xl">
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <p className="text-[10px] uppercase tracking-[0.34em] text-primary/80">{gateLine}</p>
          <h1 className="mt-3 font-display text-[30px] leading-[1.06] tracking-tight text-foreground sm:text-[40px]">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[13px] italic leading-relaxed text-foreground/70">
            {invocation}
          </p>
          {angle ? (
            <p className="mt-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground/80">{angle}</p>
          ) : null}
          <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {steps.length} threshold{steps.length === 1 ? "" : "s"} · ~{totalMin} min
          </p>
        </motion.div>

        {whisperText ? (
          <motion.p
            initial={reduce ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="mx-auto mt-6 flex max-w-md items-start gap-2 text-center text-[13px] italic leading-relaxed text-foreground/80"
          >
            <Feather className="mt-1 h-3 w-3 shrink-0 text-primary/70" aria-hidden />
            <span>“{whisperText}”</span>
          </motion.p>
        ) : null}

        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8"
        >
          <PathFrames
            steps={steps}
            cursor={-1}
            keystoneIndex={keystoneIdx}
            seed={seed}
            onPeek={(i) => setPeek(i)}
          />
        </motion.div>

        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8"
        >
          <button
            type="button"
            onClick={onBegin}
            className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-4 font-display text-[15px] tracking-[0.02em] text-primary-foreground transition-transform duration-300 hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 active:scale-[0.99]"
            style={{
              background: `linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary) / 0.82) 100%)`,
              boxShadow: `0 20px 60px -20px hsl(var(--primary) / 0.7), 0 0 80px -40px ${tone.accent}`,
            }}
          >
            Begin the sitting
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
          </button>
        </motion.div>

        <button
          type="button"
          onClick={() => setShowBuilt((v) => !v)}
          aria-expanded={showBuilt}
          className="mx-auto mt-6 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground/80 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <Compass className="h-3 w-3" aria-hidden />
          How this sitting was built
          <ChevronDown
            className={`h-3 w-3 transition-transform ${showBuilt ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>

        <AnimatePresence initial={false}>
          {showBuilt && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div className="mx-auto mt-4 max-w-md space-y-2 text-center text-[11px] leading-relaxed text-muted-foreground/85">
                {meta?.leadMaster ? <p>Held by {meta.leadMaster}</p> : null}
                <p>Sequenced because {explainOrder(steps, keystoneIdx)}.</p>
                {intro ? <p className="italic">{intro}</p> : null}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Peek sheet — what one threshold will ask */}
      <AnimatePresence>
        {peek !== null && steps[peek] ? (
          <motion.div
            key="overture-peek"
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPeek(null)}
          >
            <motion.div
              initial={reduce ? { opacity: 1 } : { y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { y: 30, opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-t-3xl border border-white/10 bg-card/95 p-5 backdrop-blur-2xl sm:rounded-3xl"
            >
              <PeekBody step={steps[peek]} index={peek} meta={meta} seed={seed} />
              <button
                type="button"
                onClick={() => setPeek(null)}
                className="mt-4 w-full rounded-full border border-border/40 py-2.5 text-[12px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function PeekBody({
  step,
  index,
  meta,
  seed,
}: {
  step: SessionStep;
  index: number;
  meta?: SessionPlanMeta | null;
  seed?: string;
}): ReactNode {
  const threshold = getStepThreshold(step, index);
  const master = getStepMaster(step.kind, seed);
  const frame = stepFrame(step.kind);
  const why = humanizeWhy(step.whyForYou, meta) || getStepWhy(step, false);

  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.28em] text-primary/80">
        Threshold {threshold.roman} · {threshold.name}
      </p>
      <h3 className="mt-2 font-display text-xl leading-tight text-foreground">{getImperativeTitle(step)}</h3>
      <p className="mt-2 text-[13px] leading-relaxed text-foreground/85">{stepExpectation(step)}</p>
      {step.script?.length ? (
        <ol className="mt-3 list-decimal space-y-1 pl-4 text-[12px] leading-relaxed text-foreground/75">
          {step.script.slice(0, 4).map((line, k) => (
            <li key={k}>{line}</li>
          ))}
        </ol>
      ) : null}
      <p className="mt-3 text-[11px] italic text-muted-foreground/80">{why}</p>
      <div className="mt-3 flex flex-wrap gap-1.5 text-[9px] uppercase tracking-[0.16em] text-muted-foreground/75">
        <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-primary/85">
          {frame.label}
        </span>
        <span className="rounded-full border border-border/40 px-2 py-0.5">
          ~{Math.max(1, Math.round(Number(step.est_minutes) || 1))} min
        </span>
        {master ? (
          <span className="rounded-full border border-border/40 px-2 py-0.5">{masterShortName(master.name)}</span>
        ) : null}
      </div>
    </div>
  );
}
