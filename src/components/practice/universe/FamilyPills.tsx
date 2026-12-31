import { cn } from "@/lib/utils";
import { familyAccent } from "./familyAccent";
import type {
  PracticeFamilyId,
  PracticeTaxonomyFamily,
} from "@/lib/practice/universe/taxonomy";

interface FamilyPillsProps {
  families: PracticeTaxonomyFamily[];
  activeFamilyId: PracticeFamilyId;
  counts: Record<string, number>;
  onSelect: (familyId: PracticeFamilyId) => void;
}

export function FamilyPills({
  families,
  activeFamilyId,
  counts,
  onSelect,
}: FamilyPillsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {families.map((family) => {
        const active = family.id === activeFamilyId;
        const tone = familyAccent(family.id);
        return (
          <button
            key={family.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(family.id)}
            style={
              active
                ? { borderColor: tone.color, backgroundColor: tone.soft, color: tone.color }
                : undefined
            }
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
              active
                ? "border-primary/60 text-primary shadow-sm"
                : "border-border/40 text-muted-foreground hover:text-foreground",
            )}
          >
            <span aria-hidden>{family.emoji}</span>
            <span>{family.shortName}</span>
            <span className="text-[10px] text-muted-foreground/70">{counts[family.id] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}
