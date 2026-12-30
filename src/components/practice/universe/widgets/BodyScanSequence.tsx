import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface BodyScanSequenceProps {
  elapsedSeconds: number;
  totalSeconds: number;
  regions: string[];
  selected: string[];
  onToggle: (region: string) => void;
}

export function BodyScanSequence({
  elapsedSeconds,
  totalSeconds,
  regions,
  selected,
  onToggle,
}: BodyScanSequenceProps) {
  const progress = totalSeconds > 0 ? Math.min(1, elapsedSeconds / totalSeconds) : 0;
  const currentIndex = Math.min(regions.length - 1, Math.floor(progress * regions.length));

  return (
    <div className="rounded-2xl border border-border/40 bg-background/40 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Follow the scan down to up and tap each region you can feel.
        </p>
        <span className="shrink-0 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
          Now: {regions[currentIndex]}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {regions.map((region, index) => {
          const isCurrent = index === currentIndex;
          const isSelected = selected.includes(region);
          return (
            <button
              key={region}
              type="button"
              onClick={() => onToggle(region)}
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
              {region}
            </button>
          );
        })}
      </div>
    </div>
  );
}
