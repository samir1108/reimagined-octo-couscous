import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { FAMILY_META, type WidgetDef, type WidgetEvent, type WidgetEventType } from "@/lib/session-shell/widgets-v2/types";
import { pendingAftercare, recordWidgetEvent } from "@/lib/session-shell/widgets-v2/runtime";
import { capabilitiesFor } from "@/lib/session-shell/widgets-v2/hardware";
import { familyAura } from "./familyAuras";
import { WIDGET_REGISTRY } from "./implementations";
import { SectionLabel } from "./primitives";

function IntensityDots({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Intensity ${value} of 3`}>
      {[1, 2, 3].map((dot) => (
        <span key={dot} className={cn("h-1.5 w-1.5 rounded-full", dot <= value ? "bg-primary/80" : "bg-border/50")} />
      ))}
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
  /** Render only the interactive body — the surrounding session shell already provides chrome. */
  embedded?: boolean;
}) {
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

  if (embedded) {
    return (
      <div className={cn("relative", className)} data-widget-id={def.id}>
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
          )}
        </div>
        {aftercare.map((check) => (
          <p
            key={check.widgetId}
            className="mt-2 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-[12px] text-primary/90"
          >
            Aftercare: {check.reason}
          </p>
        ))}
      </div>
    );
  }

  return (
    <section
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
        className="pointer-events-none absolute inset-x-0 top-0 h-32"
        style={{ background: aura.glow }}
      />
      <header className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn("h-1.5 w-1.5 rounded-full", aura.dot)} aria-hidden />
            <SectionLabel>{family.label}</SectionLabel>
          </div>
          <h3 className="mt-1 truncate font-display text-xl tracking-tight">{def.name}</h3>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1 text-[10px] text-muted-foreground">
          <IntensityDots value={def.intensity} />
          <span className="tabular-nums">{minutes} min</span>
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
        )}
      </div>

      <div className="relative mt-2" aria-live="polite">
        {aftercare.map((check) => (
          <p
            key={check.widgetId}
            className="rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-[12px] text-primary/90"
          >
            Aftercare: {check.reason}
          </p>
        ))}
      </div>

      <footer className="relative mt-4 flex items-center justify-between gap-3 border-t border-border/25 pt-3">
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">Nothing here is required</span>
        <Button variant="ghost" onClick={() => emit("skip")} className="rounded-full text-muted-foreground">
          Skip
        </Button>
      </footer>
    </section>
  );
}
