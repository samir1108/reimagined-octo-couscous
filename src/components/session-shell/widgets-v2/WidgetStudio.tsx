import { useCallback, useMemo, useState } from "react";
import { CheckCircle2, CircleDashed, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  WIDGETS,
  implementedWidgets,
  searchWidgets,
} from "@/lib/session-shell/widgets-v2/catalog";
import { FAMILY_META, type WidgetEvent } from "@/lib/session-shell/widgets-v2/types";
import { WidgetHost } from "./WidgetHost";

const FAMILY_ORDER = Object.keys(FAMILY_META) as (keyof typeof FAMILY_META)[];

export function WidgetStudio() {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<string>("all");
  const [onlyBuilt, setOnlyBuilt] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(implementedWidgets()[0]?.id ?? WIDGETS[0].id);
  const [events, setEvents] = useState<WidgetEvent[]>([]);
  const [previewKey, setPreviewKey] = useState(0);

  const filtered = useMemo(() => {
    const base = query.trim() ? searchWidgets(query) : WIDGETS;
    return base.filter((def) => (family === "all" ? true : def.family === family) && (!onlyBuilt || def.implemented));
  }, [query, family, onlyBuilt]);

  const selected = WIDGETS.find((def) => def.id === selectedId) ?? filtered[0] ?? WIDGETS[0];
  const built = implementedWidgets().length;

  const selectByIndex = useCallback(
    (index: number) => {
      const def = filtered[index];
      if (!def) return;
      setSelectedId(def.id);
      setEvents([]);
      setPreviewKey((value) => value + 1);
    },
    [filtered],
  );

  const onListKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      const currentIndex = filtered.findIndex((def) => def.id === selected.id);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const next = event.key === "ArrowDown" ? currentIndex + 1 : currentIndex - 1;
        const clamped = Math.max(0, Math.min(filtered.length - 1, next));
        selectByIndex(clamped);
      } else if (event.key === "Home") {
        event.preventDefault();
        selectByIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        selectByIndex(filtered.length - 1);
      }
    },
    [filtered, selected, selectByIndex],
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Catalogued", String(WIDGETS.length)],
          ["Built", String(built)],
          ["Families", String(FAMILY_ORDER.length)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-border/40 bg-card/35 px-3 py-3">
            <p className="text-lg tabular-nums">{value}</p>
            <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search widgets, families, outcomes…"
            aria-label="Search widgets"
            className="h-10 w-full rounded-2xl border border-border/40 bg-background/40 pl-9 pr-3 text-sm outline-none focus:border-primary/40"
          />
        </label>
        <button
          type="button"
          onClick={() => setOnlyBuilt((value) => !value)}
          aria-pressed={onlyBuilt}
          className={cn(
            "h-10 rounded-2xl border px-3 text-xs transition",
            onlyBuilt ? "border-primary/50 bg-primary/15 text-primary" : "border-border/40 text-muted-foreground",
          )}
        >
          Built only
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFamily("all")}
          aria-pressed={family === "all"}
          className={cn(
            "rounded-full border px-3 py-1.5 text-[11px] transition",
            family === "all" ? "border-primary/50 bg-primary/15 text-primary" : "border-border/35 text-muted-foreground",
          )}
        >
          All ({WIDGETS.length})
        </button>
        {FAMILY_ORDER.map((key) => {
          const count = WIDGETS.filter((def) => def.family === key).length;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFamily(key)}
              aria-pressed={family === key}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] transition",
                family === key ? "border-primary/50 bg-primary/15 text-primary" : "border-border/35 text-muted-foreground",
              )}
            >
              {FAMILY_META[key].label} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(260px,0.9fr)_1.4fr]">
        <div
          className="max-h-[520px] overflow-y-auto rounded-3xl border border-border/35 bg-background/30 p-2"
          role="listbox"
          aria-label="Widgets"
          tabIndex={0}
          onKeyDown={onListKeyDown}
        >
          {filtered.length === 0 && <p className="px-3 py-6 text-center text-xs text-muted-foreground">No widgets match.</p>}
          <ul className="space-y-1">
            {filtered.map((def) => (
              <li key={def.id} role="option" aria-selected={selected.id === def.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(def.id);
                    setEvents([]);
                    setPreviewKey((value) => value + 1);
                  }}
                  aria-current={selected.id === def.id}
                  className={cn(
                    "flex w-full items-start gap-2 rounded-2xl px-2.5 py-2 text-left transition",
                    selected.id === def.id ? "bg-primary/10 text-foreground" : "text-foreground/75 hover:bg-card/40",
                  )}
                >
                  {def.implemented ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/80" aria-label="Built" />
                  ) : (
                    <CircleDashed className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/60" aria-label="Planned" />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-[13px]">{def.name}</span>
                    <span className="block truncate text-[10px] text-muted-foreground">
                      {FAMILY_META[def.family].label} · {Math.max(1, Math.round(def.seconds / 60))} min
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <WidgetHost
            key={`${selected.id}-${previewKey}`}
            def={selected}
            events={events}
            onEvent={(event) => setEvents((prev) => [event, ...prev].slice(0, 6))}
          />
          <div className="rounded-2xl border border-border/35 bg-background/30 p-3" role="log" aria-label="Event stream">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Event contract</p>
              <button
                type="button"
                onClick={() => setEvents([])}
                className="text-[10px] text-muted-foreground underline-offset-2 hover:underline"
              >
                clear
              </button>
            </div>
            {events.length === 0 ? (
              <p className="mt-2 text-[11px] text-muted-foreground">
                Every gesture emits start, response, complete, skip, pause, or exit. The session shell consumes this stream.
              </p>
            ) : (
              <ul className="mt-2 space-y-1 font-mono text-[10.5px] text-muted-foreground">
                {events.map((event, index) => (
                  <li key={`${event.at}-${index}`} className="truncate">
                    {event.type.padEnd(8, " ")} {event.widgetId} {event.payload ? JSON.stringify(event.payload).slice(0, 80) : ""}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
