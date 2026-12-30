import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { getLevelDef } from "@/lib/practice/universe/levels";
import type { DomainProgression } from "@/lib/practice/universe/progression";
import type { PracticeTaxonomyDomain } from "@/lib/practice/universe/taxonomy";

interface DomainDetailProps {
  domain: PracticeTaxonomyDomain;
  progression: DomainProgression;
  familyName: string;
  onBack: () => void;
}

export function DomainDetail({ domain, progression, familyName, onBack }: DomainDetailProps) {
  const currentLevelDef = getLevelDef(progression.currentLevel);

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-3.5 w-3.5" /> All {familyName} domains
      </button>

      <section className="rounded-2xl border border-primary/25 bg-card/40 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 max-w-xl items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-border/40 bg-background/40 text-2xl leading-none">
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
            <p className="text-2xl font-display font-semibold text-primary">
              {progression.percent}%
            </p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Level {progression.currentLevel} · {currentLevelDef.name}
            </p>
          </div>
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-border/40">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progression.percent}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Completed" value={`${progression.completed}/${progression.total}`} />
          <Stat label="Status" value={progression.status.replace("_", " ")} />
          <Stat label="Mastered levels" value={`${progression.masteredLevels.length}/6`} />
          <Stat label="Next level" value={progression.currentLevel === "L5" ? "Final" : `L${Number(progression.currentLevel[1]) + 1}`} />
        </div>

        <p className="mt-3 rounded-xl border border-border/30 bg-background/30 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
          {progression.nextLevelUnlockHint}
        </p>
      </section>

      <div className="space-y-3">
        {progression.levels.map((level) => {
          const def = getLevelDef(level.level);
          return (
            <section
              key={level.level}
              className="rounded-2xl border border-border/40 bg-card/30 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-primary/70">
                    {level.level} · {def.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{def.capability}</p>
                </div>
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
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border/40">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${level.percent}%` }}
                />
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] text-muted-foreground">
                <span>
                  {level.completed}/{level.total} practices
                </span>
                {level.unlocked ? (
                  <span>{level.nextPracticeId ? "Ready to continue" : "All practices complete"}</span>
                ) : (
                  <span>Unlocked after meeting the {level.level} gate</span>
                )}
              </div>
            </section>
          );
        })}
      </div>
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
