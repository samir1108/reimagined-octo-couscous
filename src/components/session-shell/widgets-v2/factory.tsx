/**
 * Generic renderer factory for the v2 catalog.
 *
 * Most widgets differ by config, not by code: an option list, a scale, a
 * checklist, a timer, a voice note. This module turns each config into a
 * stable component via `buildRenderer` — one registry entry per widget id,
 * zero copy-paste. Widgets that deserve bespoke craft stay bespoke in
 * implementations.tsx.
 */

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/design-system";
import { PrimarySeal, TextArea, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import {
  capabilitiesFor,
  estimatePulseFromMic,
  type HardwareNeed,
} from "@/lib/session-shell/widgets-v2/hardware";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import {
  BodyMapSVG,
  ChipRow,
  CounterPad,
  MeditationClock,
  OptionGrid,
  SectionLabel,
  ScaleRow,
  MultiLine,
  WaveformMeter,
  useRecordedVoice,
} from "./primitives";
import { useWidgetDraft } from "./useWidgetDraft";

export type WidgetImpl = (props: WidgetProps) => JSX.Element;

export type RendererName =
  | "scale"
  | "select"
  | "multi"
  | "write"
  | "timer"
  | "counter"
  | "body-map"
  | "ritual"
  | "gallery"
  | "signal"
  | "voice"
  | "music"
  | "plan"
  | "insight"
  | "summary"
  | "meta"
  | "checklist";

export interface ScaleConfig {
  renderer: "scale";
  min?: number;
  max?: number;
  low?: string;
  high?: string;
  payloadKey?: string;
  label?: string;
  suffix?: string;
  /** "taps" (buttons) or "dial" (slider) */
  skin?: "taps" | "dial";
}

export interface SelectConfig {
  renderer: "select";
  options: { id: string; label: string; detail?: string }[];
  columns?: 2 | 3;
  payloadKey?: string;
  label?: string;
  note?: string;
  /** "cards" (default grid) or "chips" (pill row) */
  skin?: "cards" | "chips";
}

export interface MultiConfig {
  renderer: "multi";
  placeholders: string[];
  payloadKey?: string;
  minFilled?: number;
  label?: string;
  /** "lines" (textareas) or "cards" (outlined boxes) */
  skin?: "lines" | "cards";
}

export interface WriteConfig {
  renderer: "write";
  placeholder?: string;
  label?: string;
  minHeight?: number;
  payloadKey?: string;
  allowEmpty?: boolean;
  sealLabel?: string;
  note?: string;
  /** "journal" | "letter" | "telegram" | "poem" | "card" */
  skin?: "journal" | "letter" | "telegram" | "poem" | "card";
}

export interface TimerConfig {
  renderer: "timer";
  mode?: "clock" | "countdown";
  label?: string;
  note?: string;
  /** "ring" (default) | "candle" | "tide" | "horizon" */
  skin?: "ring" | "candle" | "tide" | "horizon";
}

export interface CounterConfig {
  renderer: "counter";
  target?: number;
  label?: string;
  note?: string;
  /** "mala" (default) | "bead" | "stack" */
  skin?: "mala" | "bead" | "stack";
}

export interface BodyMapConfig {
  renderer: "body-map";
  regions?: string[];
  payloadKey?: string;
  intensity?: boolean;
  label?: string;
  note?: string;
  /** "silhouette" (default) | "heatmap" */
  skin?: "silhouette" | "heatmap";
}

export interface RitualConfig {
  renderer: "ritual";
  steps: string[];
  stepCues?: string[];
  payloadKey?: string;
  /** "stepper" (default) | "timeline" */
  skin?: "stepper" | "timeline";
}

export interface GalleryConfig {
  renderer: "gallery";
  options: { id: string; label: string; detail?: string }[];
  freeText?: { placeholder?: string; label?: string; payloadKey?: string };
  payloadKey?: string;
  columns?: 2 | 3;
  note?: string;
  /** "cards" (default) | "deck" | "grid" */
  skin?: "cards" | "deck" | "grid";
}

export interface SignalConfig {
  renderer: "signal";
  kind: "pulse" | "hrv" | "breath-rate" | "voice-calm" | "sleep" | "screen-time" | "trace";
  needs: HardwareNeed[];
  label?: string;
  /** "gauge" (default) | "meter" */
  skin?: "gauge" | "meter";
}

export interface VoiceConfig {
  renderer: "voice";
  label?: string;
  minSeconds?: number;
  /** "recorder" (default) | "waveform" */
  skin?: "recorder" | "waveform";
}

export interface MusicConfig {
  renderer: "music";
  options: { id: string; label: string; detail?: string }[];
  payloadKey?: string;
  note?: string;
  /** "cards" (default) or "waves" (chips + waveform) */
  skin?: "cards" | "waves";
}

export interface PlanConfig {
  renderer: "plan";
  rungs: string[];
  payloadKey?: string;
  label?: string;
  note?: string;
  /** "cards" (default) or "ladder" (numbered rungs) */
  skin?: "cards" | "ladder";
}

export interface InsightConfig {
  renderer: "insight";
  label?: string;
  placeholder?: string;
  payloadKey?: string;
  note?: string;
  /** "card" (default) | "quote" */
  skin?: "card" | "quote";
}

export interface SummaryConfig {
  renderer: "summary";
  label?: string;
  note?: string;
  /** "card" (default) | "dashboard" */
  skin?: "card" | "dashboard";
}

export interface MetaConfig {
  renderer: "meta";
  options: { id: string; label: string; detail?: string }[];
  payloadKey?: string;
  label?: string;
  note?: string;
  columns?: 2 | 3;
  /** "cards" (default) | "chips" */
  skin?: "cards" | "chips";
}

export interface ChecklistConfig {
  renderer: "checklist";
  items: string[];
  required?: number[];
  payloadKey?: string;
  label?: string;
  note?: string;
  /** "list" (default) | "grid" */
  skin?: "list" | "grid";
}

export interface SafetyConfig {
  renderer: "safety";
  note?: string;
  label?: string;
}

export interface BreathConfig {
  renderer: "breath";
  note?: string;
  label?: string;
  skin?: string;
}

export interface WheelConfig {
  renderer: "wheel";
  note?: string;
  label?: string;
}

export type WidgetFactorySpec =
  | ScaleConfig
  | SelectConfig
  | MultiConfig
  | WriteConfig
  | TimerConfig
  | CounterConfig
  | BodyMapConfig
  | RitualConfig
  | GalleryConfig
  | SignalConfig
  | VoiceConfig
  | MusicConfig
  | PlanConfig
  | InsightConfig
  | SummaryConfig
  | MetaConfig
  | ChecklistConfig
  | SafetyConfig
  | BreathConfig
  | WheelConfig;

function sealButton(onSeal: () => void, disabled: boolean, label: string) {
  return (
    <div className="flex justify-end">
      <PrimarySeal onClick={onSeal} disabled={disabled} label={label} />
    </div>
  );
}

function ScaleRenderer({ emit, compact, config, def }: WidgetProps & { config: ScaleConfig }) {
  const [value, setValue] = useWidgetDraft<number | null>(def.id, null);
  const min = config.min ?? 0;
  const max = config.max ?? 10;
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "How much is true?"}</SectionLabel>
      {config.skin === "dial" ? (
        <div className="relative space-y-3 overflow-hidden rounded-3xl border border-border/35 bg-[linear-gradient(180deg,hsl(var(--primary)/0.08),transparent_70%)] px-4 py-5">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-24 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.22),transparent_70%)] blur-2xl"
          />
          <div className="relative flex items-end justify-center gap-2">
            <p className="font-display text-5xl font-light leading-none tabular-nums tracking-tight text-primary drop-shadow-[0_0_24px_hsl(var(--primary)/0.35)]">
              {value === null ? "—" : value}
            </p>
            <span className="pb-1.5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">/ {max}</span>
          </div>
          <div className="relative flex justify-between px-1" aria-hidden>
            {Array.from({ length: max - min + 1 }, (_, tick) => tick + min).map((tick) => {
              const active = value !== null && tick <= value;
              return (
                <span
                  key={tick}
                  className={cn(
                    "w-[3px] rounded-full transition-all duration-300",
                    active ? "bg-primary/70" : "bg-border/50",
                    tick % 5 === 0 ? "h-3" : "h-1.5",
                  )}
                />
              );
            })}
          </div>
          <input
            type="range"
            min={min}
            max={max}
            step={1}
            value={value ?? min}
            aria-label={config.label ?? "Scale value"}
            onChange={(event) => setValue(Number(event.target.value))}
            className="relative w-full cursor-pointer accent-primary"
          />
          <div className="relative flex justify-between text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            <span>{config.low ?? "low"}</span>
            <span>{config.high ?? "high"}</span>
          </div>
        </div>
      ) : (
        <ScaleRow
          value={value}
          onChange={setValue}
          min={min}
          max={max}
          low={config.low}
          high={config.high}
        />
      )}
      <p className="text-[11px] leading-relaxed text-muted-foreground">{def.description}</p>
      {sealButton(
        () => {
          clearWidgetDraft(def.id);
          emit("complete", { [config.payloadKey ?? "value"]: value });
        },
        value === null,
        "Mark it",
      )}
    </div>
  );
}

function SelectRenderer({ emit, config, def }: WidgetProps & { config: SelectConfig }) {
  const options = config.options ?? [{ id: "a", label: "A" }, { id: "b", label: "B" }];
  const [picked, setPicked] = useWidgetDraft<string | null>(def.id, null);
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "What is true?"}</SectionLabel>
      {config.skin === "chips" ? (
        <ChipRow options={options} value={picked} onChange={setPicked} ariaLabel={config.label ?? "Choose"} />
      ) : (
        <OptionGrid options={options} value={picked} onChange={setPicked} columns={config.columns ?? 2} />
      )}
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      {sealButton(
        () => {
          clearWidgetDraft(def.id);
          emit("complete", { [config.payloadKey ?? "choice"]: picked });
        },
        !picked,
        "Seal it",
      )}
    </div>
  );
}

function MultiRenderer({ emit, config, def }: WidgetProps & { config: MultiConfig }) {
  const [items, setItems] = useWidgetDraft<string[]>(def.id, (config.placeholders ?? ["", "", ""]).map(() => ""));
  const filled = items.filter((item) => item.trim()).length;
  const cards = config.skin === "cards";
  const placeholders = config.placeholders ?? ["", "", ""];
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "One line each"}</SectionLabel>
      {cards ? (
        <div className="space-y-2">
          {placeholders.map((placeholder, index) => (
            <div key={index} className="rounded-2xl border border-border/35 bg-card/40 p-3">
              <p className="mb-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">Line {index + 1}</p>
              <textarea
                value={items[index] ?? ""}
                onChange={(event) => setItems((prev) => prev.map((item, i) => (i === index ? event.target.value : item)))}
                placeholder={placeholder}
                rows={2}
                className="w-full resize-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
              />
            </div>
          ))}
        </div>
      ) : (
        <MultiLine items={items} onChange={setItems} placeholders={placeholders} />
      )}
      {sealButton(
        () => {
          clearWidgetDraft(def.id);
          emit("complete", { [config.payloadKey ?? "items"]: items });
        },
        filled < (config.minFilled ?? 1),
        "Keep these",
      )}
    </div>
  );
}

const WRITE_SKINS: Record<string, { wrap: string; label?: string }> = {
  journal: {
    wrap: "relative overflow-hidden rounded-3xl border border-amber-200/15 bg-[linear-gradient(180deg,rgba(251,191,36,0.08),rgba(251,191,36,0.015))] p-4 font-serif shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_24px_60px_-40px_rgba(251,191,36,0.55)]",
    label: "Journal page",
  },
  letter: {
    wrap: "relative overflow-hidden rounded-3xl border border-rose-200/15 bg-[linear-gradient(180deg,rgba(254,205,211,0.09),rgba(254,205,211,0.015))] p-5 font-serif shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_24px_60px_-40px_rgba(244,114,182,0.55)]",
    label: "Letter",
  },
  telegram: {
    wrap: "relative overflow-hidden rounded-2xl border border-emerald-200/15 bg-[linear-gradient(180deg,rgba(52,211,153,0.08),rgba(52,211,153,0.015))] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_50px_-38px_rgba(52,211,153,0.5)]",
    label: "Note",
  },
  poem: {
    wrap: "relative overflow-hidden rounded-3xl border border-sky-200/15 bg-[radial-gradient(circle_at_50%_0%,rgba(125,211,252,0.12),transparent_70%)] p-6 text-center font-serif shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_24px_60px_-40px_rgba(125,211,252,0.5)]",
    label: "Poem",
  },
  card: {
    wrap: "relative overflow-hidden rounded-3xl border border-border/35 bg-card/40 p-3 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.04)]",
    label: undefined,
  },
};

function WriteRenderer({ emit, compact, config, def }: WidgetProps & { config: WriteConfig }) {
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const skin = WRITE_SKINS[config.skin ?? "card"] ?? WRITE_SKINS.card;
  return (
    <div className="space-y-2">
      <div className={cn("space-y-2", skin.wrap)}>
        {skin.label && (
          <p className="text-[9px] uppercase tracking-[0.24em] text-muted-foreground/70">{skin.label}</p>
        )}
        <TextArea
          value={text}
          onChange={setText}
          placeholder={config.placeholder ?? "Write what is true, without editing."}
          minHeight={config.minHeight ?? 120}
          label={config.label ?? "Response"}
        />
      </div>
      {config.note && <p className="text-[11px] leading-relaxed text-muted-foreground">{config.note}</p>}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] tabular-nums text-muted-foreground">
          {words} {words === 1 ? "word" : "words"} · saved automatically
        </span>
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { [config.payloadKey ?? "text"]: text.trim() });
          }}
          disabled={!config.allowEmpty && !text.trim()}
          label={config.sealLabel ?? "Keep this"}
        />
      </div>
    </div>
  );
}

function TimerRenderer({ emit, compact, config, def }: WidgetProps & { config: TimerConfig }) {
  const skin = config.skin ?? "ring";
  const accent =
    skin === "candle" ? "text-amber-300" : skin === "tide" ? "text-sky-300" : skin === "horizon" ? "text-rose-300" : "text-primary";
  return (
    <div className="space-y-3">
      {config.note && <p className="text-[12px] leading-relaxed text-muted-foreground">{config.note}</p>}
      <div
        className={cn(
          "relative overflow-hidden rounded-3xl border border-border/35 p-3 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.04)]",
          skin === "candle" && "border-amber-200/15 bg-[radial-gradient(circle_at_50%_0%,rgba(251,191,36,0.12),transparent_70%)]",
          skin === "tide" && "border-sky-200/15 bg-[radial-gradient(circle_at_50%_0%,rgba(56,189,248,0.12),transparent_70%)]",
          skin === "horizon" && "border-rose-200/15 bg-[radial-gradient(circle_at_50%_0%,rgba(244,114,182,0.12),transparent_70%)]",
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-10 top-0 h-28 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.16),transparent_70%)] blur-2xl"
        />
        <div className="relative">
          <MeditationClock seconds={Math.max(60, def.seconds)} compact={compact} onComplete={() => emit("complete", { seconds: def.seconds })} />
        </div>
      </div>
      {skin !== "ring" && (
        <p className={cn("text-center text-[10px] uppercase tracking-[0.24em]", accent)}>{skin}</p>
      )}
    </div>
  );
}

function CounterRenderer({ emit, config }: WidgetProps & { config: CounterConfig }) {
  const skin = config.skin ?? "mala";
  if (skin === "bead") {
    return (
      <div className="space-y-3">
        {config.note && <p className="text-[12px] text-muted-foreground">{config.note}</p>}
        <CounterPad target={config.target ?? 108} label={config.label ?? "count"} onComplete={(count) => emit("complete", { count })} />
        <p className="text-center text-[10px] uppercase tracking-[0.24em] text-muted-foreground">bead by bead</p>
      </div>
    );
  }
  if (skin === "stack") {
    return (
      <div className="space-y-3">
        {config.note && <p className="text-[12px] text-muted-foreground">{config.note}</p>}
        <CounterPad target={config.target ?? 108} label={config.label ?? "count"} onComplete={(count) => emit("complete", { count })} />
        <p className="text-center text-[10px] uppercase tracking-[0.24em] text-muted-foreground">stack the count</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {config.note && <p className="text-[12px] text-muted-foreground">{config.note}</p>}
      <CounterPad target={config.target ?? 108} label={config.label ?? "count"} onComplete={(count) => emit("complete", { count })} />
    </div>
  );
}

const DEFAULT_REGIONS = ["crown", "face", "neck", "chest", "belly", "hands", "legs", "feet"];

function BodyMapRenderer({ emit, config, def }: WidgetProps & { config: BodyMapConfig }) {
  const regions = config.regions ?? DEFAULT_REGIONS;
  const [draft, setDraft] = useWidgetDraft<{
    region: string | null;
    note: string;
    intensity: number | null;
  }>(def.id, { region: null, note: "", intensity: null });
  const { region, note, intensity } = draft;
  const setRegion = (value: string) => setDraft((prev) => ({ ...prev, region: value }));
  const setNote = (value: string) => setDraft((prev) => ({ ...prev, note: value }));
  const setIntensity = (value: number) => setDraft((prev) => ({ ...prev, intensity: value }));
  const ready = region !== null && (!config.intensity || intensity !== null);
  if (config.skin === "heatmap") {
    return (
      <div className="space-y-3">
        <SectionLabel>{config.label ?? "Where does it live?"}</SectionLabel>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label={config.label ?? "Regions"}>
          {regions.map((item) => {
            const on = region === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setRegion(item)}
                aria-pressed={on}
                className={cn(
                  "relative overflow-hidden rounded-2xl border px-2 py-3 text-[11px] capitalize transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  on
                    ? "border-primary/60 bg-primary/20 text-primary shadow-[0_0_20px_-6px_hsl(var(--primary)/0.8)]"
                    : "border-border/35 bg-card/25 text-foreground/75 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
                )}
              >
                {on && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,hsl(var(--primary)/0.35),transparent_70%)]"
                  />
                )}
                <span className="relative">{item}</span>
              </button>
            );
          })}
        </div>
        {config.intensity && (
          <>
            <SectionLabel>How much?</SectionLabel>
            <ScaleRow value={intensity} onChange={setIntensity} low="quiet" high="loud" />
          </>
        )}
        <TextField value={note} onChange={setNote} placeholder="A note about the region (optional)" label="Region note" />
        {sealButton(
          () => {
            clearWidgetDraft(def.id);
            emit("complete", {
              [config.payloadKey ?? "region"]: region,
              note: note.trim(),
              ...(config.intensity ? { intensity } : {}),
            });
          },
          !ready,
          "Seal the map",
        )}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "Where does it live?"}</SectionLabel>
      <BodyMapSVG regions={regions} value={region} onChange={setRegion} />
      {config.intensity && (
        <>
          <SectionLabel>How much?</SectionLabel>
          <ScaleRow value={intensity} onChange={setIntensity} low="quiet" high="loud" />
        </>
      )}
      <TextField value={note} onChange={setNote} placeholder="A note about the region (optional)" label="Region note" />
      {sealButton(
        () => {
          clearWidgetDraft(def.id);
          emit("complete", {
            [config.payloadKey ?? "region"]: region,
            note: note.trim(),
            ...(config.intensity ? { intensity } : {}),
          });
        },
        !ready,
        "Seal the map",
      )}
    </div>
  );
}

function RitualRenderer({ emit, def, config }: WidgetProps & { config: RitualConfig }) {
  const steps = config.steps ?? ["Begin", "Rest", "Seal"];
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const step = steps[index];
  const last = index === steps.length - 1;
  if (config.skin === "timeline") {
    return (
      <div className="space-y-3">
        <SectionLabel>Step {index + 1} of {steps.length}</SectionLabel>
        <ol className="space-y-2" aria-label="Ritual steps">
          {steps.map((s, i) => {
            const done = i < index;
            const current = i === index;
            return (
              <li
                key={s}
                className={cn(
                  "flex items-start gap-3 rounded-2xl border px-3 py-2.5 text-left text-sm transition",
                  current ? "border-primary/50 bg-primary/10" : done ? "border-emerald-400/30 bg-emerald-400/5" : "border-border/35 text-foreground/70",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-5 w-5 place-items-center rounded-full border text-[10px] tabular-nums transition-all",
                    current
                      ? "border-primary/60 text-primary shadow-[0_0_12px_-2px_hsl(var(--primary)/0.85)]"
                      : done
                        ? "border-emerald-400/60 text-emerald-300"
                        : "border-border/50 text-muted-foreground",
                  )}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className="flex-1">
                  <span className={cn("block transition-colors", current ? "text-foreground" : "text-foreground/90")}>{s}</span>
                  {config.stepCues?.[i] && <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground">{config.stepCues[i]}</span>}
                </span>
              </li>
            );
          })}
        </ol>
        <div className="flex justify-center">
          <PrimarySeal
            onClick={() => {
              if (last) {
                clearWidgetDraft(def.id);
                emit("complete", { [config.payloadKey ?? "steps"]: steps.length });
              } else {
                setIndex((value) => value + 1);
              }
            }}
            label={last ? "Seal" : "Continue"}
          />
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-4 text-center">
      <SectionLabel>Step {index + 1} of {steps.length}</SectionLabel>
      <div className="flex items-center justify-center gap-1.5" aria-hidden>
        {steps.map((_, dot) => (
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
      <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5">
        <p className="relative font-display text-xl tracking-tight text-foreground">{step}</p>
        {config.stepCues?.[index] && (
          <p className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground">{config.stepCues[index]}</p>
        )}
      </div>
      <div className="flex justify-center">
        <PrimarySeal
          onClick={() => {
            if (last) {
              clearWidgetDraft(def.id);
              emit("complete", { [config.payloadKey ?? "steps"]: steps.length });
            } else {
              setIndex((value) => value + 1);
            }
          }}
          label={last ? "Seal" : "Continue"}
        />
      </div>
    </div>
  );
}

function GalleryRenderer({ emit, config, def }: WidgetProps & { config: GalleryConfig }) {
  const [draft, setDraft] = useWidgetDraft<{ picked: string | null; freeLine: string }>(def.id, {
    picked: null,
    freeLine: "",
  });
  const { picked, freeLine } = draft;
  const setPicked = (value: string) => setDraft((prev) => ({ ...prev, picked: value }));
  const setFreeLine = (value: string) => setDraft((prev) => ({ ...prev, freeLine: value }));
  const options = config.options ?? [{ id: "a", label: "A" }, { id: "b", label: "B" }];
  return (
    <div className="space-y-3">
      <SectionLabel>{config.note ?? "Choose the pattern"}</SectionLabel>
      {config.skin === "deck" ? (
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={config.note ?? "Choose the pattern"}>
          {options.map((option) => {
            const on = picked === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setPicked(option.id)}
                aria-pressed={on}
                className={cn(
                  "group relative min-w-[120px] shrink-0 overflow-hidden rounded-2xl border px-3 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  on
                    ? "border-primary/55 bg-primary/[0.1] shadow-[0_14px_34px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35 hover:bg-card/40",
                )}
              >
                <span className="block text-sm text-foreground/90">{option.label}</span>
                {option.detail && <span className="mt-0.5 block text-[11px] text-muted-foreground">{option.detail}</span>}
              </button>
            );
          })}
        </div>
      ) : (
        <OptionGrid options={options} value={picked} onChange={setPicked} columns={config.skin === "grid" ? 3 : (config.columns ?? 2)} />
      )}
      {config.freeText && (
        <TextField
          value={freeLine}
          onChange={setFreeLine}
          placeholder={config.freeText.placeholder ?? "One line of your own"}
          label={config.freeText.label ?? "A line"}
        />
      )}
      {sealButton(
        () => {
          clearWidgetDraft(def.id);
          emit("complete", {
            [config.payloadKey ?? "choice"]: picked,
            ...(config.freeText ? { free: freeLine.trim() } : {}),
          });
        },
        !picked,
        "Seal it",
      )}
    </div>
  );
}

function EvidenceLine({ text }: { text: string }) {
  return <p className="rounded-xl border border-border/35 px-3 py-2 text-[12px] leading-relaxed text-muted-foreground">{text}</p>;
}

function SignalRenderer({ emit, config, def }: WidgetProps & { config: SignalConfig }) {
  const needs = useMemo(() => config.needs ?? [], [config.needs]);
  const states = useMemo(() => capabilitiesFor(needs), [needs]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    if (config.kind === "sleep" && needs.includes("wearable") && states.every((s) => !s.available)) {
      setResult("No strap connected. Record tonight's rest by hand below.");
    }
  }, [config.kind, needs, states]);

  const use = async () => {
    setBusy(true);
    setResult(null);
    if (config.kind === "pulse" || config.kind === "breath-rate") {
      const peak = await estimatePulseFromMic(6);
      setResult(peak === null ? "Could not read the mic. Mark the pulse by hand." : `Mic amplitude: ${Math.round(peak)}. A rough cue, not a verdict.`);
    } else if (config.kind === "screen-time" || config.kind === "trace" || config.kind === "voice-calm") {
      setResult("Not connected here. Read the body by hand.");
    } else if (config.kind === "hrv") {
      setResult("No heart-rate sensor connected. Note your resting pulse by hand.");
    } else if (config.kind === "sleep") {
      setResult("No sleep import available. Jot last night's rest by hand.");
    }
    setBusy(false);
  };

  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "What the body already knows"}</SectionLabel>
      {states.map((state) => (
        <EvidenceLine key={state.need} text={state.available ? `${state.need}: available` : `${state.need}: not available — ${state.fallback}`} />
      ))}
      {config.skin === "meter" && (
        <div className="h-2 overflow-hidden rounded-full bg-border/30" role="meter" aria-label="Signal strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={result ? 60 : 15}>
          <div className="h-full rounded-full bg-primary/60 transition-all" style={{ width: result ? "60%" : "15%" }} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" onClick={() => void use()} disabled={busy} className="rounded-full">
          {busy ? "Reading…" : "Try to read it"}
        </Button>
        {result && <p className="text-[12px] text-muted-foreground">{result}</p>}
      </div>
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { kind: config.kind, needs })} label="Mark it" />
      </div>
    </div>
  );
}

function VoiceRenderer({ emit, config, def }: WidgetProps & { config: VoiceConfig }) {
  const { recording, seconds, error, start, stop } = useRecordedVoice();
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  const waveform = config.skin === "waveform";
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={() => (recording ? stop() : void start())} className="rounded-full">
          {recording ? "Stop recording" : "Record a note"}
        </Button>
        <WaveformMeter active={recording} bars={waveform ? 22 : 14} />
        <span className="text-[11px] tabular-nums text-muted-foreground">
          {recording ? `${seconds}s` : seconds ? `${seconds}s recorded` : (config.label ?? "or write it below")}
        </span>
      </div>
      {error && <p className="text-[11px] text-muted-foreground">{error}</p>}
      <TextArea value={text} onChange={setText} minHeight={88} placeholder="If speaking is not available, write it." label="Written note" />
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

function MusicRenderer({ emit, config, def }: WidgetProps & { config: MusicConfig }) {
  const options = config.options ?? [{ id: "a", label: "A" }, { id: "b", label: "B" }];
  const [picked, setPicked] = useWidgetDraft<string | null>(def.id, null);
  if (config.skin === "waves") {
    return (
      <div className="space-y-3">
        <SectionLabel>Choose a layer</SectionLabel>
        <WaveformMeter active={Boolean(picked)} bars={22} />
        <ChipRow options={options} value={picked} onChange={setPicked} ariaLabel="Choose a layer" />
        {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
        <div className="flex justify-end">
          <PrimarySeal
            onClick={() => {
              clearWidgetDraft(def.id);
              emit("complete", { [config.payloadKey ?? "layer"]: picked });
            }}
            disabled={!picked}
            label="Let it play"
          />
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <SectionLabel>Choose a layer</SectionLabel>
      <OptionGrid options={options} value={picked} onChange={setPicked} />
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { [config.payloadKey ?? "layer"]: picked });
          }}
          disabled={!picked}
          label="Let it play"
        />
      </div>
    </div>
  );
}

function PlanRenderer({ emit, config, def }: WidgetProps & { config: PlanConfig }) {
  const rungs = config.rungs ?? ["First", "Then", "Finally"];
  const [checked, setChecked] = useWidgetDraft<string[]>(def.id, []);
  const toggle = (id: string) => setChecked((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "Pick the rung"}</SectionLabel>
      <div className="space-y-2">
        {rungs.map((rung, index) => {
          const id = rung;
          const on = checked.includes(id);
          const ladder = config.skin === "ladder";
          return (
            <button
              key={rung}
              type="button"
              onClick={() => toggle(id)}
              aria-pressed={on}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left text-sm transition",
                ladder ? "justify-between" : "items-start",
                on ? "border-primary/45 bg-primary/10 text-foreground" : "border-border/35 text-foreground/80",
              )}
            >
              <span className="flex items-center gap-2">
                {ladder ? (
                  <span className={cn("grid h-7 w-7 place-items-center rounded-full border text-[11px] tabular-nums", on ? "border-primary/60 bg-primary/15 text-primary" : "border-border/50 text-muted-foreground")}>
                    {index + 1}
                  </span>
                ) : (
                  <span className={cn("mt-0.5 grid h-4 w-4 place-items-center rounded border text-[10px]", on ? "border-primary/60 text-primary" : "border-border/50")}>
                    {on ? "✓" : ""}
                  </span>
                )}
                <span className="text-[13px]">{rung}</span>
              </span>
              {ladder && <span className={cn("text-[10px] uppercase tracking-[0.16em]", on ? "text-primary" : "text-muted-foreground/70")}>{on ? "sealed" : "not yet"}</span>}
            </button>
          );
        })}
      </div>
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { [config.payloadKey ?? "rungs"]: checked });
          }}
          disabled={checked.length === 0}
          label="Carry this"
        />
      </div>
    </div>
  );
}

function InsightRenderer({ emit, config, def }: WidgetProps & { config: InsightConfig }) {
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  if (config.skin === "quote") {
    return (
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/35 bg-card/40 p-5 text-center">
          <p className="font-serif text-lg leading-relaxed text-foreground/90">{config.label ?? "One honest line"}</p>
        </div>
        <TextArea value={text} onChange={setText} minHeight={88} placeholder={config.placeholder ?? "Name the one line you do not want to lose."} label="The line" />
        {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
        <div className="flex justify-end">
          <PrimarySeal
            onClick={() => {
              clearWidgetDraft(def.id);
              emit("complete", { [config.payloadKey ?? "insight"]: text.trim() });
            }}
            disabled={!text.trim()}
            label="Seal the line"
          />
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "One honest line"}</SectionLabel>
      <TextArea value={text} onChange={setText} minHeight={88} placeholder={config.placeholder ?? "Name the one line you do not want to lose."} label="The line" />
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { [config.payloadKey ?? "insight"]: text.trim() });
          }}
          disabled={!text.trim()}
          label="Seal the line"
        />
      </div>
    </div>
  );
}

function SummaryRenderer({ emit, events = [], config }: WidgetProps & { config: SummaryConfig }) {
  const steps = new Set(events.filter((e) => e.type === "complete").map((e) => e.widgetId));
  const insights = events.filter((e) => e.type === "complete" && e.payload && typeof e.payload.text === "string").length;
  const skipped = new Set(events.filter((e) => e.type === "skip").map((e) => e.widgetId)).size;
  const minutes = events.length ? Math.max(1, Math.round(((Math.max(...events.map((e) => e.at)) - Math.min(...events.map((e) => e.at))) / 1000) / 60)) : 0;
  const dashboard = config.skin === "dashboard";
  return (
    <div className="space-y-3">
      <div className={cn("grid gap-2 text-center", dashboard ? "grid-cols-4" : "grid-cols-3")}>
        {[
          ["Steps", String(steps.size)],
          ["Minutes", String(minutes)],
          ["Insights", String(insights)],
          ...(dashboard ? [["Skipped", String(skipped)]] : []),
        ].map(([label, value]) => (
          <div
            key={label}
            className="relative overflow-hidden rounded-2xl border border-border/35 bg-card/30 px-2 py-3 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.04)]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-3 top-0 h-10 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.16),transparent_70%)] blur-lg"
            />
            <p className="relative font-display text-xl font-light tabular-nums tracking-tight text-foreground/95">{value}</p>
            <p className="relative text-[9px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <p className="text-[12px] leading-relaxed text-muted-foreground">{config.note ?? "The sitting, in plain language. Carry one line out."}</p>
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { steps: steps.size, insights, skipped, minutes })} label="Close the sitting" />
      </div>
    </div>
  );
}

function MetaRenderer({ emit, config, def }: WidgetProps & { config: MetaConfig }) {
  const options = config.options ?? [{ id: "a", label: "A" }, { id: "b", label: "B" }];
  const [picked, setPicked] = useWidgetDraft<string | null>(def.id, null);
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "Shape the sitting"}</SectionLabel>
      {config.skin === "chips" ? (
        <ChipRow options={options} value={picked} onChange={setPicked} ariaLabel={config.label ?? "Shape the sitting"} />
      ) : (
        <OptionGrid options={options} value={picked} onChange={setPicked} columns={config.columns ?? 2} />
      )}
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            clearWidgetDraft(def.id);
            emit("complete", { [config.payloadKey ?? "choice"]: picked });
          }}
          disabled={!picked}
          label="Keep it"
        />
      </div>
    </div>
  );
}

function ChecklistRenderer({ emit, config, def }: WidgetProps & { config: ChecklistConfig }) {
  const [checks, setChecks] = useWidgetDraft<Record<string, boolean>>(def.id, {});
  const items = config.items ?? ["Step one", "Step two", "Step three"];
  const required = (config.required ?? [0]).map((index) => items[index]);
  const ready = required.every((item) => checks[item]);
  const grid = config.skin === "grid";
  return (
    <div className="space-y-2">
      {config.note && <p className="text-[12px] text-muted-foreground">{config.note}</p>}
      <div className={cn(grid ? "grid grid-cols-2 gap-2" : "space-y-2")}>
        {items.map((item) => {
          const on = Boolean(checks[item]);
          return (
            <button
              key={item}
              type="button"
              onClick={() => setChecks((prev) => ({ ...prev, [item]: !prev[item] }))}
              aria-pressed={on}
              className={cn(
                "group flex w-full items-start gap-3 rounded-2xl border px-3 py-2.5 text-left text-[13px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.99]",
                on
                  ? "border-primary/45 bg-primary/[0.08] text-foreground shadow-[inset_0_1px_0_hsl(var(--foreground)/0.04),0_12px_30px_-24px_hsl(var(--primary)/0.9)]"
                  : "border-border/35 bg-card/20 text-foreground/80 hover:-translate-y-px hover:border-primary/30 hover:text-foreground",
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
              <span className="flex-1 leading-relaxed">{item}</span>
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

/** Build a stable component from a config spec once. */
export function buildRenderer(config: WidgetFactorySpec) {
  switch (config.renderer) {
    case "scale":
      return function ScaleShell(props: WidgetProps) {
        return <ScaleRenderer {...props} config={config} />;
      };
    case "select":
      return function SelectShell(props: WidgetProps) {
        return <SelectRenderer {...props} config={config} />;
      };
    case "multi":
      return function MultiShell(props: WidgetProps) {
        return <MultiRenderer {...props} config={config} />;
      };
    case "write":
      return function WriteShell(props: WidgetProps) {
        return <WriteRenderer {...props} config={config} />;
      };
    case "timer":
      return function TimerShell(props: WidgetProps) {
        return <TimerRenderer {...props} config={config} />;
      };
    case "counter":
      return function CounterShell(props: WidgetProps) {
        return <CounterRenderer {...props} config={config} />;
      };
    case "body-map":
      return function BodyMapShell(props: WidgetProps) {
        return <BodyMapRenderer {...props} config={config} />;
      };
    case "ritual":
      return function RitualShell(props: WidgetProps) {
        return <RitualRenderer {...props} config={config} />;
      };
    case "gallery":
      return function GalleryShell(props: WidgetProps) {
        return <GalleryRenderer {...props} config={config} />;
      };
    case "signal":
      return function SignalShell(props: WidgetProps) {
        return <SignalRenderer {...props} config={config} />;
      };
    case "voice":
      return function VoiceShell(props: WidgetProps) {
        return <VoiceRenderer {...props} config={config} />;
      };
    case "music":
      return function MusicShell(props: WidgetProps) {
        return <MusicRenderer {...props} config={config} />;
      };
    case "plan":
      return function PlanShell(props: WidgetProps) {
        return <PlanRenderer {...props} config={config} />;
      };
    case "insight":
      return function InsightShell(props: WidgetProps) {
        return <InsightRenderer {...props} config={config} />;
      };
    case "summary":
      return function SummaryShell(props: WidgetProps) {
        return <SummaryRenderer {...props} config={config} />;
      };
    case "meta":
      return function MetaShell(props: WidgetProps) {
        return <MetaRenderer {...props} config={config} />;
      };
    case "checklist":
      return function ChecklistShell(props: WidgetProps) {
        return <ChecklistRenderer {...props} config={config} />;
      };
    case "safety":
      return function SafetyShell(props: WidgetProps) {
        return (
          <ChecklistRenderer
            {...props}
            config={{
              renderer: "checklist",
              items: [
                "I am somewhere private and safe enough.",
                "I am not driving and my body is supported.",
                "I know who I can call if this gets too big.",
                "I am not in an emergency right now.",
              ],
              required: [0, 1, 3],
              label: config.label ?? "Before going inward",
              note: config.note,
            }}
          />
        );
      };
    case "breath":
      return function BreathShell(props: WidgetProps) {
        return (
          <TimerRenderer
            {...props}
            config={{
              renderer: "timer",
              note: config.note,
              label: config.label ?? "Follow the breath",
            }}
          />
        );
      };
    case "wheel":
      return function WheelShell(props: WidgetProps) {
        return (
          <SelectRenderer
            {...props}
            config={{
              renderer: "select",
              label: config.label ?? "Name what is here",
              note: config.note,
              payloadKey: "emotion",
              columns: 3,
              options: [
                { id: "calm", label: "Calm" },
                { id: "joy", label: "Joy" },
                { id: "sadness", label: "Sadness" },
                { id: "anger", label: "Anger" },
                { id: "fear", label: "Fear" },
                { id: "numb", label: "Numb" },
              ],
            }}
          />
        );
      };
  }
}


