import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { familyAccent } from "./familyAccent";
import { getLevelDef } from "@/lib/practice/universe/levels";
import { getLevelPractices, getUniversePracticeById } from "@/lib/practice/universe/library";
import type { DomainProgression } from "@/lib/practice/universe/progression";
import type { PracticeTaxonomyDomain } from "@/lib/practice/universe/taxonomy";
import type { PracticeEvidenceV3, PracticeLevel } from "@/lib/practice/universe/types";

interface DomainDetailProps {
  domain: PracticeTaxonomyDomain;
  progression: DomainProgression;
  evidence: PracticeEvidenceV3;
  familyName: string;
  onBack: () => void;
  onSelectPractice?: (practiceId: string) => void;
}

export function DomainDetail({
  domain,
  progression,
  evidence,
  familyName,
  onBack,
  onSelectPractice,
}: DomainDetailProps) {
  const currentLevelDef = getLevelDef(progression.currentLevel);
  const tone = familyAccent(domain.familyId);
  const [openLevel, setOpenLevel] = useState<PracticeLevel | null>(progression.currentLevel);

  const levelPractices = useMemo(() => {
    const map = new Map<PracticeLevel, ReturnType<typeof getLevelPractices>>();
    for (const level of progression.levels) {
      map.set(level.level, getLevelPractices(domain.id, level.level));
    }
    return map;
  }, [domain.id, progression.levels]);

  const sessionHistory = useMemo(() => {
    return Object.values(evidence.entries)
      .filter((entry) => entry.domainId === domain.id)
      .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
      .slice(0, 5)
      .map((entry) => ({ entry, spec: getUniversePracticeById(entry.practiceId) }));
  }, [evidence, domain.id]);

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-3.5 w-3.5" /> All {familyName} domains
      </button>

      <section
        className="rounded-2xl border border-primary/25 bg-card/40 p-5"
        style={{ borderColor: tone.color }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 max-w-xl items-start gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-border/40 bg-background/40 text-2xl leading-none"
              style={{ borderColor: tone.color, background: tone.soft }}
            >
              <span aria-hidden>{domain.emoji}</span>
            </span>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.26em] text-primary/75">
                Domain {domain.number} · {familyName}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-foreground">
                {domain.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {domain.objective}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p
              className="text-2xl font-display font-semibold text-primary"
              style={{ color: tone.color }}
            >
              {progression.percent}%
            </p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Level {progression.currentLevel} · {currentLevelDef.name}
            </p>
          </div>
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-border/40">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${progression.percent}%`,
              background: tone.color,
              boxShadow: `0 0 12px ${tone.glow}`,
            }}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Completed" value={`${progression.completed}/${progression.total}`} />
          <Stat label="Status" value={progression.status.replace("_", " ")} />
          <Stat label="Mastered levels" value={`${progression.masteredLevels.length}/6`} />
          <Stat
            label="Next level"
            value={
              progression.currentLevel === "L5"
                ? "Final"
                : `L${Number(progression.currentLevel[1]) + 1}`
            }
          />
        </div>

        <p className="mt-3 rounded-xl border border-border/30 bg-background/30 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
          {progression.nextLevelUnlockHint}
        </p>
      </section>

      <div className="space-y-3">
        {progression.levels.map((level) => {
          const def = getLevelDef(level.level);
          const expanded = openLevel === level.level;
          const specs = levelPractices.get(level.level) ?? [];

          return (
            <section
              key={level.level}
              className={cn(
                "rounded-2xl border bg-card/30",
                level.unlocked ? "border-border/40" : "border-border/25",
              )}
            >
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpenLevel(expanded ? null : level.level)}
                className="flex w-full items-start justify-between gap-3 p-4 text-left"
              >
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-primary/70">
                    {level.level} · {def.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{def.capability}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground/70">
                    {level.completed}/{level.total} practices · {level.percent}%
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[10px]",
                      level.criteriaMet
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : level.unlocked
                          ? "border-border/40 text-muted-foreground"
                          : "border-border/30 text-muted-foreground/50",
                    )}
                  >
                    {level.criteriaMet ? "Complete" : level.unlocked ? "Unlocked" : "Locked"}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-muted-foreground transition-transform",
                      expanded && "rotate-180",
                    )}
                  />
                </div>
              </button>

              {expanded && (
                <div className="space-y-3 border-t border-border/30 px-4 pb-4 pt-3">
                  <ul className="grid gap-1.5 sm:grid-cols-3">
                    {level.criteria.map((criterion) => (
                      <li
                        key={criterion.id}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px]",
                          criterion.met
                            ? "border-primary/25 bg-primary/10 text-primary"
                            : "border-border/30 text-muted-foreground",
                        )}
                      >
                        <Check
                          className={cn("h-3 w-3 shrink-0", !criterion.met && "opacity-30")}
                        />
                        <span className="min-w-0 flex-1 truncate">{criterion.label}</span>
                        <span className="font-mono">{criterion.detail}</span>
                      </li>
                    ))}
                  </ul>

                  {!level.unlocked && (
                    <p className="text-[11px] text-muted-foreground/80">
                      Locked — meet the previous level's criteria to begin these practices.
                    </p>
                  )}

                  <ol className="space-y-1.5">
                    {specs.map((spec, index) => {
                      const done = Boolean(evidence.entries[spec.id]);
                      const isNext = progression.nextPractice?.id === spec.id;
                      return (
                        <li key={spec.id}>
                          <button
                            type="button"
                            disabled={!level.unlocked}
                            onClick={() => onSelectPractice?.(spec.id)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-xs transition-colors",
                              isNext
                                ? "border-primary/50 bg-primary/10"
                                : "border-border/30 bg-background/20",
                              level.unlocked
                                ? onSelectPractice
                                  ? "hover:border-primary/35 hover:bg-background/40"
                                  : ""
                                : "opacity-50",
                            )}
                          >
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current text-[9px]">
                              {done ? <Check className="h-2.5 w-2.5" /> : index + 1}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span
                                className={cn(
                                  "block truncate",
                                  done ? "text-muted-foreground" : "text-foreground",
                                )}
                              >
                                {spec.name}
                              </span>
                              <span className="text-[10px] text-muted-foreground/70">
                                {Math.max(1, Math.round(spec.durationSec / 60))} min ·{" "}
                                {spec.practiceType}
                              </span>
                            </span>
                            {isNext && (
                              <span className="shrink-0 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-[9px] text-primary">
                                Next
                              </span>
                            )}
                            {done && !isNext && (
                              <span className="shrink-0 text-[9px] text-primary/70">Done</span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <section className="rounded-2xl border border-border/40 bg-card/30 p-4">
        <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">
          Session history
        </p>
        {sessionHistory.length === 0 ? (
          <p className="mt-2 text-xs text-muted-foreground/80">
            No sessions recorded yet for this domain. Your first sealed practice will appear here.
          </p>
        ) : (
          <div className="mt-2 space-y-1.5">
            {sessionHistory.map(({ entry, spec }) => (
              <div
                key={entry.practiceId}
                className="rounded-xl border border-border/30 bg-background/20 px-3 py-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="truncate text-foreground">
                    {spec?.name ?? entry.practiceId}
                  </p>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(entry.completedAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  {entry.level} ·{" "}
                  {entry.durationSec
                    ? `${Math.max(1, Math.round(entry.durationSec / 60))} min · `
                    : ""}
                  self {entry.selfReport}/10 · attempts {entry.attempts}
                </p>
                {entry.note && (
                  <p className="mt-1 text-[10px] italic text-muted-foreground/80">
                    "{entry.note}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/35 bg-background/30 px-3 py-2">
      <p className="text-[11px] font-medium capitalize text-foreground">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground/70">{label}</p>
    </div>
  );
}
