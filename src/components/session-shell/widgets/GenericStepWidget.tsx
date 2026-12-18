import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button, Textarea } from "@/design-system";
import { TimerWidget } from "./TimerWidget";
import { BreathingOrb } from "./BreathingOrb";
import { ConstellationStage, DrawStage, TimelineStage, VoiceStage } from "@/components/session-shell/kit/stages";
import { HoldRing } from "./rich/HoldRing";
import { SortStage } from "./rich/SortStage";
import { WeatherFieldStage } from "./rich/WeatherFieldStage";
import { getFigure } from "./figures/FigureRegistry";
import { Reveal } from "@/components/session-shell/kit/atoms";
import type { WidgetBlock, WidgetSpec } from "@/lib/session-shell/widgets/spec";
import { nextBlockIndex } from "@/lib/session-shell/widgets/spec";

interface GenericStepWidgetProps {
  spec: WidgetSpec;
  durationSeconds?: number;
  onComplete?: (
    payload: {
      responses: string[];
      choices: string[][];
      scales: Record<string, number>;
      stages?: unknown[];
      figureParts?: string[];
      blocks: number;
      specTitle: string;
    },
    summary: string,
  ) => void;
}

type Needs = "none" | "text" | "choice" | "scale" | "timer" | "breath" | "stage" | "hold" | "figure";

function needOf(block: WidgetBlock): Needs {
  switch (block.type) {
    case "input":
      return "text";
    case "choice":
      return "choice";
    case "scale":
      return "scale";
    case "timer":
      return "timer";
    case "breath":
      return "breath";
    case "hold":
      return "hold";
    case "figure":
      return block.interactive ? "figure" : "none";
    case "voice":
    case "draw":
    case "constellation":
    case "timeline":
    case "sort":
    case "weather":
      return "stage";
    default:
      return "none";
  }
}

/**
 * Universal renderer for AI-composed specs.
 *
 * One block at a time, in order. Text, choice and scale blocks gate Continue;
 * timer and breath blocks run their own engine and unlock when done; prose
 * blocks simply read. The last block seals the practice.
 */
export function GenericStepWidget({ spec, durationSeconds, onComplete }: GenericStepWidgetProps) {
  const blocks = spec.blocks;
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [choices, setChoices] = useState<Record<number, string[]>>({});
  const [scales, setScales] = useState<Record<number, number>>({});
  const [timedDone, setTimedDone] = useState<Record<number, boolean>>({});
  const [figureDone, setFigureDone] = useState<Record<number, boolean>>({});
  const [figureParts, setFigureParts] = useState<Record<number, string>>({});
  const [stageReady, setStageReady] = useState<Record<number, boolean>>({});
  const [stageValues, setStageValues] = useState<Record<number, unknown>>({});
  // Timed edges measure from the step opening, not from mount of the app.
  const stepStartedRef = useRef<number>(Date.now());
  useEffect(() => {
    stepStartedRef.current = Date.now();
  }, [spec.title, spec.blocks.length]);

  function markStageReady(index: number, ready: boolean) {
    setStageReady((prev) => (prev[index] === ready ? prev : { ...prev, [index]: ready }));
  }

  function markStageValue(index: number, value: unknown) {
    setStageValues((prev) => {
      try {
        if (JSON.stringify(prev[index]) === JSON.stringify(value)) return prev;
      } catch {
        /* ignore */
      }
      return { ...prev, [index]: value };
    });
  }

  const block = blocks[Math.min(index, blocks.length - 1)];
  const need = needOf(block);
  const isLast = index >= blocks.length - 1;

  const satisfied = useMemo(() => {
    switch (need) {
      case "text": {
        const min = (block as Extract<WidgetBlock, { type: "input" }>).minChars ?? 0;
        return (responses[index] ?? "").trim().length >= min;
      }
      case "choice":
        return (choices[index] ?? []).length > 0;
      case "scale":
        return scales[index] !== undefined;
      case "timer":
      case "breath":
      case "hold":
        return timedDone[index] === true;
      case "figure":
        return figureDone[index] === true;
      case "stage":
        return stageReady[index] === true;
      default:
        return true;
    }
  }, [need, block, index, responses, choices, scales, timedDone, figureDone, stageReady]);

  function advance() {
    if (!satisfied) return;
    if (isLast) {
      const orderedResponses = Object.entries(responses)
        .map(([key, value]) => [Number(key), value.trim()] as const)
        .filter(([, value]) => value.length > 0)
        .sort((a, b) => a[0] - b[0])
        .map(([, value]) => value);
      const orderedChoices = Object.entries(choices)
        .map(([key, value]) => [Number(key), value] as const)
        .filter(([, value]) => value.length > 0)
        .sort((a, b) => a[0] - b[0])
        .map(([, value]) => value);
      const labelledScales = Object.fromEntries(
        Object.entries(scales).map(([key, value]) => [`block_${Number(key) + 1}`, value]),
      );
      const orderedStages = Object.entries(stageValues)
        .map(([key, value]) => [Number(key), value] as const)
        .filter(([, value]) => value !== undefined && value !== null && value !== "")
        .sort((a, b) => a[0] - b[0])
        .map(([, value]) => value);
      const orderedFigureParts = Object.entries(figureParts)
        .map(([key, value]) => [Number(key), value] as const)
        .filter(([, value]) => value.length > 0)
        .sort((a, b) => a[0] - b[0])
        .map(([, value]) => value);
      const parts =
        orderedResponses.length + orderedChoices.length + Object.keys(labelledScales).length + orderedStages.length + orderedFigureParts.length;
      onComplete?.(
        {
          responses: orderedResponses,
          choices: orderedChoices,
          scales: labelledScales,
          stages: orderedStages,
          figureParts: orderedFigureParts,
          blocks: blocks.length,
          specTitle: spec.title,
        },
        `${spec.title} · ${parts} ${parts === 1 ? "response" : "responses"}`,
      );
      return;
    }
    const chosen = block.type === "choice" ? (choices[index] ?? [])[0] : undefined;
    const answers: Record<string, string | number | undefined> = {};
    blocks.forEach((candidate, i) => {
      const id = "id" in candidate ? candidate.id : undefined;
      if (!id) return;
      answers[id] = (choices[i] ?? [])[0] ?? responses[i] ?? scales[i];
    });
    setIndex(
      nextBlockIndex(blocks, index, chosen, answers, (Date.now() - stepStartedRef.current) / 1000),
    );
  }

  function toggleChoice(optionId: string, multiple: boolean) {
    setChoices((prev) => {
      const current = prev[index] ?? [];
      if (multiple) {
        return {
          ...prev,
          [index]: current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId],
        };
      }
      return { ...prev, [index]: [optionId] };
    });
  }

  return (
    <div className="flex flex-col gap-5 py-2">
      <div className="text-center">
        <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">
          {spec.title} · {index + 1} of {blocks.length}
        </p>
        {spec.subtitle && <p className="mt-1 text-xs text-muted-foreground/70">{spec.subtitle}</p>}
      </div>

      <motion.div
        key={index}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="min-h-[220px]"
      >
        <Block
          block={block}
          value={responses[index] ?? ""}
          onChange={(value) => setResponses((prev) => ({ ...prev, [index]: value }))}
          choices={choices[index] ?? []}
          onToggleChoice={toggleChoice}
          scale={scales[index]}
          onScale={(value) => setScales((prev) => ({ ...prev, [index]: value }))}
          durationSeconds={durationSeconds}
          onTimedDone={() => setTimedDone((prev) => ({ ...prev, [index]: true }))}
          onStageReady={(r) => markStageReady(index, r)}
          onStageValue={(v) => markStageValue(index, v)}
          onFigureDone={() => setFigureDone((prev) => ({ ...prev, [index]: true }))}
          onFigurePart={(part) => setFigureParts((prev) => ({ ...prev, [index]: part }))}
          index={index}
          blocksLength={blocks.length}
        />
      </motion.div>

      {spec.safety && (
        <p className="rounded-2xl border border-border/30 bg-background/40 px-3 py-2 text-[0.74rem] italic leading-relaxed text-muted-foreground/80">
          {spec.safety}
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-border/30" aria-hidden>
          <div
            className="h-full rounded-full bg-primary/70 transition-all duration-300"
            style={{ width: `${((index + (satisfied ? 1 : 0)) / blocks.length) * 100}%` }}
          />
        </div>
        <Button onClick={advance} disabled={!satisfied} className="rounded-full px-6">
          {isLast ? "Seal it" : "Continue"} <ArrowRight className="ml-1.5 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function Block({
  block,
  value,
  onChange,
  choices,
  onToggleChoice,
  scale,
  onScale,
  durationSeconds,
  onTimedDone,
  onStageReady,
  onStageValue,
  onFigureDone,
  onFigurePart,
  index,
  blocksLength,
}: {
  block: WidgetBlock;
  value: string;
  onChange: (value: string) => void;
  choices: string[];
  onToggleChoice: (optionId: string, multiple: boolean) => void;
  scale: number | undefined;
  onScale: (value: number) => void;
  durationSeconds?: number;
  onTimedDone: () => void;
  onStageReady: (ready: boolean) => void;
  onStageValue: (value: unknown) => void;
  onFigureDone: () => void;
  onFigurePart: (part: string) => void;
  index: number;
  blocksLength: number;
}) {
  switch (block.type) {
    case "heading":
      return <h3 className="text-center font-display text-2xl leading-snug text-foreground">{block.text}</h3>;
    case "paragraph":
      return <Reveal text={block.text} className="font-sacred text-[1.02rem] leading-relaxed text-foreground/90" />;
    case "note":
      return (
        <p className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-[0.82rem] italic leading-relaxed text-primary/90">
          {block.text}
        </p>
      );
    case "quote":
      return (
        <blockquote className="space-y-2 border-l-2 border-primary/30 pl-4">
          <p className="font-sacred text-lg italic leading-relaxed text-foreground/85">{block.text}</p>
          {block.attribution && (
            <footer className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">{block.attribution}</footer>
          )}
        </blockquote>
      );
    case "list":
      return (
        <ul className="space-y-2">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-foreground/85">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border/50 bg-background/50 text-[11px] text-muted-foreground">
                {block.ordered ? i + 1 : "·"}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case "timer":
      return (
        <div className="space-y-3">
          {block.prompt && <p className="text-center text-sm text-muted-foreground">{block.prompt}</p>}
          <TimerWidget
            durationSeconds={block.seconds ?? durationSeconds ?? 120}
            showOrb={block.showOrb ?? true}
            gentleBell={block.bell ?? true}
            onComplete={onTimedDone}
          />
        </div>
      );
    case "breath":
      return (
        <BreathingOrb
          durationSeconds={block.seconds}
          pattern={block.pattern}
          showPhaseText
          showOrb
          onComplete={onTimedDone}
        />
      );
    case "hold":
      return (
        <div className="flex flex-col items-center gap-4">
          {block.prompt && <p className="text-center text-sm text-muted-foreground">{block.prompt}</p>}
          <HoldRing seconds={block.seconds} onHeld={onTimedDone} />
        </div>
      );
    case "sort":
      return <SortStage prompt={block.prompt} items={block.items} onReady={onStageReady} onValue={onStageValue} />;
    case "weather":
      return <WeatherFieldStage prompt={block.prompt} onReady={onStageReady} onValue={onStageValue} />;
    case "figure": {
      const Fig = getFigure(block.figure);
      if (!Fig) return null;
      const interactive = Boolean(block.interactive && onFigurePart);
      return (
        <figure className="flex flex-col items-center gap-2 rounded-2xl border border-border/20 bg-card/40 px-3 py-2">
          <Fig
            progress={Math.min(1, (index + 1) / blocksLength)}
            active={index !== blocksLength - 1}
            tint={block.tint ?? "#d4a94e"}
            interactive={interactive}
            onPart={(part) => {
              onFigurePart(part);
              onFigureDone();
            }}
          />
          {block.caption && (
            <figcaption className="text-[0.68rem] italic text-muted-foreground/70 font-body">{block.caption}</figcaption>
          )}
        </figure>
      );
    }
    case "voice":
      return (
        <VoiceStage
          prompt={block.prompt}
          placeholder={block.placeholder}
          onReady={onStageReady}
          onValue={onStageValue}
        />
      );
    case "draw":
      return <DrawStage prompt={block.prompt} onReady={onStageReady} onValue={onStageValue} />;
    case "constellation":
      return (
        <ConstellationStage
          prompt={block.prompt}
          people={block.people}
          onReady={onStageReady}
          onValue={onStageValue}
        />
      );
    case "timeline":
      return (
        <TimelineStage
          prompt={block.prompt}
          days={block.days}
          labels={block.labels}
          onReady={onStageReady}
          onValue={onStageValue}
        />
      );
    case "input":
      return (
        <div className="space-y-3">
          <p className="text-sm font-medium leading-relaxed">{block.prompt}</p>
          <Textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={block.placeholder ?? "Write what is true, without editing."}
            aria-label={block.prompt}
            className="min-h-[140px] resize-none rounded-2xl border-border/40 bg-background/40 px-4 py-3 text-base leading-relaxed focus-visible:ring-2 focus-visible:ring-primary/30"
          />
          {(block.minChars ?? 0) > 0 && (
            <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/60">
              {value.trim().length} / {block.minChars} min
            </p>
          )}
        </div>
      );
    case "choice":
      return (
        <div className="space-y-3">
          <p className="text-sm font-medium leading-relaxed">{block.prompt}</p>
          <div className="flex flex-wrap gap-2">
            {block.options.map((option) => {
              const active = choices.includes(option.id);
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onToggleChoice(option.id, block.allowMultiple ?? false)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    active
                      ? "border-primary/50 bg-primary/15 text-primary"
                      : "border-border/35 text-foreground/80 hover:text-foreground"
                  }`}
                  aria-pressed={active}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          {block.options.some((option) => option.description) && (
            <ul className="space-y-1">
              {block.options
                .filter((option) => option.description)
                .map((option) => (
                  <li key={option.id} className="text-[0.74rem] text-muted-foreground/70">
                    {option.label} — {option.description}
                  </li>
                ))}
            </ul>
          )}
        </div>
      );
    case "scale": {
      const step = block.step ?? 1;
      const values: number[] = [];
      for (let value = block.min; value <= block.max; value += step) values.push(value);
      return (
        <div className="space-y-3">
          <p className="text-sm font-medium leading-relaxed">{block.prompt}</p>
          <div className="flex flex-wrap gap-1.5">
            {values.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => onScale(value)}
                className={`h-9 min-w-9 rounded-full border px-2 text-xs tabular-nums transition ${
                  scale === value
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border/35 text-foreground/75 hover:text-foreground"
                }`}
                aria-pressed={scale === value}
                aria-label={block.labels?.[String(value)] ?? String(value)}
                title={block.labels?.[String(value)]}
              >
                {value}
              </button>
            ))}
          </div>
          {scale !== undefined && block.labels?.[String(scale)] && (
            <p className="text-xs italic text-muted-foreground/75">{block.labels[String(scale)]}</p>
          )}
        </div>
      );
    }
    default:
      return null;
  }
}

