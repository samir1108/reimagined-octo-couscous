/**
 * CurriculumTab — the full 18-domain practice curriculum.
 *
 * Structure: 18 practice domains x 118 levels x 10 sub-levels x 10 practices.
 * The reader picks a domain, walks its levels, opens a sub-level, and begins a
 * practice that runs a real catalog widget. Progress is local
 * (`localStorage`), so the ladder is honest without a migration.
 */
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Check, Sparkles } from "lucide-react";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { usePracticeLevels } from "@/hooks/usePracticeMatrix";
import { useConsciousnessEngine } from "@/hooks/useConsciousnessEngine";
import type { PracticeId } from "@/types/practices";
import {
  CURRICULUM_DOMAINS,
  DEEPENING_STAGES,
  LEVELS_PER_DOMAIN,
  composeCurriculumSession,
  curriculumLevel,
  curriculumLevelForVLevel,
  curriculumStats,
  isCurriculumPracticeUnlocked,
  listSubLevelPractices,
  nextCurriculumPractice,
  type CurriculumPractice,
  type CurriculumSession,
} from "@/lib/practice/curriculum";
import { CurriculumSessionRunner } from "./CurriculumSessionRunner";

const STORAGE_KEY = "satyug:curriculum-progress:v1";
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
    // Progress is a convenience, never a requirement.
  }
}

function domainKey(id: PracticeId): string {
  return id.replace(/-/g, "_");
}

function singlePracticeSession(practice: CurriculumPractice, band: string, vLevel: number): CurriculumSession {
  return {
    id: `curriculum-single:${practice.id}`,
    title: `${practice.stage.name} — ${practice.domainLabel}`,
    steps: [{ role: "practice", practice }],
    totalMinutes: practice.durationMinutes,
    domainIds: [practice.domainId],
    vLevel,
    band,
    rationale: `Level ${practice.level}, sub-level ${practice.subLevel}, practice ${practice.index} of the ${practice.domainLabel} curriculum.`,
  };
}

export function CurriculumTab() {
  const stats = useMemo(() => curriculumStats(), []);
  const { data: levels } = usePracticeLevels();
  const { data: engine } = useConsciousnessEngine();
  const storedLevels = (levels ?? {}) as Record<string, number>;
  const storedBand = engine?.plan?.band ?? 3;
  const bandName = engine?.plan?.bandName ?? "The Alchemist";
  const vLevel = engine?.plan?.vLevel ?? curriculumLevelForVLevel(storedBand);

  const [domainId, setDomainId] = useState<PracticeId>(CURRICULUM_DOMAINS[0].id);
  const [level, setLevel] = useState(() =>
    Math.min(LEVELS_PER_DOMAIN, Math.max(1, storedLevels[domainKey(CURRICULUM_DOMAINS[0].id)] || curriculumLevelForVLevel(storedBand))),
  );
  const [subLevel, setSubLevel] = useState(1);
  const [progress, setProgress] = useState<StoredProgress>(() => readProgress());
  const [running, setRunning] = useState<CurriculumSession | null>(null);

  useEffect(() => {
    writeProgress(progress);
  }, [progress]);

  const todaySession = useMemo(
    () => composeCurriculumSession({ vLevel: engine?.plan?.vLevel ?? storedBand, minutes: 11 }),
    [engine?.plan?.vLevel, storedBand],
  );

  const domain = CURRICULUM_DOMAINS.find((entry) => entry.id === domainId) ?? CURRICULUM_DOMAINS[0];
  const levelInfo = useMemo(() => curriculumLevel(domain.id, level), [domain.id, level]);
  const completed = progress[domain.id] ?? [];
  const curriculumProgress = useMemo(() => ({ completed }), [completed]);

  const practices = useMemo(
    () => listSubLevelPractices(domain.id, level, subLevel),
    [domain.id, level, subLevel],
  );

  const nextUp = useMemo(
    () => nextCurriculumPractice(domain.id, curriculumProgress, level),
    [domain.id, level, curriculumProgress],
  );

  const seal = (practice: CurriculumPractice) => {
    setProgress((current) => {
      const existing = current[practice.domainId] ?? [];
      if (existing.includes(practice.id)) return current;
      return { ...current, [practice.domainId]: [...existing, practice.id] };
    });
  };

  const selectDomain = (next: PracticeId) => {
    setDomainId(next);
    const stored = storedLevels[domainKey(next)];
    setLevel(Math.min(LEVELS_PER_DOMAIN, Math.max(1, stored || curriculumLevelForVLevel(storedBand))));
    setSubLevel(1);
  };

  return (
    <div className="space-y-5">
      {/* Today's composed session */}
      <section className="rounded-[28px] border border-primary/25 bg-card/40 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-primary/70 font-display">Today</p>
            <h2 className="mt-1 font-display text-lg font-semibold text-foreground">{todaySession.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {todaySession.steps.length} steps · {todaySession.totalMinutes} min · V-Level {todaySession.vLevel} ·{" "}
              {todaySession.band}
            </p>
          </div>
          <Button onClick={() => setRunning(todaySession)}>
            Begin
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground/85">{todaySession.rationale}</p>
        <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {todaySession.steps.map((step, position) => (
            <li key={`${step.practice.id}-${position}`} className="flex items-baseline gap-2 text-xs text-foreground/85">
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
                {position + 1}. {step.role}
              </span>
              <span className="truncate">{step.practice.widgetLabel}</span>
              <span className="ml-auto shrink-0 text-muted-foreground/70">{step.practice.durationMinutes}m</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Library totals */}
      <section className="rounded-2xl border border-border/40 bg-card/30 px-4 py-3">
        <p className="text-xs text-muted-foreground">
          {stats.domains} practice domains · {stats.levelsPerDomain} levels each · {stats.subLevelsPerLevel} sub-levels ·{" "}
          {stats.practicesPerSubLevel} practices per sub-level ·{" "}
          <span className="text-foreground">{stats.totalPractices.toLocaleString()}</span> practices ·{" "}
          <span className="text-foreground">{stats.authoredWidgets}</span> authored widgets
        </p>
      </section>

      {/* Domain picker */}
      <section className="space-y-2">
        <p className="px-1 text-[10px] uppercase tracking-[0.28em] text-muted-foreground/70">Domain</p>
        <div className="flex flex-wrap gap-1.5">
          {CURRICULUM_DOMAINS.map((entry) => {
            const active = entry.id === domain.id;
            const done = (progress[entry.id] ?? []).length;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => selectDomain(entry.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-display tracking-wide transition-colors",
                  active
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border/40 bg-card/40 text-muted-foreground hover:text-foreground",
                )}
              >
                {entry.label}
                {done > 0 && <span className="ml-1.5 text-[10px] text-muted-foreground/70">{done}</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* Level control */}
      <section className="rounded-2xl border border-border/40 bg-card/30 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground/70">
              Level {level} of {LEVELS_PER_DOMAIN}
            </p>
            <h3 className="mt-0.5 font-display text-base font-semibold text-foreground">{levelInfo.name}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {levelInfo.arc.blurb} · V{levelInfo.vLevelMin}–V{levelInfo.vLevelMax} · difficulty{" "}
              {levelInfo.difficulty}/5
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous level"
              onClick={() => setLevel((value) => Math.max(1, value - 1))}
              className="rounded-full border border-border/40 p-1.5 text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next level"
              onClick={() => setLevel((value) => Math.min(LEVELS_PER_DOMAIN, value + 1))}
              className="rounded-full border border-border/40 p-1.5 text-muted-foreground hover:text-foreground"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <input
          type="range"
          min={1}
          max={LEVELS_PER_DOMAIN}
          value={level}
          aria-label="Curriculum level"
          onChange={(event) => setLevel(Number(event.target.value))}
          className="mt-3 w-full accent-[hsl(var(--primary))]"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDomainId(nextUp.domainId);
              setLevel(nextUp.level);
              setSubLevel(nextUp.subLevel);
            }}
            className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-[11px] text-primary"
          >
            Next unsealed · L{nextUp.level} · {nextUp.stage.name}
          </button>
          <span className="text-[11px] text-muted-foreground/80">
            {completed.length} of {LEVELS_PER_DOMAIN * 100} practices sealed in {domain.label}
          </span>
        </div>
      </section>

      {/* Sub-levels */}
      <section className="space-y-2">
        <p className="px-1 text-[10px] uppercase tracking-[0.28em] text-muted-foreground/70">Sub-level</p>
        <div className="flex flex-wrap gap-1.5">
          {DEEPENING_STAGES.map((stage) => {
            const active = stage.index === subLevel;
            return (
              <button
                key={stage.index}
                type="button"
                onClick={() => setSubLevel(stage.index)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[11px] transition-colors",
                  active
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border/40 bg-card/40 text-muted-foreground hover:text-foreground",
                )}
              >
                {stage.index}. {stage.name}
              </button>
            );
          })}
        </div>
        <p className="px-1 text-[11px] text-muted-foreground/85">{DEEPENING_STAGES[subLevel - 1].cue}</p>
      </section>

      {/* Practices */}
      <section className="space-y-2">
        {practices.map((practice) => {
          const sealed = completed.includes(practice.id);
          const unlocked = isCurriculumPracticeUnlocked(practice, curriculumProgress);
          return (
            <motion.div
              key={practice.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "rounded-2xl border p-3.5",
                sealed
                  ? "border-primary/30 bg-primary/[0.06]"
                  : unlocked
                    ? "border-border/40 bg-card/40"
                    : "border-border/25 bg-card/20 opacity-70",
              )}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border/50 text-[10px] text-muted-foreground">
                  {sealed ? <Check className="h-3 w-3 text-primary" /> : practice.index}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{practice.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {practice.durationMinutes} min · difficulty {practice.difficulty}/5 · {practice.widgetLabel}
                    {practice.prerequisites.length > 0 && !unlocked
                      ? ` · needs ${practice.prerequisites.length} earlier practice${practice.prerequisites.length > 1 ? "s" : ""}`
                      : ""}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground/85">
                    {practice.instructions[0]}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={sealed ? "secondary" : "outline"}
                  onClick={() =>
                    setRunning(
                      singlePracticeSession(
                        practice,
                        bandName,
                        typeof vLevel === "number" ? vLevel : Number(vLevel) || 1,
                      ),
                    )
                  }
                >
                  {sealed ? "Repeat" : "Begin"}
                </Button>
              </div>
            </motion.div>
          );
        })}
      </section>

      <p className="flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground/70">
        <Sparkles className="h-3 w-3" />
        Every practice runs an authored catalog widget; nothing here is simulated.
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

