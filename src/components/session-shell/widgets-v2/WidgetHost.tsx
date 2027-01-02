import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { FAMILY_META, type WidgetDef, type WidgetEvent, type WidgetEventType } from "@/lib/session-shell/widgets-v2/types";
import { pendingAftercare, recordWidgetEvent, reduceEvents } from "@/lib/session-shell/widgets-v2/runtime";
import { capabilitiesFor } from "@/lib/session-shell/widgets-v2/hardware";
import { feedbackComplete } from "@/lib/session-shell/widgets-v2/feedback";
import { completionLine } from "@/lib/session-shell/widgets-v2/completion";
import { adaptiveIntensity } from "@/lib/session-shell/widgets-v2/adaptive";
import { initTelemetrySink } from "@/lib/session-shell/widgets-v2/telemetrySink";
import { hasWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { familyMastery, masteryTier, MASTERY_GLYPH } from "@/lib/session-shell/widgets-v2/mastery";
import { familyAura, FAMILY_ICON } from "./familyAuras";
import { Volume2, VolumeX } from "lucide-react";
import { speakText, stopSpeech, speechAvailable, isSpeechMuted, setSpeechMuted } from "@/lib/session-shell/widgets-v2/speech";
const WidgetImplRenderer = lazy(() => import("./implementations").then((m) => ({ default: m.WidgetImplRenderer })));
import { SectionLabel } from "./primitives";

/**
 * A single practice must never take the sitting down with it. If a renderer
 * throws, the host catches it and offers the two honest options: retry, or
 * move on without guilt.
 */
class WidgetErrorBoundary extends Component<
  { resetKey: string; onSkip: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: { resetKey: string }) {
    if (previous.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="space-y-3">
        <p className="rounded-2xl border border-dashed border-border/40 px-3 py-4 text-sm text-muted-foreground">
          This practice could not be drawn. The sitting is still yours — try once more or move on.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={this.props.onSkip} className="rounded-full text-muted-foreground">
            Skip
          </Button>
          <Button onClick={() => this.setState({ failed: false })} className="rounded-full">
            Try again
          </Button>
        </div>
      </div>
    );
  }
}

const INTENSITY_LABEL = ["Gentle", "Working", "Demanding"];

function IntensityDots({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Intensity ${value} of 3 — ${INTENSITY_LABEL[value - 1] ?? "unknown"}`}>
      {[1, 2, 3].map((dot) => (
        <span
          key={dot}
          className={cn(
            "h-1.5 w-1.5 rounded-full transition-colors",
            dot <= value ? "bg-primary/80" : "bg-border/50",
          )}
        />
      ))}
      <span className="ml-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">
        {INTENSITY_LABEL[value - 1]}
      </span>
    </span>
  );
}

export function WidgetHost({
  def,
  onEvent,
  events = [],
  compact = false,
  className,
  embedded = false,
  onAftercare,
  showSummary = false,
  chrome = true,
}: {
  def: WidgetDef;
  onEvent?: (event: WidgetEvent) => void;
  events?: WidgetEvent[];
  compact?: boolean;
  className?: string;
  embedded?: boolean;
  onAftercare?: (widgetId: string) => void;
  showSummary?: boolean;
  /** Set false to hide the host's own header/footer/card chrome (cinematic steps). Default true. */
  chrome?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    if (typeof window === "undefined") return;
    initTelemetrySink(10000);
    return undefined;
  }, []);

  const emit = useCallback(
    (type: WidgetEventType, payload?: Record<string, unknown>) => {
      const event: WidgetEvent = { widgetId: def.id, type, at: Date.now(), payload };
      recordWidgetEvent(event);
      if (type === "complete") feedbackComplete();
      onEventRef.current?.(event);
    },
    [def.id],
  );

  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    emit("start");
  }, [emit]);

  const [justCompleted, setJustCompleted] = useState(false);
  useEffect(() => {
    const latest = events.find((event) => event.widgetId === def.id && event.type === "complete");
    setJustCompleted(Boolean(latest));
  }, [events, def.id]);

  const [skipOpen, setSkipOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!contentRef.current) return;
    const first = contentRef.current.querySelector<HTMLElement>(
      'button, input, textarea, select, [tabindex]:not([tabindex="-1"])',
    );
    if (first && typeof first.focus === "function") {
      const id = window.setTimeout(() => first.focus(), 60);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [def.id]);

  const sealedLine = completionLine(def.family);

  const lastPayload = useMemo(() => {
    const latest = [...events].reverse().find((event) => event.widgetId === def.id && event.type === "complete");
    return (latest?.payload ?? {}) as Record<string, unknown>;
  }, [events, def.id]);

  const carriedLine = useMemo(() => {
    const candidates = ["insight", "text", "note", "line", "reflection", "message", "craving", "free", "fragment"];
    for (const key of candidates) {
      const value = lastPayload[key];
      if (typeof value === "string" && value.trim()) return value.trim();
    }
    return sealedLine;
  }, [lastPayload, sealedLine]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName?.toLowerCase();
    const isField = tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable;
    if (event.key === "Escape") {
      event.preventDefault();
      setSkipOpen((value) => !value);
      return;
    }
    if ((event.key === " " || event.key === "Enter") && !isField) {
      const seal = (event.currentTarget as HTMLElement).querySelector<HTMLButtonElement>('[data-seal="true"]:not([disabled])');
      if (seal) {
        event.preventDefault();
        seal.click();
      }
    }
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(carriedLine);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Silent — copy is a convenience, not a requirement.
    }
  };

  const family = FAMILY_META[def.family];
  const aura = familyAura(def.family);

  const completed = useMemo(
    () => new Set(events.filter((event) => event.type === "complete").map((event) => event.widgetId)),
    [events],
  );

  const aftercare = useMemo(
    () => (justCompleted ? pendingAftercare(def, completed) : []),
    [justCompleted, def, completed],
  );

  const capabilities = useMemo(() => capabilitiesFor(def.requires), [def.requires]);
  const minutes = Math.max(1, Math.round(def.seconds / 60));
  const effectiveIntensity = adaptiveIntensity(`v2:${def.id}`, def.intensity);
  const mastery = familyMastery(def.family);
  const masteryGlyph = MASTERY_GLYPH[masteryTier(mastery)];
  const [muted, setMuted] = useState<boolean>(isSpeechMuted());
  const restored = useRef(hasWidgetDraft(def.id)).current;

  const entrance = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
      };

  if (!chrome) {
    return (
      <motion.div
        {...entrance}
        className={cn("relative", className)}
        data-widget-id={def.id}
        data-widget-family={def.family}
        onKeyDown={handleKeyDown}
      >
        <div className="relative" aria-live="polite" ref={contentRef}>
          <WidgetErrorBoundary resetKey={def.id} onSkip={() => emit("skip")}>
            <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-border/20" aria-hidden />}>
              <WidgetImplRenderer def={def} emit={emit} compact={compact} events={events} />
            </Suspense>
          </WidgetErrorBoundary>
        </div>
      </motion.div>
    );
  }

  if (embedded) {
    return (
    <motion.div
      {...entrance}
      className={cn("relative", className)}
      data-widget-id={def.id}
      data-widget-family={def.family}
      onKeyDown={handleKeyDown}
    >
        <header className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={cn("h-1.5 w-1.5 rounded-full", aura.dot)} aria-hidden />
            {(() => {
              const Icon = FAMILY_ICON[def.family];
              return Icon ? <Icon className="h-3.5 w-3.5 text-muted-foreground/80" aria-hidden /> : null;
            })()}
            <SectionLabel>{family.label}</SectionLabel>
            {mastery > 0 && (
              <span className="text-[10px] text-muted-foreground/70" title={`${mastery} ${family.label.toLowerCase()} practices sealed`}>
                {masteryGlyph} {mastery}
              </span>
            )}
            <IntensityDots value={effectiveIntensity} />
            {effectiveIntensity > def.intensity && (
              <span className="text-[9px] uppercase tracking-[0.16em] text-emerald-300/80">leveled up</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {restored && !justCompleted && (
              <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.16em] text-primary/90">
                Draft restored
              </span>
            )}
            <span className="tabular-nums text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">
              {minutes} min
            </span>
          </div>
        </header>
        {capabilities.length ? (
          <ul className="mb-1 space-y-1">
            {capabilities.map((cap) => (
              <li
                key={cap.need}
                className="rounded-xl border border-border/35 px-3 py-1.5 text-[11px] leading-relaxed text-muted-foreground"
              >
                {cap.available ? `Ready: ${cap.need}.` : cap.fallback}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="relative mt-2" aria-live="polite" ref={contentRef}>
          <WidgetErrorBoundary resetKey={def.id} onSkip={() => emit("skip")}>
        <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-border/20" aria-hidden />}>
          <WidgetImplRenderer def={def} emit={emit} compact={compact} events={events} />
        </Suspense>
          </WidgetErrorBoundary>
        </div>
        {justCompleted && (
          <motion.div
            initial={reduceMotion ? undefined : { opacity: 0, y: 6 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            className="relative mt-3 flex items-center gap-2 overflow-hidden rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.08] px-3 py-2 shadow-[inset_0_1px_0_hsl(0_0%_100%/0.06),0_18px_40px_-28px_rgba(52,211,153,0.9)]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-4 top-0 h-16 rounded-full bg-[radial-gradient(ellipse,rgba(52,211,153,0.22),transparent_70%)] blur-lg"
            />
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
            <p className="min-w-0 flex-1 text-[12px] text-emerald-300/90">Practiced — {carriedLine}</p>
            <Button
              variant="ghost"
              size="sm"
              data-testid="copy-line"
              onClick={() => void handleCopy()}
              className="shrink-0 rounded-full px-2.5 py-1 text-[11px] text-emerald-200/80"
            >
              {copied ? "Copied" : "Copy"}
            </Button>
          </motion.div>
        )}
        {aftercare.length ? (
          <div className="relative mt-2 space-y-2" aria-live="polite">
            {aftercare.map((check) => (
              <AftercareCard key={check.widgetId} check={check} onAction={onAftercare} />
            ))}
          </div>
        ) : null}
      </motion.div>
    );
  }

  return (
    <motion.section
      {...entrance}
      data-widget-id={def.id}
      role="region"
      aria-label={def.name}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-[28px] border border-border/40 bg-[linear-gradient(180deg,hsl(var(--card)/0.72),hsl(var(--card)/0.28))] p-4 text-foreground shadow-[0_1px_0_hsl(var(--foreground)/0.05),0_34px_90px_-46px_hsl(0_0%_0%/0.95)] backdrop-blur-sm sm:p-5",
        className,
      )}
    >
      <div
        aria-hidden
        className={cn("pointer-events-none absolute inset-x-0 top-0 h-36 opacity-90", !reduceMotion && "animate-pulse")}
        style={{ background: aura.glow, animationDuration: "6s" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-inset ring-white/[0.04]"
      />
      <header className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn("h-1.5 w-1.5 rounded-full", aura.dot)} aria-hidden />
            {(() => {
              const Icon = FAMILY_ICON[def.family];
              return Icon ? <Icon className="h-3.5 w-3.5 text-muted-foreground/80" aria-hidden /> : null;
            })()}
            <SectionLabel>{family.label}</SectionLabel>
            {mastery > 0 && (
              <span className="text-[10px] text-muted-foreground/70" title={`${mastery} ${family.label.toLowerCase()} practices sealed`}>
                {masteryGlyph} {mastery}
              </span>
            )}
          </div>
          <h3 className="mt-1 truncate font-display text-xl tracking-tight">{def.name}</h3>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <IntensityDots value={def.intensity} />
          {speechAvailable() && (
            <button
              type="button"
              onClick={() => {
                if (muted) {
                  setMuted(false);
                  setSpeechMuted(false);
                  speakText(def.description);
                } else {
                  setMuted(true);
                  setSpeechMuted(true);
                  stopSpeech();
                }
              }}
              aria-label={muted ? "Unmute voice guidance" : "Mute voice guidance"}
              className="grid h-6 w-6 place-items-center rounded-full text-muted-foreground/70 transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => speakText(def.description)}
            aria-label="Speak this practice"
            className="grid h-6 w-6 place-items-center rounded-full text-muted-foreground/70 transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
          <span className="tabular-nums text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">
            {minutes} min
          </span>
        </div>
      </header>

      <p className="relative mt-2 max-w-prose text-[13px] leading-relaxed text-muted-foreground">{def.description}</p>

      {capabilities.length ? (
        <ul className="relative mt-1 space-y-1">
          {capabilities.map((cap) => (
            <li
              key={cap.need}
              className="rounded-xl border border-border/35 px-3 py-1.5 text-[11px] leading-relaxed text-muted-foreground"
            >
              {cap.available ? `Ready: ${cap.need}.` : cap.fallback}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative mt-4 flex-1" aria-live="polite" ref={contentRef}>
        <WidgetErrorBoundary resetKey={def.id} onSkip={() => emit("skip")}>
          <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-border/20" aria-hidden />}>
            <WidgetImplRenderer def={def} emit={emit} compact={compact} events={events} />
          </Suspense>
        </WidgetErrorBoundary>
      </div>

      {justCompleted && (
        <motion.div
          initial={reduceMotion ? undefined : { opacity: 0, y: 6 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        className="relative mt-3 flex items-center gap-2 overflow-hidden rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.08] px-3 py-2 shadow-[inset_0_1px_0_hsl(0_0%_100%/0.06),0_18px_40px_-28px_rgba(52,211,153,0.9)]"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-4 top-0 h-16 rounded-full bg-[radial-gradient(ellipse,rgba(52,211,153,0.22),transparent_70%)] blur-lg"
        />
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
          <p className="min-w-0 flex-1 text-[12px] text-emerald-300/90">Practiced — {carriedLine}</p>
          <Button
            variant="ghost"
            size="sm"
            data-testid="copy-line"
            onClick={() => void handleCopy()}
            className="shrink-0 rounded-full px-2.5 py-1 text-[11px] text-emerald-200/80"
          >
            {copied ? "Copied" : "Copy"}
          </Button>
        </motion.div>
      )}

      {showSummary && justCompleted && (
        <div className="relative mt-2 rounded-2xl border border-border/35 bg-card/40 px-3 py-3" aria-label="Sitting summary">
          {(() => {
            const ledger = reduceEvents(events);
            return (
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  ["Steps", String(ledger.completed)],
                  ["Minutes", String(ledger.minutes)],
                  ["Insights", String(ledger.insights)],
                  ["Skipped", String(ledger.skipped)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-sm tabular-nums text-foreground/90">{value}</p>
                    <p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      <div className="relative mt-2 space-y-2" aria-live="polite">
        {aftercare.map((check) => (
          <AftercareCard key={check.widgetId} check={check} onAction={onAftercare} />
        ))}
      </div>

      {skipOpen && (
        <div className="relative mt-2 flex flex-wrap items-center gap-2 rounded-2xl border border-border/35 px-3 py-2" role="group" aria-label="Why skip?">
          <span className="text-[11px] text-muted-foreground">Why?</span>
          {["Not now", "Not for me", "Stuck", "Busy"].map((reason) => (
            <button
              key={reason}
              type="button"
              onClick={() => emit("skip", { reason })}
              className="rounded-full border border-border/40 px-3 py-1 text-[11px] text-foreground/80 transition hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {reason}
            </button>
          ))}
          <Button variant="ghost" size="sm" onClick={() => setSkipOpen(false)} className="rounded-full text-muted-foreground">
            Keep going
          </Button>
        </div>
      )}

      <footer className="relative mt-4 flex items-center justify-between gap-3 border-t border-border/25 pt-3">
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">Nothing here is required</span>
        <Button variant="ghost" onClick={() => setSkipOpen((value) => !value)} className="rounded-full text-muted-foreground">
          {skipOpen ? "Cancel" : "Skip"}
        </Button>
      </footer>
    </motion.section>
  );
}

function Placeholder({ def, emit }: { def: WidgetDef; emit: (type: WidgetEventType, payload?: Record<string, unknown>) => void }) {
  return (
    <div className="space-y-3">
      <p className="rounded-2xl border border-dashed border-border/40 px-3 py-4 text-sm text-muted-foreground">
        This widget is catalogued but its renderer is not built yet. The contract is ready.
      </p>
      <div className="flex justify-end">
        <Button onClick={() => emit("complete", { placeholder: true })} className="rounded-full">
          Mark practiced
        </Button>
      </div>
    </div>
  );
}

function AftercareCard({ check, onAction }: { check: { widgetId: string; name: string; reason: string }; onAction?: (widgetId: string) => void }) {
  return (
    <div className="rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-[12px] leading-relaxed text-primary/90">
      <p>Aftercare: {check.reason}</p>
      {onAction && (
        <button
          type="button"
          onClick={() => onAction(check.widgetId)}
          className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-primary/35 px-2.5 py-1 text-[11px] font-medium text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          Try “{check.name}” next →
        </button>
      )}
    </div>
  );
}
