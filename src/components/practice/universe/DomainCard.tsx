import { memo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { familyAccent } from "./familyAccent";
import { getLevelDef } from "@/lib/practice/universe/levels";
import type {
  DomainLevelProgress,
  DomainProgression,
} from "@/lib/practice/universe/progression";
import type { PracticeTaxonomyDomain } from "@/lib/practice/universe/taxonomy";

interface DomainCardProps {
  domain: PracticeTaxonomyDomain;
  progression: DomainProgression;
  index: number;
  onSelect?: (domainId: string) => void;
}

function levelPipClass(level: DomainLevelProgress): string {
  if (level.criteriaMet) return "bg-primary";
  if (level.completed > 0) return "bg-primary/55";
  if (level.unlocked) return "bg-border/70";
  return "bg-border/25";
}

export const DomainCard = memo(function DomainCard({
  domain,
  progression,
  index,
  onSelect,
}: DomainCardProps) {
  const levelName = getLevelDef(progression.currentLevel).name;
  const tone = familyAccent(domain.familyId);
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 8) * 0.03 }}
      onClick={() => onSelect?.(domain.id)}
      className="group rounded-2xl border border-border/40 bg-card/35 p-4 text-left transition-all hover:border-primary/40 hover:bg-card/55"
      style={{ boxShadow: `0 0 0 0 ${tone.glow}` }}
      whileHover={{ boxShadow: `0 8px 28px -12px ${tone.glow}` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/40 bg-background/40 text-lg leading-none"
            style={{ borderColor: tone.color, background: tone.soft }}
          >
            <span aria-hidden>{domain.emoji}</span>
          </span>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.24em] text-primary/70">
              Master {domain.number} · {levelName}
            </p>
            <h3 className="mt-0.5 font-display text-sm font-semibold leading-snug text-foreground group-hover:text-primary">
              {domain.name}
            </h3>
          </div>
        </div>
        <span
          title={`Level ${progression.currentLevel} · ${levelName}`}
          className="shrink-0 rounded-full border border-primary/25 px-2 py-0.5 text-[10px]"
          style={{ borderColor: tone.color, background: tone.soft, color: tone.color }}
        >
          {progression.currentLevel}
        </span>
      </div>

      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
        {domain.objective}
      </p>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border/40">
        <div
          className={cn("h-full rounded-full transition-all")}
          style={{
            width: `${progression.percent}%`,
            background: tone.color,
            boxShadow: `0 0 12px ${tone.glow}`,
          }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
        <span>
          {progression.completed}/{progression.total} practices · {progression.percent}%
        </span>
        <span className="truncate text-primary/85">
          {progression.nextPractice ? `Next: ${progression.nextPractice.name}` : "Mastered"}
        </span>
      </div>

      <div className="mt-2 flex items-center gap-1" aria-hidden>
        {progression.levels.map((level) => (
          <span
            key={level.level}
            title={`${level.level} ${level.name} · ${level.completed}/${level.total}${level.unlocked ? "" : " · locked"}`}
            className={cn("h-1 flex-1 rounded-full transition-colors", levelPipClass(level))}
          />
        ))}
      </div>
    </motion.button>
  );
});
