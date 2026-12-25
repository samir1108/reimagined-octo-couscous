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
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import {
  CounterPad,
  MeditationClock,
  OptionGrid,
  SectionLabel,
  ScaleRow,
  MultiLine,
  useRecordedVoice,
} from "./primitives";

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
}

export interface SelectConfig {
  renderer: "select";
  options: { id: string; label: string; detail?: string }[];
  columns?: 2 | 3;
  payloadKey?: string;
  label?: string;
  note?: string;
}

export interface MultiConfig {
  renderer: "multi";
  placeholders: string[];
  payloadKey?: string;
  minFilled?: number;
  label?: string;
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
}

export interface TimerConfig {
  renderer: "timer";
  mode?: "clock" | "countdown";
  label?: string;
  note?: string;
}

export interface CounterConfig {
  renderer: "counter";
  target?: number;
  label?: string;
  note?: string;
}

export interface BodyMapConfig {
  renderer: "body-map";
  regions?: string[];
  payloadKey?: string;
  intensity?: boolean;
  label?: string;
  note?: string;
}

export interface RitualConfig {
  renderer: "ritual";
  steps: string[];
  stepCues?: string[];
  payloadKey?: string;
}

export interface GalleryConfig {
  renderer: "gallery";
  options: { id: string; label: string; detail?: string }[];
  freeText?: { placeholder?: string; label?: string; payloadKey?: string };
  payloadKey?: string;
  columns?: 2 | 3;
  note?: string;
}

export interface SignalConfig {
  renderer: "signal";
  kind: "pulse" | "hrv" | "breath-rate" | "voice-calm" | "sleep" | "screen-time" | "trace";
  needs: HardwareNeed[];
  label?: string;
}

export interface VoiceConfig {
  renderer: "voice";
  label?: string;
  minSeconds?: number;
}

export interface MusicConfig {
  renderer: "music";
  options: { id: string; label: string; detail?: string }[];
  payloadKey?: string;
  note?: string;
}

export interface PlanConfig {
  renderer: "plan";
  rungs: string[];
  payloadKey?: string;
  label?: string;
  note?: string;
}

export interface InsightConfig {
  renderer: "insight";
  label?: string;
  placeholder?: string;
  payloadKey?: string;
  note?: string;
}

export interface SummaryConfig {
  renderer: "summary";
  label?: string;
  note?: string;
}

export interface MetaConfig {
  renderer: "meta";
  options: { id: string; label: string; detail?: string }[];
  payloadKey?: string;
  label?: string;
  note?: string;
  columns?: 2 | 3;
}

export interface ChecklistConfig {
  renderer: "checklist";
  items: string[];
  required?: number[];
  payloadKey?: string;
  label?: string;
  note?: string;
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
  | ChecklistConfig;

function useSealButton(onSeal: () => void, disabled: boolean, label: string) {
  return (
    <div className="flex justify-end">
      <PrimarySeal onClick={onSeal} disabled={disabled} label={label} />
    </div>
  );
}

function ScaleRenderer({ emit, compact, config, def }: WidgetProps & { config: ScaleConfig }) {
  const [value, setValue] = useState<number | null>(null);
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "How much is true?"}</SectionLabel>
      <ScaleRow
        value={value}
        onChange={setValue}
        min={config.min ?? 0}
        max={config.max ?? 10}
        low={config.low}
        high={config.high}
      />
      <p className="text-[11px] leading-relaxed text-muted-foreground">{def.description}</p>
      {useSealButton(
        () => emit("complete", { [config.payloadKey ?? "value"]: value }),
        value === null,
        "Mark it",
      )}
    </div>
  );
}

function SelectRenderer({ emit, config, def }: WidgetProps & { config: SelectConfig }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "What is true?"}</SectionLabel>
      <OptionGrid options={config.options} value={picked} onChange={setPicked} columns={config.columns ?? 2} />
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      {useSealButton(() => emit("complete", { [config.payloadKey ?? "choice"]: picked }), !picked, "Seal it")}
    </div>
  );
}

function MultiRenderer({ emit, config }: WidgetProps & { config: MultiConfig }) {
  const [items, setItems] = useState(config.placeholders.map(() => ""));
  const filled = items.filter((item) => item.trim()).length;
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "One line each"}</SectionLabel>
      <MultiLine items={items} onChange={setItems} placeholders={config.placeholders} />
      {useSealButton(
        () => emit("complete", { [config.payloadKey ?? "items"]: items }),
        filled < (config.minFilled ?? 1),
        "Keep these",
      )}
    </div>
  );
}

function WriteRenderer({ emit, compact, config, def }: WidgetProps & { config: WriteConfig }) {
  const [text, setText] = useState("");
  return (
    <div className="space-y-2">
      <TextArea
        value={text}
        onChange={setText}
        placeholder={config.placeholder ?? "Write what is true, without editing."}
        minHeight={config.minHeight ?? 120}
        label={config.label ?? "Response"}
      />
      {config.note && <p className="text-[11px] leading-relaxed text-muted-foreground">{config.note}</p>}
      {useSealButton(
        () => emit("complete", { [config.payloadKey ?? "text"]: text.trim() }),
        !config.allowEmpty && !text.trim(),
        config.sealLabel ?? "Keep this",
      )}
    </div>
  );
}

function TimerRenderer({ emit, compact, config, def }: WidgetProps & { config: TimerConfig }) {
  return (
    <div className="space-y-3">
      {config.note && <p className="text-[12px] leading-relaxed text-muted-foreground">{config.note}</p>}
      <MeditationClock seconds={Math.max(60, def.seconds)} compact={compact} onComplete={() => emit("complete", { seconds: def.seconds })} />
    </div>
  );
}

function CounterRenderer({ emit, config }: WidgetProps & { config: CounterConfig }) {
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
  const [region, setRegion] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [intensity, setIntensity] = useState<number | null>(null);
  const ready = region !== null && (!config.intensity || intensity !== null);
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "Where does it live?"}</SectionLabel>
      <OptionGrid options={regions.map((r) => ({ id: r, label: r }))} value={region} onChange={setRegion} columns={3} />
      {config.intensity && (
        <>
          <SectionLabel>How much?</SectionLabel>
          <ScaleRow value={intensity} onChange={setIntensity} low="quiet" high="loud" />
        </>
      )}
      <TextField value={note} onChange={setNote} placeholder="A note about the region (optional)" label="Region note" />
      {useSealButton(
        () =>
          emit("complete", {
            [config.payloadKey ?? "region"]: region,
            note: note.trim(),
            ...(config.intensity ? { intensity } : {}),
          }),
        !ready,
        "Seal the map",
      )}
    </div>
  );
}

function RitualRenderer({ emit, config }: WidgetProps & { config: RitualConfig }) {
  const [index, setIndex] = useState(0);
  const step = config.steps[index];
  const last = index === config.steps.length - 1;
  return (
    <div className="space-y-4 text-center">
      <SectionLabel>Step {index + 1} of {config.steps.length}</SectionLabel>
      <p className="font-display text-xl text-foreground">{step}</p>
      {config.stepCues?.[index] && <p className="text-sm text-muted-foreground">{config.stepCues[index]}</p>}
      <div className="flex justify-center">
        <PrimarySeal
          onClick={() => {
            if (last) emit("complete", { [config.payloadKey ?? "steps"]: config.steps.length });
            else setIndex((value) => value + 1);
          }}
          label={last ? "Seal" : "Continue"}
        />
      </div>
    </div>
  );
}

function GalleryRenderer({ emit, config, def }: WidgetProps & { config: GalleryConfig }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [freeLine, setFreeLine] = useState("");
  return (
    <div className="space-y-3">
      <SectionLabel>{config.note ?? "Choose the pattern"}</SectionLabel>
      <OptionGrid options={config.options} value={picked} onChange={setPicked} columns={config.columns ?? 2} />
      {config.freeText && (
        <TextField
          value={freeLine}
          onChange={setFreeLine}
          placeholder={config.freeText.placeholder ?? "One line of your own"}
          label={config.freeText.label ?? "A line"}
        />
      )}
      {useSealButton(
        () =>
          emit("complete", {
            [config.payloadKey ?? "choice"]: picked,
            ...(config.freeText ? { free: freeLine.trim() } : {}),
          }),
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
  const [text, setText] = useState("");
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={() => (recording ? stop() : void start())} className="rounded-full">
          {recording ? "Stop recording" : "Record a note"}
        </Button>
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
            emit("complete", { seconds, text });
          }}
          disabled={!text.trim() && seconds === 0}
          label="Keep note"
        />
      </div>
    </div>
  );
}

function MusicRenderer({ emit, config }: WidgetProps & { config: MusicConfig }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      <SectionLabel>Choose a layer</SectionLabel>
      <OptionGrid options={config.options} value={picked} onChange={setPicked} />
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { [config.payloadKey ?? "layer"]: picked })} disabled={!picked} label="Let it play" />
      </div>
    </div>
  );
}

function PlanRenderer({ emit, config }: WidgetProps & { config: PlanConfig }) {
  const [checked, setChecked] = useState<string[]>([]);
  const toggle = (id: string) => setChecked((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "Pick the rung"}</SectionLabel>
      <div className="space-y-2">
        {config.rungs.map((rung) => {
          const id = rung;
          const on = checked.includes(id);
          return (
            <button
              key={rung}
              type="button"
              onClick={() => toggle(id)}
              aria-pressed={on}
              className={cn(
                "flex w-full items-start gap-2 rounded-2xl border px-3 py-2.5 text-left text-sm transition",
                on ? "border-primary/45 bg-primary/10 text-foreground" : "border-border/35 text-foreground/80",
              )}
            >
              <span className={cn("mt-0.5 grid h-4 w-4 place-items-center rounded border text-[10px]", on ? "border-primary/60 text-primary" : "border-border/50")}>
                {on ? "✓" : ""}
              </span>
              {rung}
            </button>
          );
        })}
      </div>
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { [config.payloadKey ?? "rungs"]: checked })} disabled={checked.length === 0} label="Carry this" />
      </div>
    </div>
  );
}

function InsightRenderer({ emit, config }: WidgetProps & { config: InsightConfig }) {
  const [text, setText] = useState("");
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "One honest line"}</SectionLabel>
      <TextArea value={text} onChange={setText} minHeight={88} placeholder={config.placeholder ?? "Name the one line you do not want to lose."} label="The line" />
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { [config.payloadKey ?? "insight"]: text.trim() })} disabled={!text.trim()} label="Seal the line" />
      </div>
    </div>
  );
}

function SummaryRenderer({ emit, events = [], config }: WidgetProps & { config: SummaryConfig }) {
  const steps = new Set(events.filter((e) => e.type === "complete").map((e) => e.widgetId));
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Steps", String(steps.size)],
          ["Insights", String(events.filter((e) => e.type === "complete" && e.payload && typeof e.payload.text === "string").length)],
          ["Skipped", String(new Set(events.filter((e) => e.type === "skip").map((e) => e.widgetId)).size)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-border/35 px-2 py-3">
            <p className="text-lg tabular-nums text-foreground/90">{value}</p>
            <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <p className="text-[12px] leading-relaxed text-muted-foreground">{config.note ?? "The sitting, in plain language. Carry one line out."}</p>
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { steps: steps.size, insights: steps.size })} label="Close the sitting" />
      </div>
    </div>
  );
}

function MetaRenderer({ emit, config }: WidgetProps & { config: MetaConfig }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      <SectionLabel>{config.label ?? "Shape the sitting"}</SectionLabel>
      <OptionGrid options={config.options} value={picked} onChange={setPicked} columns={config.columns ?? 2} />
      {config.note && <p className="text-[11px] text-muted-foreground">{config.note}</p>}
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { [config.payloadKey ?? "choice"]: picked })} disabled={!picked} label="Keep it" />
      </div>
    </div>
  );
}

function ChecklistRenderer({ emit, config }: WidgetProps & { config: ChecklistConfig }) {
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const required = (config.required ?? [0]).map((index) => config.items[index]);
  const ready = required.every((item) => checks[item]);
  return (
    <div className="space-y-2">
      {config.note && <p className="text-[12px] text-muted-foreground">{config.note}</p>}
      {config.items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => setChecks((prev) => ({ ...prev, [item]: !prev[item] }))}
          aria-pressed={Boolean(checks[item])}
          className={cn(
            "flex w-full items-start gap-3 rounded-2xl border px-3 py-2.5 text-left text-[13px] transition",
            checks[item] ? "border-primary/45 bg-primary/10 text-foreground" : "border-border/35 text-foreground/80",
          )}
        >
          <span className={cn("mt-0.5 grid h-4 w-4 place-items-center rounded border text-[10px]", checks[item] ? "border-primary/60 text-primary" : "border-border/50")}>
            {checks[item] ? "✓" : ""}
          </span>
          {item}
        </button>
      ))}
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { checks })} disabled={!ready} label="Enter the sitting" />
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
  }
}


