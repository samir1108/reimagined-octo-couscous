import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SensesScanProps {
  elapsedSeconds: number;
  totalSeconds: number;
  senses: string[];
  selected: string[];
  onToggle: (sense: string) => void;
}

export function SensesScan({
  elapsedSeconds,
  totalSeconds,
  senses,
  selected,
  onToggle,
}: SensesScanProps) {
  const progress = totalSeconds > 0 ? Math.min(1, elapsedSeconds / totalSeconds) : 0;
  const currentIndex = Math.min(senses.length - 1, Math.floor(progress * senses.length));

  return (
    <div className="rounded-2xl border border-border/40 bg-background/40 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Let the senses arrive one by one. Mark what you noticed.
        </p>
        <span className="shrink-0 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
          Now: {senses[currentIndex]}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {senses.map((sense, index) => {
          const isCurrent = index === currentIndex;
          const isSelected = selected.includes(sense);
          return (
            <button
              key={sense}
              type="button"
              onClick={() => onToggle(sense)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs transition-colors",
                isSelected
                  ? "border-primary/60 bg-primary/20 text-primary"
                  : isCurrent
                    ? "border-primary/50 bg-primary/10 text-foreground"
                    : "border-border/40 text-muted-foreground hover:text-foreground",
              )}
            >
              {isSelected && <Check className="h-3 w-3" />}
              {sense}
            </button>
          );
        })}
      </div>
    </div>
  );
}
