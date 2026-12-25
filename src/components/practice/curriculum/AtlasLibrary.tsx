/**
 * AtlasLibrary — the authored practice library behind the Practice tab.
 *
 * 18 domains · 12 named practices each · two depths (Meet / Deepen) = 432
 * practices. Every card is a real, runnable practice: action, duration,
 * difficulty, catalog widget, completion criterion and the metrics it moves.
 * Search crosses all domains; progress is local and honest.
 */
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Search, Sparkles } from "lucide-react";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { useConsciousnessEngine } from "@/hooks/useConsciousnessEngine";
import type { PracticeId } from "@/types/practices";
import { CURRICULUM_DOMAINS } from "@/lib/practice/curriculum";
import {
  ATLAS_PRACTICES,
  atlasPracticesForDomain,
  atlasSession,
  atlasStats,
  nextAtlasPractice,
} from "@/lib/practice/atlas";
import type { CurriculumPractice, CurriculumSession } from "@/lib/practice/curriculum";
import { CurriculumSessionRunner } from "./CurriculumSessionRunner";

const STORAGE_KEY = "satyug:atlas-progress:v1";
type StoredProgress = Record<string, string[]>;

function readProgress(): StoredProgress {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as StoredProgress;
  } catch {
    return {};
  }
}

function writeProgress(progress: StoredProgress) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Convenience only.
  }
}

export function AtlasLibrary() {
  const stats = useMemo(() => atlasStats(), []);
  const { data: engine } = useConsciousnessEngine();
  const bandName = engine?.plan?.bandName ?? "The Alchemist";
  const vLevel = Number(engine?.plan?.vLevel ?? 3) || 3;

  const [domainId, setDomainId] = useState<PracticeId>(CURRICULUM_DOMAINS[0].id);
  const [query, setQuery] = useState("");
  const [progress, setProgress] = useState<StoredProgress>(() => readProgress());
  const [running, setRunning] = useState<CurriculumSession | null>(null);

  useEffect(() => {
    writeProgress(progress);
  }, [progress]);

  const search = query.trim().toLowerCase();
  const practices = useMemo(() => {
    if (search) {
      return ATLAS_PRACTICES.filter(
        (practice) =>
          practice.title.toLowerCase().includes(search) ||
          practice.domainLabel.toLowerCase().includes(search) ||
          practice.instructions[0].toLowerCase().includes(search),
      );
    }
    return atlasPracticesForDomain(domainId);
  }, [domainId, search]);

  const sealedFor = (id: PracticeId) => progress[id] ?? [];
  const nextUp = useMemo(() => nextAtlasPractice(domainId, progress[domainId] ?? []), [domainId, progress]);

  const seal = (practice: CurriculumPractice) => {
    setProgress((current) => {
      const existing = current[practice.domainId] ?? [];
      if (existing.includes(practice.id)) return current;
      return { ...current, [practice.domainId]: [...existing, practice.id] };
    });
  };

  return (
    <div className="space-y-5">
      <section className="rounded-[28px] border border-primary/25 bg-card/40 p-5">
        <p className="text-[10px] font-display uppercase tracking-[0.3em] text-primary/70">Practice Atlas</p>
        <h2 className="mt-1 font-display text-lg font-semibold text-foreground">
          {stats.total} authored practices · {stats.domains} domains
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {stats.perDomain} per domain (Meet + Deepen) · {stats.authoredWidgets} different catalog widgets · each line is
          a real sitting, not a description of one.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={() => setRunning(atlasSession(nextUp, bandName, vLevel))}
          >
            Continue · {nextUp.title}
          </Button>
          <span className="text-[11px] text-muted-foreground/80">
            Next unsealed in {CURRICULUM_DOMAINS.find((domain) => domain.id === domainId)?.label}
          </span>
        </div>
      </section>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search all practices…"
          className="w-full rounded-full border border-border/40 bg-card/40 py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary/40 focus:outline-none"
        />
      </div>

      {!search && (
        <div className="flex flex-wrap gap-1.5">
          {CURRICULUM_DOMAINS.map((entry) => {
            const active = entry.id === domainId;
            const done = sealedFor(entry.id).length;
            const total = atlasPracticesForDomain(entry.id).length;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setDomainId(entry.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-display tracking-wide transition-colors",
                  active
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border/40 bg-card/40 text-muted-foreground hover:text-foreground",
                )}
              >
                {entry.label}
                <span className="ml-1.5 text-[10px] text-muted-foreground/70">
                  {done}/{total}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <section className="space-y-2">
        {practices.length === 0 && (
          <p className="rounded-2xl border border-border/30 bg-card/30 p-6 text-center text-sm text-muted-foreground">
            No practice matches “{query}”. Try a plain word like “breath”, “grief” or “gaze”.
          </p>
        )}
        {practices.map((practice) => {
          const sealed = sealedFor(practice.domainId).includes(practice.id);
          return (
            <motion.article
              key={practice.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "rounded-2xl border p-3.5",
                sealed ? "border-primary/30 bg-primary/[0.06]" : "border-border/40 bg-card/40",
              )}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border/50 text-[10px] text-muted-foreground">
                  {sealed ? <Check className="h-3 w-3 text-primary" /> : practice.index}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <p className="text-sm font-medium text-foreground">{practice.title}</p>
                    {search && (
                      <span className="text-[10px] uppercase tracking-[0.16em] text-primary/70">
                        {practice.domainLabel}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    L{practice.level} · sub {practice.subLevel} · {practice.durationMinutes} min · difficulty{" "}
                    {practice.difficulty}/5 · {practice.widgetLabel}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground/85">
                    {practice.instructions[0]}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground/70">
                    Seals when: {practice.completionCriteria.split(".")[0]}.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={sealed ? "secondary" : "outline"}
                  onClick={() => setRunning(atlasSession(practice, bandName, vLevel))}
                >
                  {sealed ? "Repeat" : "Begin"}
                </Button>
              </div>
            </motion.article>
          );
        })}
      </section>

      <p className="flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground/70">
        <Sparkles className="h-3 w-3" />
        Every practice runs a real catalog widget; the metrics it claims are the dimension it moves.
      </p>

      {running && (
        <CurriculumSessionRunner
          session={running}
          onClose={() => setRunning(null)}
          onComplete={(sealedPractices) => {
            setProgress((current) => {
              const next = { ...current };
              for (const practice of sealedPractices) {
                const existing = next[practice.domainId] ?? [];
                if (!existing.includes(practice.id)) next[practice.domainId] = [...existing, practice.id];
              }
              return next;
            });
          }}
        />
      )}
    </div>
  );
}

export default AtlasLibrary;
