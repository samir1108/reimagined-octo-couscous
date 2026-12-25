import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { FAMILY_META, type WidgetDef, type WidgetEvent, type WidgetEventType } from "@/lib/session-shell/widgets-v2/types";
import { pendingAftercare, recordWidgetEvent } from "@/lib/session-shell/widgets-v2/runtime";
import { capabilitiesFor } from "@/lib/session-shell/widgets-v2/hardware";
import { familyAura } from "./familyAuras";
import { WIDGET_REGISTRY } from "./implementations";
import { SectionLabel } from "./primitives";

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
}: {
  def: WidgetDef;
  onEvent?: (event: WidgetEvent) => void;
  events?: WidgetEvent[];
  compact?: boolean;
  className?: string;
  embedded?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const emit = useCallback(
    (type: WidgetEventType, payload?: Record<string, unknown>) => {
      const event: WidgetEvent = { widgetId: def.id, type, at: Date.now(), payload };
      recordWidgetEvent(event);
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

  const Impl = WIDGET_REGISTRY[def.id];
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

  const entrance = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
      };

  if (embedded) {
    return (
      <motion.div
        {...entrance}
        className={cn("relative", className)}
        data-widget-id={def.id}
      >
        <p className="max-w-prose text-[13px] leading-relaxed text-muted-foreground">{def.description}</p>
        {capabilities.length ? (
          <ul className="mt-1 space-y-1">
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
        <div className="relative mt-3" aria-live="polite">
          {Impl ? (
            <Impl def={def} emit={emit} compact={compact} events={events} />
          ) : (
            <Placeholder def={def} emit={emit} />
          )}
        </div>
        {aftercare.map((check) => (
          <AftercareCard key={check.widgetId} check={check} />
        ))}
      </motion.div>
    );
  }

  return (
    <motion.section
      {...entrance}
      data-widget-id={def.id}
      role="region"
      aria-label={def.name}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-3xl border border-border/40 bg-card/35 p-4 text-foreground shadow-[0_1px_0_hsl(var(--foreground)/0.03)] sm:p-5",
        className,
      )}
    >
      <div
        aria-hidden
        className={cn("pointer-events-none absolute inset-x-0 top-0 h-32", !reduceMotion && "animate-pulse")}
        style={{ background: aura.glow, animationDuration: "6s" }}
      />
      <header className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn("h-1.5 w-1.5 rounded-full", aura.dot)} aria-hidden />
            <SectionLabel>{family.label}</SectionLabel>
          </div>
          <h3 className="mt-1 truncate font-display text-xl tracking-tight">{def.name}</h3>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <IntensityDots value={def.intensity} />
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

      <div className="relative mt-4 flex-1" aria-live="polite">
        {Impl ? (
          <Impl def={def} emit={emit} compact={compact} events={events} />
        ) : (
          <Placeholder def={def} emit={emit} />
        )}
      </div>

      {justCompleted && (
        <motion.div
          initial={reduceMotion ? undefined : { opacity: 0, y: 6 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          className="relative mt-3 flex items-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
          <p className="text-[12px] text-emerald-300/90">Practiced — carried into the next step.</p>
        </motion.div>
      )}

      <div className="relative mt-2 space-y-2" aria-live="polite">
        {aftercare.map((check) => (
          <AftercareCard key={check.widgetId} check={check} />
        ))}
      </div>

      <footer className="relative mt-4 flex items-center justify-between gap-3 border-t border-border/25 pt-3">
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">Nothing here is required</span>
        <Button variant="ghost" onClick={() => emit("skip")} className="rounded-full text-muted-foreground">
          Skip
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

function AftercareCard({ check }: { check: { widgetId: string; name: string; reason: string } }) {
  return (
    <p className="rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-[12px] leading-relaxed text-primary/90">
      Aftercare: {check.reason}
    </p>
  );
}
