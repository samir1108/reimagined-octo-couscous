import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Search, Sparkles, X } from "lucide-react";
import { EXPLORATION_FAMILIES, EXPLORATION_MODALITIES, understandIntent } from "@/lib/guide";
import type { ExplorationFamilyId, ModalitySpec } from "@/lib/guide";

interface Props {
  onPick: (modalityId: string) => void;
  onClose: () => void;
  initialFamily?: ExplorationFamilyId | null;
}

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Score an exploration against the user's natural-language request. The score
 * stays internal; the interface only shows the ordered result and a soft
 * "best match" mark.
 */
function scoreModality(
  m: ModalitySpec,
  query: string,
  intentFamilyScores: Partial<Record<ExplorationFamilyId, number>>,
  topics: string[],
) {
  const q = query.toLowerCase();
  let score = 0;
  if (m.name.toLowerCase().includes(q)) score += 8;
  if (m.purpose.toLowerCase().includes(q)) score += 3;
  if ((m.sanskrit ?? "").toLowerCase().includes(q)) score += 4;
  if (m.lineage.toLowerCase().includes(q)) score += 2;
  for (const signal of m.signals) {
    if (q.includes(signal) || signal.includes(q)) score += 3;
  }
  for (const topic of topics) {
    if (m.name.toLowerCase().includes(topic) || m.signals.some((s) => s.includes(topic))) score += 2;
  }
  score += (intentFamilyScores[m.family] ?? 0) * 2;
  return score;
}

/**
 * EXPLORATION BROWSER — the unified library of every exploration modality.
 * One engine, many doors: search and family filters over a single registry.
 */
export default function ExplorationBrowser({ onPick, onClose, initialFamily = null }: Props) {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<ExplorationFamilyId | null>(initialFamily);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const intent = useMemo(() => (query.trim() ? understandIntent(query) : null), [query]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = EXPLORATION_MODALITIES.filter((m) => {
      if (family && m.family !== family) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.purpose.toLowerCase().includes(q) ||
        m.signals.some((s) => s.includes(q) || q.includes(s)) ||
        (m.sanskrit ?? "").toLowerCase().includes(q) ||
        m.lineage.toLowerCase().includes(q)
      );
    });
    if (!q) return list;
    return [...list].sort(
      (a, b) =>
        scoreModality(b, q, intent?.familyScores ?? {}, intent?.topics ?? []) -
        scoreModality(a, q, intent?.familyScores ?? {}, intent?.topics ?? []),
    );
  }, [query, family, intent]);

  const bestId = query.trim().length > 3 ? results[0]?.id ?? null : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex justify-center bg-[hsl(240_14%_2%/0.82)] backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ duration: 0.32, ease }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Exploration library"
        className="mt-[6vh] flex h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.5rem] border border-border/40 bg-[hsl(var(--card))] shadow-[var(--elev-4)] sm:mt-[8vh] sm:rounded-[1.5rem]"
      >
        <div className="border-b border-border/25 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
              The Exploration Universe
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close browser"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-border/30 bg-background/40 px-3">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search explorations — anger, who am I, patterns, breath…"
              className="h-11 flex-1 bg-transparent font-body text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <FilterChip active={family === null} onClick={() => setFamily(null)}>
              All
            </FilterChip>
            {EXPLORATION_FAMILIES.map((f) => (
              <FilterChip key={f.id} active={family === f.id} onClick={() => setFamily(f.id)}>
                {f.label}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <p className="mb-3 text-[0.7rem] text-muted-foreground">
            {results.length} exploration{results.length === 1 ? "" : "s"} · you can stop, pause or redirect at any time
          </p>
          <div className="grid gap-2">
            {results.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onPick(m.id)}
                className="group glass-1 rounded-2xl border border-border/25 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-[0.98rem] font-semibold tracking-tight text-foreground">
                    {m.name}
                    {m.sanskrit && <span className="ml-2 font-sacred text-xs italic text-primary/70">{m.sanskrit}</span>}
                  </h3>
                  <span className="shrink-0 text-[0.65rem] text-muted-foreground">~{m.minutes} min</span>
                </div>
                {m.id === bestId && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[0.62rem] uppercase tracking-[0.18em] text-primary/80">
                    <Sparkles className="h-3 w-3" />
                    Best match for your words
                  </p>
                )}
                <p className="mt-1 font-body text-[0.82rem] leading-relaxed text-muted-foreground">{m.purpose}</p>
                <p className="mt-1.5 text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground/60">
                  {EXPLORATION_FAMILIES.find((f) => f.id === m.family)?.label} · {m.lineage}
                </p>
              </button>
            ))}
            {results.length === 0 && (
              <p className="py-10 text-center font-sacred text-sm italic text-muted-foreground">
                Nothing matched. Try a feeling, a pattern, or a question.
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
        active
          ? "border-primary/50 bg-primary/12 text-primary"
          : "border-border/30 text-muted-foreground hover:border-primary/30 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}