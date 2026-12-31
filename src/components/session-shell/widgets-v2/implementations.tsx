import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { ChoiceChip, PrimarySeal, TextArea, TextField, TimerRing } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { exportShareCard } from "@/lib/session-shell/widgets-v2/feedback";
import { sessionSummary } from "@/lib/session-shell/widgets-v2/runtime";
import { haptic } from "@/lib/session-shell/widgets-v2/feedback";
import { GENERATED } from "./generatedWidgets";
import { BESPOKE_WIDGETS } from "./bespoke/registry";
import {
  BREATH_PATTERNS,
  BodyMapSVG,
  BreathPacer,
  type BreathPhase,
  CounterPad,
  EmotionGrid,
  EmotionWheelRadial,
  MeditationClock,
  MultiLine,
  OptionGrid,
  ScaleRow,
  SectionLabel,
  WaveformMeter,
  useRecordedVoice,
} from "./primitives";
import { useWidgetDraft } from "./useWidgetDraft";

export type WidgetImpl = (props: WidgetProps) => JSX.Element;

const relationshipOptions = [
  { id: "self", label: "Myself", detail: "The inner voice" },
  { id: "other", label: "One person", detail: "Someone specific" },
  { id: "world", label: "The world", detail: "Something larger" },
];

function StepDots({ count, index }: { count: number; index: number }) {
  return (
    <div className="flex items-center justify-center gap-1.5" aria-hidden>
      {Array.from({ length: count }, (_, dot) => (
        <span
          key={dot}
          className={cn(
            "h-1.5 rounded-full transition-all duration-300",
            dot === index
              ? "w-6 bg-primary shadow-[0_0_12px_hsl(var(--primary)/0.8)]"
              : dot < index
                ? "w-1.5 bg-primary/45"
                : "w-1.5 bg-border/60",
          )}
        />
      ))}
    </div>
  );
}

function StepPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.05)]",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
      />
      {children}
    </div>
  );
}

function SafetyGate({ emit, def }: WidgetProps) {
  const [checks, setChecks] = useWidgetDraft<Record<string, boolean>>(def.id, {});
  const items = [
    ["room", "I am somewhere private and safe enough."],
    ["body", "I am not driving and my body is supported."],
    ["support", "I know who I can call if this gets too big."],
    ["crisis", "I am not in an emergency right now."],
  ] as const;
  const ready = checks.room && checks.crisis;
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {items.map(([key, label]) => {
          const on = Boolean(checks[key]);
          return (
            <button
              key={key}
              type="button"
              onClick={() => setChecks((prev) => ({ ...prev, [key]: !prev[key] }))}
              aria-pressed={on}
              className={cn(
                "group flex w-full items-start gap-3 rounded-2xl border px-3 py-2.5 text-left text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.99]",
                on
                  ? "border-primary/45 bg-primary/[0.08] text-foreground shadow-[inset_0_1px_0_hsl(var(--foreground)/0.04),0_12px_30px_-24px_hsl(var(--primary)/0.9)]"
                  : "border-border/35 bg-card/20 text-foreground/80 hover:-translate-y-px hover:border-primary/35 hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border text-[10px] transition-all duration-200",
                  on
                    ? "border-primary/70 bg-primary/20 text-primary shadow-[0_0_12px_-2px_hsl(var(--primary)/0.8)]"
                    : "border-border/50 text-transparent group-hover:border-primary/50",
                )}
              >
                ✓
              </span>
              <span className="flex-1 leading-relaxed">{label}</span>
            </button>
          );
        })}
      </div>
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { checks });
          }}
          disabled={!ready}
          label="Enter the sitting"
        />
      </div>
    </div>
  );
}

function MoodWheel({ emit, def }: WidgetProps) {
  const [draft, setDraft] = useWidgetDraft<{ mood: string | null; note: string }>(def.id, {
    mood: null,
    note: "",
  });
  const { mood, note } = draft;
  const setMood = (value: string) => setDraft((prev) => ({ ...prev, mood: value }));
  const setNote = (value: string) => setDraft((prev) => ({ ...prev, note: value }));
  return (
    <div className="space-y-3">
      <EmotionGrid value={mood} onChange={setMood} />
      <TextField value={note} onChange={setNote} placeholder="One word about why (optional)" label="Why" />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { mood, note });
          }}
          disabled={!mood}
          label="Name it"
        />
      </div>
    </div>
  );
}

function IntentionSetter({ emit, def }: WidgetProps) {
  const [draft, setDraft] = useWidgetDraft<{ text: string; minutes: string | null }>(def.id, {
    text: "",
    minutes: "d10",
  });
  const { text, minutes } = draft;
  const setText = (value: string) => setDraft((prev) => ({ ...prev, text: value }));
  const setMinutes = (value: string) => setDraft((prev) => ({ ...prev, minutes: value }));
  return (
    <div className="space-y-3">
      <TextArea value={text} onChange={setText} placeholder="Today I sit to…" minHeight={88} label="Intention" />
      <SectionLabel>How long can this honestly be?</SectionLabel>
      <OptionGrid
        columns={3}
        value={minutes}
        onChange={setMinutes}
        options={[
          { id: "d5", label: "5 min" },
          { id: "d10", label: "10 min" },
          { id: "d20", label: "20 min" },
        ]}
      />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { intention: text.trim(), minutes });
          }}
          disabled={!text.trim()}
          label="Set it"
        />
      </div>
    </div>
  );
}

function BreathOrb({ emit, def, compact }: WidgetProps) {
  const [choice, setChoice] = useWidgetDraft<string>(`${def.id}:pattern`, "calm");
  const pattern = BREATH_PATTERNS[choice] ?? BREATH_PATTERNS.calm;
  return (
    <div className="space-y-3">
      {!compact && (
        <OptionGrid
          columns={3}
          value={choice}
          onChange={setChoice}
          options={Object.entries(BREATH_PATTERNS).map(([id, entry]) => ({
            id,
            label: entry.label,
            detail: entry.detail,
          }))}
        />
      )}
      <BreathPacer
        key={choice}
        seconds={def.seconds}
        compact={compact}
        pattern={pattern.phases}
        onComplete={() => {
          clearWidgetDraft(`${def.id}:pattern`);
          emit("complete", { seconds: def.seconds, pattern: choice });
        }}
      />
    </div>
  );
}

function MeditationTimer({ emit, def, compact }: WidgetProps) {
  const [minutes, setMinutes] = useWidgetDraft<number | null>(def.id, null);
  if (minutes === null) {
    return (
      <div className="space-y-3">
        <OptionGrid
          columns={3}
          value={null}
          onChange={(id) => setMinutes(Number(id))}
          options={[
            { id: "5", label: "5 minutes" },
            { id: "10", label: "10 minutes" },
            { id: "15", label: "15 minutes" },
          ]}
        />
        <p className="text-center text-[11px] text-muted-foreground">
          Default is {Math.round(def.seconds / 60)} minutes. Choose what you can keep.
        </p>
      </div>
    );
  }
  return (
    <MeditationClock
      seconds={minutes * 60}
      compact={compact}
      onComplete={() => {
        clearWidgetDraft(def.id);
        emit("complete", { minutes });
      }}
    />
  );
}

const BODY_REGIONS = ["crown", "eyes", "jaw", "throat", "chest", "belly", "hands", "legs", "feet"];

function BodyScan({ emit, def }: WidgetProps) {
  const [draft, setDraft] = useWidgetDraft<{ index: number; notes: Record<string, string> }>(def.id, {
    index: 0,
    notes: {},
  });
  const { index, notes } = draft;
  const setIndex = (next: number | ((prev: number) => number)) =>
    setDraft((prev) => ({ ...prev, index: typeof next === "function" ? next(prev.index) : next }));
  const setNotes = (updater: (prev: Record<string, string>) => Record<string, string>) =>
    setDraft((prev) => ({ ...prev, notes: updater(prev.notes) }));
  const region = BODY_REGIONS[index];
  const last = index === BODY_REGIONS.length - 1;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <SectionLabel>Region {index + 1} of {BODY_REGIONS.length}</SectionLabel>
        <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] capitalize text-primary shadow-[0_0_16px_-8px_hsl(var(--primary)/0.9)]">
          {region}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-border/25">
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{
            width: `${((index + 1) / BODY_REGIONS.length) * 100}%`,
            background: "linear-gradient(90deg, hsl(var(--primary)/0.45), hsl(var(--primary)/0.9))",
            boxShadow: "0 0 12px hsl(var(--primary)/0.45)",
          }}
        />
      </div>
      <BodyMapSVG
        regions={BODY_REGIONS}
        value={region}
        onChange={(next) => setIndex(Math.max(0, BODY_REGIONS.indexOf(next)))}
        compact
      />
      <TextArea
        value={notes[region] ?? ""}
        onChange={(value) => setNotes((prev) => ({ ...prev, [region]: value }))}
        placeholder="Warm, tight, tingling, quiet, or nothing — all valid."
        minHeight={72}
        label={`Sensation in ${region}`}
      />
      <div className="flex items-center justify-between">
        <Button variant="ghost" className="rounded-full text-muted-foreground" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}>
          Back
        </Button>
        <PrimarySeal
          onClick={() => {
            if (last) {
              clearWidgetDraft(def.id);
              emit("complete", { notes });
            } else {
              setIndex((value) => value + 1);
            }
          }}
          label={last ? "Finish scan" : "Next region"}
        />
      </div>
    </div>
  );
}

function EmotionWheel({ emit, def }: WidgetProps) {
  const [emotion, setEmotion] = useWidgetDraft<string | null>(def.id, null);
  const [intensity, setIntensity] = useWidgetDraft<number | null>(`${def.id}:intensity`, null);
  return (
    <div className="space-y-3">
      <EmotionWheelRadial value={emotion} onChange={setEmotion} />
      <SectionLabel>How loud is it?</SectionLabel>
      <ScaleRow value={intensity} onChange={setIntensity} low="quiet" high="overwhelming" />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            clearWidgetDraft(`${def.id}:intensity`);
            emit("complete", { emotion, intensity });
          }}
          disabled={!emotion || intensity === null}
          label="Let it be named"
        />
      </div>
    </div>
  );
}

function IntensitySlider({ emit, def }: WidgetProps) {
  const [value, setValue] = useWidgetDraft<number | null>(def.id, null);
  return (
    <div className="space-y-3">
      <ScaleRow value={value} onChange={setValue} low="settled" high="flooded" />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { intensity: value });
          }}
          disabled={value === null}
          label="Record"
        />
      </div>
    </div>
  );
}

function FreeWrite({ emit, def }: WidgetProps) {
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <div className="space-y-2">
      <TextArea value={text} onChange={setText} minHeight={160} label="Free write" />
      <div className="flex items-center justify-between">
        <span className="text-[11px] tabular-nums text-muted-foreground">
          {words} {words === 1 ? "word" : "words"} · saved automatically
        </span>
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { text, words });
          }}
          disabled={!text.trim()}
          label="Keep this"
        />
      </div>
    </div>
  );
}

function PromptWrite({ emit, def }: WidgetProps) {
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  return (
    <div className="space-y-2">
      <p className="text-sm italic leading-relaxed text-foreground/80">{def.description}</p>
      <TextArea value={text} onChange={setText} minHeight={140} label="Response" />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { text });
          }}
          disabled={!text.trim()}
          label="Seal the answer"
        />
      </div>
    </div>
  );
}

function VoiceNote({ emit, def }: WidgetProps) {
  const { recording, seconds, error, start, stop } = useRecordedVoice();
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={() => (recording ? stop() : void start())} className="rounded-full">
          {recording ? "Stop recording" : "Record a note"}
        </Button>
        <WaveformMeter active={recording} bars={14} />
        <span className="text-[11px] tabular-nums text-muted-foreground">
          {recording ? `${seconds}s` : seconds ? `${seconds}s recorded` : "or write it below"}
        </span>
      </div>
      {error && <p className="text-[11px] text-muted-foreground">{error}</p>}
      <TextArea value={text} onChange={setText} minHeight={96} placeholder="If speaking is not available, write it." label="Written note" />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            if (recording) stop();
            clearWidgetDraft(def.id);
            emit("complete", { seconds, text });
          }}
          disabled={!text.trim() && seconds === 0}
          label="Keep note"
        />
      </div>
    </div>
  );
}

function SelfInquiry({ emit, def }: WidgetProps) {
  const [draft, setDraft] = useWidgetDraft<{ text: string; rounds: number }>(def.id, { text: "", rounds: 0 });
  const { text, rounds } = draft;
  const setText = (value: string) => setDraft((prev) => ({ ...prev, text: value }));
  const setRounds = (updater: (value: number) => number) =>
    setDraft((prev) => ({ ...prev, rounds: updater(prev.rounds) }));
  return (
    <div className="space-y-3">
      <StepPanel className="py-4 text-center">
        <p className="font-display text-lg leading-relaxed text-foreground">{def.description}</p>
      </StepPanel>
      <TextArea value={text} onChange={setText} minHeight={120} placeholder="Answer honestly, then look again." label="Inquiry" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={() => setRounds((value) => value + 1)} className="rounded-full text-muted-foreground">
          Ask again ({rounds})
        </Button>
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { text, rounds });
          }}
          disabled={!text.trim() && rounds === 0}
          label="Rest the question"
        />
      </div>
    </div>
  );
}

function JapCounter({ emit }: WidgetProps) {
  return (
    <CounterPad
      target={108}
      label="japa"
      onBump={() => haptic(10)}
      onComplete={(count) => {
        haptic([12, 40, 18]);
        emit("complete", { count });
      }}
    />
  );
}

function GratitudeList({ emit, def }: WidgetProps) {
  const [items, setItems] = useWidgetDraft<string[]>(def.id, ["", "", ""]);
  const filled = items.filter((item) => item.trim()).length;
  return (
    <div className="space-y-3">
      <MultiLine items={items} onChange={setItems} placeholders={["Something small", "Someone ordinary", "Something you almost missed"]} />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { items });
          }}
          disabled={filled === 0}
          label="Carry this"
        />
      </div>
    </div>
  );
}

function MicroAct({ emit, def }: WidgetProps) {
  const [draft, setDraft] = useWidgetDraft<{ text: string; done: boolean }>(def.id, { text: "", done: false });
  const { text, done } = draft;
  const setText = (value: string) => setDraft((prev) => ({ ...prev, text: value }));
  const setDone = (updater: (value: boolean) => boolean) => setDraft((prev) => ({ ...prev, done: updater(prev.done) }));
  return (
    <div className="space-y-3">
      <TextField value={text} onChange={setText} placeholder="The smallest true act, done today" label="Micro act" />
      <button
        type="button"
        onClick={() => {
          haptic(8);
          setDone((value) => !value);
        }}
        aria-pressed={done}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
          done
            ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300 shadow-[inset_0_1px_0_hsl(0_0%_100%/0.05),0_16px_36px_-26px_rgba(52,211,153,0.9)]"
            : "border-border/40 text-foreground/80 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "grid h-4 w-4 place-items-center rounded-full border text-[9px]",
            done ? "border-emerald-400/60 bg-emerald-400/20 text-emerald-300" : "border-border/60 text-transparent",
          )}
        >
          ✓
        </span>
        {done ? "Done — witnessed" : "Mark as done"}
      </button>
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { act: text, done });
          }}
          disabled={!text.trim()}
          label="Commit"
        />
      </div>
    </div>
  );
}

function IfThenPlan({ emit, def }: WidgetProps) {
  const [draft, setDraft] = useWidgetDraft<{ when: string; then: string }>(def.id, { when: "", then: "" });
  const { when, then } = draft;
  const setWhen = (value: string) => setDraft((prev) => ({ ...prev, when: value }));
  const setThen = (value: string) => setDraft((prev) => ({ ...prev, then: value }));
  return (
    <div className="space-y-3">
      <div className="rounded-3xl border border-border/30 bg-card/25 p-3">
        <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-muted-foreground">If</p>
        <TextField value={when} onChange={setWhen} placeholder="If / when this happens…" label="Obstacle" />
      </div>
      <div className="flex justify-center" aria-hidden>
        <span className="text-[11px] text-primary/70">↓</span>
      </div>
      <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
        <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-primary/80">Then</p>
        <TextField value={then} onChange={setThen} placeholder="…then I will do this." label="Response" />
      </div>
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { when, then });
          }}
          disabled={!when.trim() || !then.trim()}
          label="Lock the plan"
        />
      </div>
    </div>
  );
}

function InsightCard({ emit, def }: WidgetProps) {
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  return (
    <div className="space-y-3">
      <TextField value={text} onChange={setText} placeholder="The one line you do not want to lose" label="Insight" />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { insight: text });
          }}
          disabled={!text.trim()}
          label="Seal the insight"
        />
      </div>
    </div>
  );
}

function SealRitual({ emit, def }: WidgetProps) {
  const steps = ["Hand on heart", "One slow bow", "Done"];
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const reduceMotion = useReducedMotion();
  return (
    <div className="space-y-4 text-center">
      <StepDots count={steps.length} index={index} />
      <div className="flex justify-center py-1">
        <motion.div
          aria-hidden
          className="relative grid h-24 w-24 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_38%_32%,hsl(var(--primary)/0.35),transparent_70%)]"
          animate={reduceMotion ? undefined : { scale: [1, 1.06, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_20px_hsl(var(--primary)/0.8)]" />
        </motion.div>
      </div>
      <StepPanel className="text-center">
        <p className="font-display text-xl tracking-tight text-foreground">{steps[index]}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {index === 0 && "Feel the palm meet the chest. Nothing to fix."}
          {index === 1 && "Bow to the part of you that showed up."}
          {index === 2 && "The sitting is complete. Carry one line with you."}
        </p>
      </StepPanel>
      <div className="flex justify-center">
        <PrimarySeal
          onClick={() => {
            if (index === steps.length - 1) {
              clearWidgetDraft(def.id);
              emit("complete", { steps: steps.length });
            } else {
              setIndex((value) => value + 1);
            }
          }}
          label={index === steps.length - 1 ? "Seal" : "Continue"}
        />
      </div>
    </div>
  );
}

function SessionSummary({ emit, events = [] }: WidgetProps) {
  const summary = sessionSummary(events);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2 text-center">
        {[
          ["Steps", String(summary.steps)],
          ["Minutes", String(summary.minutes)],
          ["Insights", String(summary.insights)],
          ["Skipped", String(summary.skipped)],
        ].map(([label, value]) => (
          <div
            key={label}
            className="relative overflow-hidden rounded-2xl border border-border/35 bg-card/30 px-2 py-3 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.04)]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-3 top-0 h-10 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.18),transparent_70%)] blur-lg"
            />
            <p className="relative font-display text-xl font-light tabular-nums tracking-tight text-foreground/95">{value}</p>
            <p className="relative text-[9px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      {summary.insightLines.length > 0 && (
        <ul className="space-y-2">
          {summary.insightLines.slice(0, 3).map((line, index) => (
            <li
              key={index}
              className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 pl-4 text-[12px] italic leading-relaxed text-foreground/85"
            >
              <span aria-hidden className="absolute inset-y-2 left-1.5 w-0.5 rounded-full bg-primary/50" />
              <span className="truncate">{line}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        {events.length === 0
          ? "A calm empty sitting. Carry the rhythm forward."
          : summary.skipped > 0
            ? "Not every step was taken, and that is honest. Carry one line out."
            : "The sitting, in plain language. Carry one line out."}
      </p>
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { steps: summary.steps, insights: summary.insights })} label="Close" />
      </div>
    </div>
  );
}

function MoodDelta({ emit, def }: WidgetProps) {
  const [draft, setDraft] = useWidgetDraft<{ before: number | null; after: number | null }>(def.id, {
    before: null,
    after: null,
  });
  const { before, after } = draft;
  const setBefore = (value: number) => setDraft((prev) => ({ ...prev, before: value }));
  const setAfter = (value: number) => setDraft((prev) => ({ ...prev, after: value }));
  const delta = before !== null && after !== null ? after - before : null;
  return (
    <div className="space-y-3">
      <div className="rounded-3xl border border-border/30 bg-card/25 p-3">
        <SectionLabel>Before</SectionLabel>
        <div className="mt-2">
          <ScaleRow value={before} onChange={setBefore} low="heavy" high="light" />
        </div>
      </div>
      <div className="rounded-3xl border border-border/30 bg-card/25 p-3">
        <SectionLabel>After</SectionLabel>
        <div className="mt-2">
          <ScaleRow value={after} onChange={setAfter} low="heavy" high="light" />
        </div>
      </div>
      {delta !== null && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] tabular-nums text-primary/90"
        >
          <span aria-hidden>{delta === 0 ? "•" : delta > 0 ? "↑" : "↓"}</span>
          Shift of {delta > 0 ? `+${delta}` : delta}
        </motion.p>
      )}
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { before, after, delta });
          }}
          disabled={before === null || after === null}
          label="Record the shift"
        />
      </div>
    </div>
  );
}

const AMBIENT_SCENES = [
  { id: "aurora", label: "Aurora Veil", art: "linear-gradient(135deg, rgba(52,211,153,0.45), rgba(129,140,248,0.3))" },
  { id: "ocean", label: "Tidal Horizon", art: "linear-gradient(135deg, rgba(56,189,248,0.45), rgba(37,99,235,0.32))" },
  { id: "forest", label: "Firefly Grove", art: "linear-gradient(135deg, rgba(74,222,128,0.4), rgba(20,83,45,0.35))" },
  { id: "cosmos", label: "Deep Cosmos", art: "linear-gradient(135deg, rgba(139,92,246,0.45), rgba(30,27,75,0.45))" },
  { id: "rain", label: "Rain on Glass", art: "linear-gradient(135deg, rgba(148,163,184,0.45), rgba(51,65,85,0.35))" },
  { id: "snow", label: "Quiet Snowfall", art: "linear-gradient(135deg, rgba(226,232,240,0.45), rgba(147,197,253,0.25))" },
  { id: "zen", label: "Still Water", art: "linear-gradient(135deg, rgba(45,212,191,0.4), rgba(15,118,110,0.3))" },
  { id: "lanterns", label: "Lanterns", art: "linear-gradient(135deg, rgba(251,146,60,0.45), rgba(190,24,93,0.3))" },
] as const;

function AmbientPicker({ emit, def }: WidgetProps) {
  const [scene, setScene] = useWidgetDraft<string | null>(def.id, null);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose">
        {AMBIENT_SCENES.map((option) => {
          const active = scene === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setScene(option.id)}
              aria-pressed={active}
              className={cn(
                "group relative overflow-hidden rounded-2xl border p-2 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98]",
                active
                  ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                  : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
              )}
            >
              <span
                aria-hidden
                className="block h-12 w-full rounded-xl opacity-80 transition-opacity duration-200 group-hover:opacity-100"
                style={{ background: option.art }}
              />
              <span className="mt-2 flex items-center justify-between gap-1">
                <span className={cn("text-[13px] transition-colors", active ? "text-foreground" : "text-foreground/85")}>
                  {option.label}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full border transition-all",
                    active ? "border-primary/80 bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)]" : "border-border/60",
                  )}
                />
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { scene });
          }}
          disabled={!scene}
          label="Set the world"
        />
      </div>
    </div>
  );
}

function PauseExit({ emit }: WidgetProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Leaving is not failing. The sitting keeps your place.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" className="rounded-full" onClick={() => emit("pause", {})}>
          Pause
        </Button>
        <Button variant="ghost" className="rounded-full" onClick={() => emit("response", { resumed: true })}>
          Resume
        </Button>
        <Button variant="ghost" className="rounded-full text-muted-foreground" onClick={() => emit("exit", {})}>
          Exit for now
        </Button>
        <PrimarySeal onClick={() => emit("complete")} label="Stay with it" />
      </div>
    </div>
  );
}

function ShareCard({ emit, def }: WidgetProps) {
  const [text, setText] = useWidgetDraft<string>(def.id, def.description);
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-3">
      <StepPanel>
        <p className="mb-2 text-[9px] uppercase tracking-[0.28em] text-muted-foreground/80">A private card</p>
        <TextArea value={text} onChange={setText} minHeight={88} label="Private card" />
      </StepPanel>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          className="rounded-full"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "Copied" : "Copy privately"}
        </Button>
        <Button
          variant="ghost"
          className="rounded-full"
          onClick={() => exportShareCard(text, def.family)}
        >
          Export image
        </Button>
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { text });
          }}
          label="Keep card"
        />
      </div>
    </div>
  );
}

function PracticePrescription({ emit, def }: WidgetProps) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [draft, setDraft] = useWidgetDraft<{ picked: string[]; minutes: string | null }>(def.id, {
    picked: [],
    minutes: "10",
  });
  const { picked, minutes } = draft;
  const setPicked = (updater: (prev: string[]) => string[]) =>
    setDraft((prev) => ({ ...prev, picked: updater(prev.picked) }));
  const setMinutes = (value: string) => setDraft((prev) => ({ ...prev, minutes: value }));
  return (
    <div className="space-y-3">
      <SectionLabel>Days</SectionLabel>
      <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Days">
        {days.map((day) => {
          const on = picked.includes(day);
          return (
            <button
              key={day}
              type="button"
              onClick={() => setPicked((prev) => (prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day]))}
              aria-pressed={on}
              className={cn(
                "h-11 rounded-2xl border text-[11px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                on
                  ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                  : "border-border/35 bg-card/20 text-foreground/70 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
      <SectionLabel>Minutes</SectionLabel>
      <OptionGrid
        columns={3}
        value={minutes}
        onChange={setMinutes}
        options={[
          { id: "5", label: "5" },
          { id: "10", label: "10" },
          { id: "20", label: "20" },
        ]}
      />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { days: picked, minutes });
          }}
          disabled={picked.length === 0 || !minutes}
          label="Set the practice"
        />
      </div>
    </div>
  );
}

const AMBIENT_LAYERS = ["rain", "drone", "room", "hum", "wind", "river"] as const;
const AMBIENT_LAYER_LABELS: Record<string, string> = {
  rain: "Rain on glass",
  drone: "Low drone",
  room: "Room tone",
  hum: "Quiet hum",
  wind: "Soft wind",
  river: "Distant river",
};

function AmbientMixer({ emit, def }: WidgetProps) {
  const [layers, setLayers] = useWidgetDraft<string[]>(def.id, ["rain"]);
  const [gain, setGain] = useWidgetDraft<number>(`${def.id}:gain`, 40);
  const toggle = (id: string) =>
    setLayers((prev) => (prev.includes(id) ? prev.filter((layer) => layer !== id) : [...prev, id]));
  return (
    <div className="space-y-3">
      <SectionLabel>Layers</SectionLabel>
      <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-4">
        <div className="flex justify-center">
          <WaveformMeter active={layers.length > 0} bars={24} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose layers">
        {AMBIENT_LAYERS.map((layer) => {
          const on = layers.includes(layer);
          return (
            <button
              key={layer}
              type="button"
              onClick={() => toggle(layer)}
              aria-pressed={on}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                on
                  ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                  : "border-border/35 bg-card/20 text-foreground/70 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
              )}
            >
              {AMBIENT_LAYER_LABELS[layer] ?? layer}
            </button>
          );
        })}
      </div>
      <SectionLabel>Layered volume</SectionLabel>
      <div className="flex items-center gap-3 rounded-2xl border border-border/30 bg-card/25 px-3 py-2.5">
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={gain}
          aria-label="Layered volume"
          onChange={(event) => setGain(Number(event.target.value))}
          className="w-full cursor-pointer accent-primary"
        />
        <span className="w-10 text-right text-[11px] tabular-nums text-primary/85">{gain}</span>
      </div>
      <p className="text-[11px] leading-relaxed text-muted-foreground">{def.description}</p>
      <div className="flex justify-end">
        <PrimarySeal
          disabled={layers.length === 0}
          onClick={() => {
            clearWidgetDraft(def.id);
            clearWidgetDraft(`${def.id}:gain`);
            emit("complete", { layers, gain });
          }}
          label="Set the mix"
        />
      </div>
    </div>
  );
}

const SCRIPTURE_LINES = [
  "Be still.",
  "Name what is true.",
  "Let it be enough.",
  "Carry one line out.",
] as const;

function ScriptureReader({ emit, def }: WidgetProps) {
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const [note, setNote] = useWidgetDraft<string>(`${def.id}:note`, "");
  const last = index === SCRIPTURE_LINES.length - 1;
  const reduceMotion = useReducedMotion();
  return (
    <div className="space-y-4 text-center">
      <SectionLabel>Reading · line {index + 1} of {SCRIPTURE_LINES.length}</SectionLabel>
      <StepPanel className="min-h-[168px] py-7">
        <motion.p
          key={index}
          initial={reduceMotion ? undefined : { opacity: 0, y: 8 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative font-serif text-2xl leading-relaxed text-foreground/95"
        >
          {SCRIPTURE_LINES[index]}
        </motion.p>
      </StepPanel>
      <StepDots count={SCRIPTURE_LINES.length} index={index} />
      <div className="text-left">
        <TextField
          value={note}
          onChange={setNote}
          placeholder="The line that caught you (optional)"
          label="The one line"
        />
      </div>
      <div className="flex justify-center">
        <PrimarySeal
          onClick={() => {
            if (last) {
              clearWidgetDraft(def.id);
              clearWidgetDraft(`${def.id}:note`);
              emit("complete", { lines: SCRIPTURE_LINES.length, note: note.trim() });
            } else {
              setIndex((value) => value + 1);
            }
          }}
          label={last ? "Seal the reading" : "Continue"}
        />
      </div>
    </div>
  );
}

const YOGA_IDRA_STAGES = [
  { label: "Settling in", detail: "Few breaths. Let the room drop.", minutes: 1 },
  { label: "The heavy body", detail: "Jaw, shoulders, chest. Let the looseness land.", minutes: 2 },
  { label: "Awareness flowing", detail: "Move attention from crown to feet.", minutes: 3 },
  { label: "Light release", detail: "One stretch. Return to the room.", minutes: 1 },
] as const;

function YogaNidra({ emit, def }: WidgetProps) {
  const [stage, setStage] = useWidgetDraft<number>(def.id, 0);
  const current = YOGA_IDRA_STAGES[stage];
  const last = stage === YOGA_IDRA_STAGES.length - 1;
  const reduceMotion = useReducedMotion();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <span>Stage {stage + 1} of {YOGA_IDRA_STAGES.length}</span>
        <span>{current.minutes} min</span>
      </div>
      <div className="flex items-center justify-center py-1">
        <motion.div
          aria-hidden
          className="relative grid h-36 w-36 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_40%_35%,hsl(var(--primary)/0.32),transparent_70%)] shadow-[0_24px_60px_-30px_hsl(var(--primary)/0.9)]"
          animate={reduceMotion ? undefined : { scale: [1, 1.05, 1], opacity: [0.9, 1, 0.9] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="pointer-events-none absolute inset-4 rounded-full border border-white/[0.07]" />
          <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.8)]" />
        </motion.div>
      </div>
      <StepPanel className="text-center py-4">
        <p className="font-display text-xl tracking-tight text-foreground">{current.label}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{current.detail}</p>
      </StepPanel>
      <StepDots count={YOGA_IDRA_STAGES.length} index={stage} />
      <div className="h-1.5 overflow-hidden rounded-full bg-border/25">
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{
            width: `${((stage + 1) / YOGA_IDRA_STAGES.length) * 100}%`,
            background: "linear-gradient(90deg, hsl(var(--primary)/0.45), hsl(var(--primary)/0.9))",
            boxShadow: "0 0 12px hsl(var(--primary)/0.45)",
          }}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" className="rounded-full text-muted-foreground" onClick={() => setStage((value) => Math.max(0, value - 1))} disabled={stage === 0}>
          Back
        </Button>
        <PrimarySeal
          onClick={() => {
            if (last) {
              clearWidgetDraft(def.id);
              emit("complete", { stages: YOGA_IDRA_STAGES.length });
            } else {
              setStage((value) => value + 1);
            }
          }}
          label={last ? "Finish the rest" : "Next stage"}
        />
      </div>
    </div>
  );
}

const LINE_HOLD_STEPS = ["Find the line", "Ten slow breaths", "Let it go"] as const;

function LineHold({ emit, def }: WidgetProps) {
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const [breaths, setBreaths] = useWidgetDraft<number>(`${def.id}:breaths`, 0);
  const last = index === LINE_HOLD_STEPS.length - 1;
  const breathsDone = breaths >= 10;
  return (
    <div className="space-y-4 text-center">
      <SectionLabel>Step {index + 1} of {LINE_HOLD_STEPS.length}</SectionLabel>
      <StepDots count={LINE_HOLD_STEPS.length} index={index} />
      <StepPanel className="py-6">
        <p className="font-serif text-2xl leading-relaxed text-foreground/95">{LINE_HOLD_STEPS[index]}</p>
      </StepPanel>
      {index === 1 && (
        <div className="space-y-3">
          <div className="flex flex-wrap justify-center gap-2" aria-hidden>
            {Array.from({ length: 10 }, (_, dot) => (
              <span
                key={dot}
                className={cn(
                  "h-2.5 w-2.5 rounded-full transition-all duration-300",
                  dot < breaths
                    ? "bg-primary shadow-[0_0_12px_hsl(var(--primary)/0.8)]"
                    : dot === breaths
                      ? "border border-primary/60 bg-primary/25"
                      : "bg-border/50",
                )}
              />
            ))}
          </div>
          <p className="text-[11px] tabular-nums text-muted-foreground">
            {breaths} / 10 breaths
          </p>
          <div className="flex justify-center">
            <Button
              variant="ghost"
              className="rounded-full"
              disabled={breathsDone}
              onClick={() => {
                haptic(8);
                setBreaths((value) => Math.min(10, value + 1));
              }}
            >
              Count one breath
            </Button>
          </div>
        </div>
      )}
      <div className="flex justify-center">
        <PrimarySeal
          disabled={index === 1 && !breathsDone}
          onClick={() => {
            if (last) {
              clearWidgetDraft(def.id);
              clearWidgetDraft(`${def.id}:breaths`);
              emit("complete", { breaths });
            } else {
              setIndex((value) => value + 1);
            }
          }}
          label={last ? "Let it go" : index === 1 ? "Continue" : "Find the line"}
        />
      </div>
    </div>
  );
}

const COSMIC_CYCLE: readonly BreathPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 5 },
  { key: "hold", label: "Hold", seconds: 4 },
  { key: "exhale", label: "Long exhale", seconds: 8 },
];

function CosmicBreath({ emit, def, compact }: WidgetProps) {
  return (
    <div className="space-y-3">
      <p className="text-[11px] leading-relaxed text-muted-foreground">{def.description}</p>
      <BreathPacer
        seconds={def.seconds}
        compact={compact}
        pattern={COSMIC_CYCLE}
        onComplete={() => emit("complete", { seconds: def.seconds, pattern: "cosmic" })}
      />
    </div>
  );
}

function WitnessProtocol({ emit, def }: WidgetProps) {
  const [answer, setAnswer] = useWidgetDraft<string | null>(def.id, null);
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{def.description}</p>
      <SectionLabel>What do you notice?</SectionLabel>
      <div className="flex flex-wrap gap-2" role="group" aria-label="What do you notice">
        {["Breath", "Sound", "Body", "Thought", "Space", "Nothing"].map((m) => (
          <ChoiceChip key={m} active={answer === m} onClick={() => { haptic(8); setAnswer(m); }}>
            {m}
          </ChoiceChip>
        ))}
      </div>
      <div className="flex justify-end">
        <PrimarySeal
          disabled={!answer}
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { noticing: answer });
          }}
          label="Witness it"
        />
      </div>
    </div>
  );
}

function DreamManifest({ emit, def }: WidgetProps) {
  const [fragment, setFragment] = useWidgetDraft<string>(def.id, "");
  const [waking, setWaking] = useWidgetDraft<boolean>(`${def.id}:waking`, false);
  return (
    <div className="space-y-3">
      <SectionLabel>Describe the last fragment</SectionLabel>
      <TextArea value={fragment} onChange={setFragment} minHeight={96} placeholder="A face, a path, a sound…" label="Dream fragment" />
      <Button variant="ghost" className="rounded-full" onClick={() => setWaking((v) => !v)} aria-pressed={waking}>
        {waking ? "Woken" : "Stay with the dream"}
      </Button>
      <div className="flex justify-end">
        <PrimarySeal
          disabled={!fragment.trim()}
          onClick={() => {
            clearWidgetDraft(def.id);
            clearWidgetDraft(`${def.id}:waking`);
            emit("complete", { fragment: fragment.trim(), waking });
          }}
          label="Carry the fragment"
        />
      </div>
    </div>
  );
}

function TheQuiet({ emit, def, compact }: WidgetProps) {
  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="font-serif text-2xl tracking-tight text-foreground/95">The Quiet</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{def.description}</p>
      </div>
      <StepPanel className="py-4">
        <MeditationClock seconds={Math.max(120, def.seconds)} compact={compact} onComplete={() => emit("complete", { seconds: def.seconds })} />
      </StepPanel>
    </div>
  );
}

const TRATAKA_SECONDS = 120;

function Trataka({ emit, def, compact }: WidgetProps) {
  const [elapsed, setElapsed] = useWidgetDraft<number>(def.id, 0);
  const [running, setRunning] = useState<boolean>(false);
  const endAtRef = useRef<number | null>(null);
  const finishedRef = useRef<boolean>(false);
  const total = Math.max(30, def.seconds || TRATAKA_SECONDS);
  const left = Math.max(0, total - elapsed);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const endAt = endAtRef.current;
      if (endAt === null) return;
      const nextElapsed = Math.min(total, total - Math.ceil((endAt - Date.now()) / 1000));
      setElapsed(nextElapsed);
      if (nextElapsed >= total && !finishedRef.current) {
        finishedRef.current = true;
        endAtRef.current = null;
        setRunning(false);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running, total]);

  const start = () => {
    if (finishedRef.current) {
      finishedRef.current = false;
      setElapsed(0);
    }
    if (left <= 0) return;
    endAtRef.current = Date.now() + left * 1000;
    setRunning(true);
  };
  const pause = () => {
    endAtRef.current = null;
    setRunning(false);
  };
  const finish = () => {
    endAtRef.current = null;
    setRunning(false);
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearWidgetDraft(def.id);
    emit("complete", { seconds: elapsed });
  };

  return (
    <div className="space-y-3 text-center">
      <p className="text-[11px] leading-relaxed text-muted-foreground">{def.description}</p>
      <div className="flex items-center justify-center py-3">
        <div className="relative grid place-items-center">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.18),transparent_62%)] blur-2xl"
          />
          <TimerRing
            progress={elapsed / total}
            size={compact ? 152 : 176}
            label=""
          />
          <div
            aria-hidden
            className="absolute grid h-24 w-24 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.45),transparent_65%)]"
          >
            <motion.span
              className="h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_22px_hsl(var(--primary)/0.85)]"
              animate={running ? { scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] } : undefined}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </div>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-border/25"
        role="progressbar"
        aria-label="Gaze progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round((elapsed / total) * 100)}
      >
        <div
          className="h-full rounded-full transition-all duration-500 motion-reduce:transition-none"
          style={{
            width: `${(elapsed / total) * 100}%`,
            background: "linear-gradient(90deg, hsl(var(--primary)/0.45), hsl(var(--primary)/0.9))",
            boxShadow: "0 0 12px hsl(var(--primary)/0.45)",
          }}
        />
      </div>
      <p className="text-[11px] tabular-nums text-muted-foreground">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} remaining
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="ghost" onClick={() => (running ? pause() : start())} className="rounded-full">
          {running ? "Pause" : elapsed ? "Resume" : "Begin gaze"}
        </Button>
        <PrimarySeal onClick={finish} label={elapsed >= total ? "Complete" : "Finish early"} />
      </div>
    </div>
  );
}

function InnerChildDialogue({ emit, def }: WidgetProps) {
  const [draft, setDraft] = useWidgetDraft<{ younger: string; adult: string }>(def.id, { younger: "", adult: "" });
  const { younger, adult } = draft;
  const setYounger = (value: string) => setDraft((prev) => ({ ...prev, younger: value }));
  const setAdult = (value: string) => setDraft((prev) => ({ ...prev, adult: value }));
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 rounded-3xl border border-sky-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(125,211,252,0.10),transparent_70%)] p-3">
          <SectionLabel>The younger voice</SectionLabel>
          <TextArea value={younger} onChange={setYounger} minHeight={120} placeholder="What does the younger one say?" label="Younger" />
        </div>
        <div className="space-y-1.5 rounded-3xl border border-emerald-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(52,211,153,0.10),transparent_70%)] p-3">
          <SectionLabel>The adult voice</SectionLabel>
          <TextArea value={adult} onChange={setAdult} minHeight={120} placeholder="What does the adult say back?" label="Adult" />
        </div>
      </div>
      <div className="flex justify-end">
        <PrimarySeal
          disabled={!younger.trim() && !adult.trim()}
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { younger: younger.trim(), adult: adult.trim() });
          }}
          label="Hold both"
        />
      </div>
    </div>
  );
}

export function WidgetImplRenderer({ def, emit, compact, events }: WidgetProps) {
  const Impl = WIDGET_REGISTRY[def.id];
  if (!Impl) return null;
  return <Impl def={def} emit={emit} compact={compact} events={events} />;
}
export const WIDGET_REGISTRY: Record<string, WidgetImpl> = {
  ...GENERATED,
  cosmic_breath: CosmicBreath,
  witness_protocol: WitnessProtocol,
  dream_manifest: DreamManifest,
  the_quiet: TheQuiet,
  trataka: Trataka,
  inner_child_dialogue: InnerChildDialogue,
  safety_gate: SafetyGate,
  mood_wheel: MoodWheel,
  intention_setter: IntentionSetter,
  breath_orb: BreathOrb,
  meditation_timer: MeditationTimer,
  body_scan: BodyScan,
  emotion_wheel: EmotionWheel,
  intensity_slider: IntensitySlider,
  free_write: FreeWrite,
  prompt_write: PromptWrite,
  voice_note: VoiceNote,
  self_inquiry: SelfInquiry,
  jap_counter: JapCounter,
  gratitude_list: GratitudeList,
  micro_act: MicroAct,
  if_then_plan: IfThenPlan,
  insight_card: InsightCard,
  seal_ritual: SealRitual,
  session_summary: SessionSummary,
  mood_delta: MoodDelta,
  ambient_picker: AmbientPicker,
  ambient_mixer: AmbientMixer,
  scripture_reader: ScriptureReader,
  yoga_nidra: YogaNidra,
  line_hold: LineHold,
  pause_exit: PauseExit,
  share_card: ShareCard,
  practice_prescription: PracticePrescription,
  ...BESPOKE_WIDGETS,
};
