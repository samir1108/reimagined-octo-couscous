import {
  Activity,
  BookOpen,
  Flame,
  HandHeart,
  Heart,
  MessageCircle,
  PencilLine,
  Sparkles,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { getStepThreshold } from "@/lib/sessionThresholds";
import type { SessionStep, StepKind } from "@/lib/session-shell/types";
import { getStepMaster } from "../stepRevolution";
import { masterShortName, stepFrame } from "../sessionFrame";

const KIND_ICON: Partial<Record<StepKind, LucideIcon>> = {
  "wisdom-read": BookOpen,
  scripture: BookOpen,
  breathwork: Wind,
  journal: PencilLine,
  "free_write": PencilLine,
  "micro-act": HandHeart,
  reflection: Heart,
  "guide-chat": MessageCircle,
  practice: Activity,
  "temple-chat": Flame,
  witness: Sparkles,
};

export interface PathFramesProps {
  steps: SessionStep[];
  /** Current step index. Pass -1 before the sit begins. */
  cursor?: number;
  completed?: number[];
  skipped?: number[];
  keystoneIndex?: number;
  seed?: string;
  /** Tap a frame to see what it asks. Optional. */
  onPeek?: (index: number) => void;
  className?: string;
}

/**
 * PathFrames — the overture's film-strip. Every threshold name is printed in
 * full (no truncation); the number of frames is free.
 */
export function PathFrames({
  steps,
  cursor = -1,
  completed = [],
  skipped = [],
  keystoneIndex = -1,
  seed,
  onPeek,
  className,
}: PathFramesProps) {
  const total = steps.length;
  if (!total) return null;

  return (
    <div
      role="list"
      aria-label={`The path — ${total} threshold${total === 1 ? "" : "s"}`}
      className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 ${className ?? ""}`}
    >
      {steps.map((step, i) => {
        const threshold = getStepThreshold(step, i);
        const master = getStepMaster(step.kind, seed);
        const frame = stepFrame(step.kind);
        const Icon = KIND_ICON[step.kind] ?? Sparkles;
        const minutes = Math.max(1, Math.round(Number(step.est_minutes) || 1));
        const isCurrent = i === cursor;
        const isDone = completed.includes(i);
        const isSkipped = skipped.includes(i);
        const isKey = i === keystoneIndex;
        const state = isCurrent ? "current" : isDone ? "crossed" : isSkipped ? "not taken" : "upcoming";

        const body = (
          <>
            <span className="flex items-center justify-between text-[10px] uppercase tracking-[0.24em]">
              <span className="text-primary/85">{threshold.roman}</span>
              <span className="tabular-nums text-muted-foreground/75">{minutes} min</span>
            </span>
            <span className="mt-2 block break-words text-[15px] font-medium leading-snug text-foreground">
              {threshold.name}
            </span>
            <span className="mt-auto flex items-center gap-1.5 pt-3 text-[10px] uppercase tracking-[0.14em] text-muted-foreground/80">
              <Icon className="h-3 w-3 shrink-0" aria-hidden />
              <span>{frame.label}</span>
              {master ? <span className="text-muted-foreground/60">· {masterShortName(master.name)}</span> : null}
            </span>
            {isKey ? (
              <span className="absolute bottom-2 right-2 rounded-full bg-primary/20 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-primary">
                key
              </span>
            ) : null}
          </>
        );

        const classes =
          "relative flex h-full w-full flex-col rounded-2xl border px-3 py-2.5 text-left transition-all duration-300 " +
          (isCurrent
            ? "border-primary/55 bg-primary/[0.07] shadow-[0_0_28px_-10px_hsl(var(--primary))]"
            : isDone
              ? "border-primary/25 bg-primary/[0.04]"
              : isSkipped
                ? "border-dashed border-border/40 bg-transparent opacity-60"
                : "border-border/35 bg-card/35") +
          (isKey ? " ring-1 ring-primary/30" : "");

        return (
          <div key={`${step.title}-${i}`} role="listitem" className="min-w-0">
            {onPeek ? (
              <button
                type="button"
                onClick={() => onPeek(i)}
                aria-label={`Threshold ${threshold.roman} of ${total}, ${threshold.name}, ${state}, ${minutes} minutes${master ? `, held by ${master.name}` : ""}`}
                aria-current={isCurrent ? "step" : undefined}
                className={classes + " focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"}
              >
                {body}
              </button>
            ) : (
              <div
                aria-current={isCurrent ? "step" : undefined}
                className={classes}
              >
                {body}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
