"use client";
/**
 * WidgetPlayground — the gallery's second half.
 *
 * Every one of the 300 curated widgets can be previewed against edited config,
 * and every one of the 14 spec block kinds can be run in isolation. Nothing is
 * saved here; this is the testing surface for the kit, engines and composer.
 */
import { useMemo, useState } from "react";
import { Play } from "lucide-react";
import { Button, Textarea } from "@/design-system";
import { cn } from "@/lib/utils";
import { StepWidget } from "./StepWidget";
import { GenericStepWidget } from "./GenericStepWidget";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { parseWidgetSpec, type WidgetSpec } from "@/lib/session-shell/widgets/spec";
import type { StepWidgetDefinition } from "@/lib/session-shell/widgets/types";

type Tab = "catalog" | "blocks";

const FALLBACK_SPEC: Omit<WidgetSpec, "blocks" | "title"> = {
  version: 1,
  seconds: 120,
  intensity: 1,
  safety: "Nothing here is required.",
  subtitle: "A single block, held on its own.",
};

function sample(title: string, blocks: WidgetSpec["blocks"], seconds = 120): WidgetSpec {
  return { ...FALLBACK_SPEC, title, blocks, seconds };
}

export const BLOCK_SAMPLES: { id: string; label: string; spec: WidgetSpec }[] = [
  { id: "heading", label: "Heading", spec: sample("Heading", [{ type: "heading", text: "Name the weather" }]) },
  { id: "paragraph", label: "Paragraph", spec: sample("Paragraph", [{ type: "paragraph", text: "No need to explain it. Only notice it." }]) },
  { id: "list", label: "List", spec: sample("List", [{ type: "list", items: ["One thing you see", "One sound you hear", "One point of contact"], ordered: true }]) },
  { id: "quote", label: "Quote", spec: sample("Quote", [{ type: "quote", text: "The wound is the place where the Light enters you.", attribution: "Jalaluddin Rumi" }]) },
  { id: "note", label: "Note", spec: sample("Note", [{ type: "note", text: "Stop whenever you want. Nothing is being measured." }]) },
  { id: "timer", label: "Timer", spec: sample("Timer", [{ type: "timer", seconds: 30, prompt: "Watch whatever appears.", showOrb: true, bell: true }], 60) },
  { id: "breath", label: "Breath", spec: sample("Breath", [{ type: "breath", pattern: "natural", seconds: 45 }], 60) },
  { id: "input", label: "Input", spec: sample("Input", [{ type: "input", inputType: "textarea", prompt: "What is true right now?", placeholder: "Write what is true.", minChars: 10 }]) },
  { id: "choice", label: "Choice", spec: sample("Choice", [{ type: "choice", prompt: "Which is closest?", allowMultiple: false, options: [{ id: "heavy", label: "Heavy" }, { id: "open", label: "Open" }, { id: "unsure", label: "Unsure" }] }]) },
  { id: "scale", label: "Scale", spec: sample("Scale", [{ type: "scale", prompt: "How strong is it?", min: 0, max: 10, step: 1, labels: { "0": "Barely", "5": "Moderate", "10": "Strong" } }]) },
  { id: "voice", label: "Voice", spec: sample("Voice", [{ type: "voice", prompt: "Say what you would tell a friend.", seconds: 60 }], 120) },
  { id: "draw", label: "Draw", spec: sample("Draw", [{ type: "draw", prompt: "Sketch where it lives in the body.", seconds: 90 }], 120) },
  { id: "constellation", label: "Constellation", spec: sample("Constellation", [{ type: "constellation", prompt: "Place the people who matter.", people: ["A parent", "A friend", "A colleague"] }]) },
  { id: "timeline", label: "Timeline", spec: sample("Timeline", [{ type: "timeline", prompt: "Rate the last week.", days: 7 }]) },
];

export function WidgetPlayground() {
  const [tab, setTab] = useState<Tab>("catalog");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(STEP_WIDGETS[0]?.id ?? "");
  const [selectedBlock, setSelectedBlock] = useState(BLOCK_SAMPLES[0]?.id ?? "");
  const definition = useMemo(
    () => STEP_WIDGETS.find((widget) => widget.id === selectedId) ?? STEP_WIDGETS[0],
    [selectedId],
  );
  const [configText, setConfigText] = useState(() => JSON.stringify(definition?.config ?? {}, null, 2));
  const [seconds, setSeconds] = useState(definition?.durationSeconds ?? 120);
  const [intensity, setIntensity] = useState(definition?.intensity ?? 1);
  const [runKey, setRunKey] = useState(0);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return STEP_WIDGETS;
    return STEP_WIDGETS.filter((widget) =>
      `${widget.label} ${widget.id} ${widget.family} ${widget.engine} ${widget.description}`.toLowerCase().includes(needle),
    );
  }, [query]);

  const parsed = useMemo(() => {
    try {
      const value = JSON.parse(configText) as Record<string, unknown>;
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        return { ok: false as const, error: "Config must be a JSON object." };
      }
      return { ok: true as const, value };
    } catch (error) {
      return { ok: false as const, error: (error as Error).message };
    }
  }, [configText]);

  const blockSample = BLOCK_SAMPLES.find((sample) => sample.id === selectedBlock) ?? BLOCK_SAMPLES[0];

  function selectWidget(widget: StepWidgetDefinition) {
    setSelectedId(widget.id);
    setConfigText(JSON.stringify(widget.config ?? {}, null, 2));
    setSeconds(widget.durationSeconds);
    setIntensity(widget.intensity);
    setRunKey((value) => value + 1);
  }

  return (
    <section className="space-y-4" aria-label="Widget playground">
      <div className="flex flex-wrap items-center gap-2">
        {(["catalog", "blocks"] as Tab[]).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            aria-pressed={tab === value}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm capitalize transition",
              tab === value
                ? "border-primary/50 bg-primary/15 text-primary"
                : "border-border/40 text-muted-foreground hover:text-foreground",
            )}
          >
            {value === "catalog" ? `Catalog · ${STEP_WIDGETS.length}` : `Blocks · ${BLOCK_SAMPLES.length}`}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-[11px] text-muted-foreground/70">
          {tab === "catalog" ? "Find a practice" : "Find a block"}
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={tab === "catalog" ? "Search practices" : "Search blocks"}
            placeholder="Search"
            className="w-44 rounded-full border border-border/40 bg-background/40 px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/40 focus:outline-none"
          />
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-[19rem_1fr]">
        <div className="max-h-[32rem] overflow-y-auto rounded-2xl border border-border/40 bg-card/40 p-2" role="listbox" aria-label={tab === "catalog" ? "Practices" : "Blocks"}>
          {tab === "catalog"
            ? results.map((widget) => (
                <button
                  key={widget.id}
                  type="button"
                  role="option"
                  aria-selected={widget.id === selectedId}
                  onClick={() => selectWidget(widget)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition",
                    widget.id === selectedId ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-background/60",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{widget.label}</span>
                    <span className="block truncate text-[10px] uppercase tracking-[0.16em] text-muted-foreground/60">
                      {widget.family} · {widget.engine} · {Math.max(1, Math.round(widget.durationSeconds / 60))} min
                    </span>
                  </span>
                  {
                    Array.from({ length: 5 }).map((_, index) => (
                      <span key={index} className={cn("h-1 w-1 shrink-0 rounded-full", index < widget.intensity ? "bg-primary/70" : "bg-border/60")} aria-hidden />
                    ))
                  }
                </button>
              ))
            : BLOCK_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  role="option"
                  aria-selected={sample.id === selectedBlock}
                  onClick={() => {
                    setSelectedBlock(sample.id);
                    setRunKey((value) => value + 1);
                  }}
                  className={cn(
                    "w-full rounded-xl px-3 py-2 text-left text-sm transition",
                    sample.id === selectedBlock ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-background/60",
                  )}
                >
                  {sample.label}
                  <span className="ml-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground/60">{sample.id}</span>
                </button>
              ))}
        </div>

        <div className="space-y-3">
          {tab === "catalog" ? (
            <>
              <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
                <div>
                  <p className="mb-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">Config JSON</p>
                  <Textarea
                    value={configText}
                    onChange={setConfigText}
                    minHeight={120}
                    label="Config JSON"
                    placeholder="{}"
                  />
                  {!parsed.ok && <p className="mt-1 text-[11px] text-red-400" role="alert">Invalid JSON: {parsed.error}</p>}
                </div>
                <Number label="Seconds" value={seconds} min={15} max={1800} onChange={setSeconds} />
                <Number label="Intensity" value={intensity} min={1} max={5} onChange={setIntensity} />
                <div className="flex items-end">
                  <Button onClick={() => setRunKey((value) => value + 1)} className="rounded-full px-5">
                    <Play className="mr-1 h-3.5 w-3.5" /> Preview
                  </Button>
                </div>
              </div>
              <div className="rounded-2xl border border-border/40 bg-background/30 p-3">
                {definition && parsed.ok ? (
                  <StepWidget
                    key={`${definition.id}-${runKey}`}
                    definition={{ ...definition, durationSeconds: seconds, intensity }}
                    durationSeconds={seconds}
                    overrides={parsed.value}
                    onComplete={() => undefined}
                  />
                ) : (
                  <p className="py-6 text-center text-sm text-muted-foreground/70">Fix the config to preview this practice.</p>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-border/40 bg-background/30 p-3">
              {blockSample && (
                <GenericStepWidget
                  key={`${blockSample.id}-${runKey}`}
                  spec={blockSample.spec}
                  durationSeconds={blockSample.spec.seconds}
                  onComplete={() => undefined}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Number({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex flex-col">
      <span className="mb-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(Math.max(min, Math.min(max, Number(event.target.value) || min)))}
        className="w-20 rounded-xl border border-border/40 bg-background/40 px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/40 focus:outline-none"
        aria-label={label}
      />
    </label>
  );
}