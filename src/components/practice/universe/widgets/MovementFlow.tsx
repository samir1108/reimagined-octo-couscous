import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface MovementFlowProps {
  elapsedSeconds: number;
  totalSeconds: number;
  steps: string[];
  selected: string[];
  onToggle: (step: string) => void;
}

export function MovementFlow({
  elapsedSeconds,
  totalSeconds,
  steps,
  selected,
  onToggle,
}: MovementFlowProps) {
  const progress = totalSeconds > 0 ? Math.min(1, elapsedSeconds / totalSeconds) : 0;
  const currentIndex = Math.min(steps.length - 1, Math.floor(progress * steps.length));

  return (
    <div className="rounded-2xl border border-border/40 bg-background/40 p-4">
      <p className="mb-3 text-xs text-muted-foreground">
        Move gently and mark each step as you go.
      </p>
      <div className="space-y-2">
        {steps.map((step, index) => {
          const isCurrent = index === currentIndex;
          const isSelected = selected.includes(step);
          return (
            <button
              key={step}
              type="button"
              onClick={() => onToggle(step)}
              className={cn(
                "flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors",
                isSelected
                  ? "border-primary/50 bg-primary/10 text-foreground"
                  : isCurrent
                    ? "border-primary/35 bg-background/40 text-foreground"
                    : "border-border/40 text-muted-foreground",
              )}
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current">
                {isSelected && <Check className="h-3 w-3" />}
              </span>
              <span className="flex-1">{step}</span>
              {isCurrent && (
                <span className="rounded-full border border-primary/40 px-2 py-0.5 text-[9px] text-primary">
                  Now
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
