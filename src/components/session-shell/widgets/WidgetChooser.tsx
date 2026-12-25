import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import { Button } from "@/design-system";
import {
  filterWidgetChoices,
  listWidgetChoices,
  widgetChoiceFamilies,
  type WidgetChoiceFamily,
} from "@/lib/session-shell/widgets/choice";
import type { StepWidgetDefinition } from "@/lib/session-shell/widgets/types";

interface WidgetChooserProps {
  open: boolean;
  currentId?: string | null;
  onClose: () => void;
  onPick: (widget: StepWidgetDefinition) => void;
}

const FAMILY_LABEL: Record<string, string> = {
  stillness: "Stillness",
  breath: "Breath",
  body: "Body",
  heart: "Heart",
  mind: "Mind",
  devotion: "Devotion",
  sound: "Sound",
  movement: "Movement",
  sleep: "Sleep",
  integration: "Integration",
  relational: "Relational",
};

export function WidgetChooser({ open, currentId, onClose, onPick }: WidgetChooserProps) {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<WidgetChoiceFamily>("all");

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const families = useMemo(() => widgetChoiceFamilies(), []);
  const total = useMemo(() => listWidgetChoices().length, []);
  const results = useMemo(() => filterWidgetChoices({ query, family }), [query, family]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Choose a practice"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="flex max-h-[86vh] w-full max-w-xl flex-col rounded-t-3xl border border-border/40 bg-card/95 shadow-2xl backdrop-blur-xl sm:rounded-3xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border/30 px-4 py-3 sm:px-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">Choose a practice</p>
                <p className="text-xs text-muted-foreground/60">{results.length} of {total}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-full border border-border/40 p-1.5 text-muted-foreground transition hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 border-b border-border/30 px-4 py-3 sm:px-5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  autoFocus
                  placeholder="Search by name, engine, or family"
                  aria-label="Search practices"
                  className="w-full rounded-full border border-border/40 bg-background/50 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <FamilyChip active={family === "all"} onClick={() => setFamily("all")}>All</FamilyChip>
                {families.map((f) => (
                  <FamilyChip key={f} active={family === f} onClick={() => setFamily(f)}>
                    {FAMILY_LABEL[f] ?? f}
                  </FamilyChip>
                ))}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2 sm:px-3">
              {results.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-muted-foreground/70">Nothing matches that search.</p>
              ) : (
                <ul className="flex flex-col">
                  {results.map((widget) => {
                    const isCurrent = widget.id === currentId;
                    return (
                      <li key={widget.id}>
                        <button
                          type="button"
                          onClick={() => onPick(widget)}
                          className={`flex w-full items-start justify-between gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                            isCurrent ? "bg-primary/10" : "hover:bg-background/60"
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="flex items-center gap-2">
                              <span className="truncate text-sm font-medium text-foreground">{widget.label}</span>
                              {isCurrent && (
                                <span className="shrink-0 rounded-full border border-primary/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-primary">
                                  current
                                </span>
                              )}
                              {widget.engine === "v2" && (
                                <span className="shrink-0 rounded-full border border-primary/25 bg-primary/5 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-primary/80">
                                  new
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-muted-foreground/70">
                              {FAMILY_LABEL[widget.family] ?? widget.family} · {widget.engine} · {Math.max(1, Math.round(widget.durationSeconds / 60))} min
                            </span>
                          </span>
                          <span className="mt-1 flex shrink-0 gap-0.5" aria-hidden>
                            {Array.from({ length: 5 }).map((_, index) => (
                              <span
                                key={index}
                                className={`h-1 w-1 rounded-full ${index < widget.intensity ? "bg-primary/70" : "bg-border/60"}`}
                              />
                            ))}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="border-t border-border/30 px-4 py-3 sm:px-5">
              <Button variant="ghost" onClick={onClose} className="w-full rounded-full text-muted-foreground">
                Keep the current practice
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function FamilyChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
        active
          ? "border-primary/50 bg-primary/15 text-primary"
          : "border-border/35 text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}