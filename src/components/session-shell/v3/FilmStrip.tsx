import { cn } from "@/lib/utils";

export interface FilmStripProps {
  total: number;
  /** Current step index (0-based). Pass -1 before the first step. */
  index: number;
  completed?: number[];
  skipped?: number[];
  paused?: boolean;
  /** Accent hex for filled/current frames. */
  accent?: string;
  /** Full names, one per step, for screen readers. */
  labels?: string[];
  className?: string;
}

/**
 * FilmStrip — the sitting as frames on a strip. No text labels, so nothing
 * can truncate; the full step names live in the accessible labels.
 */
export function FilmStrip({
  total,
  index,
  completed = [],
  skipped = [],
  paused = false,
  accent,
  labels,
  className,
}: FilmStripProps) {
  if (total <= 0) return null;
  const fill = accent ?? "hsl(var(--primary))";
  return (
    <div
      role="list"
      aria-label={`Step ${Math.min(total, Math.max(1, index + 1))} of ${total}`}
      className={cn("flex w-full items-center gap-1", paused && "opacity-45 saturate-50", className)}
    >
      {Array.from({ length: total }).map((_, i) => {
        const isCurrent = i === index;
        const isDone = completed.includes(i);
        const isSkipped = skipped.includes(i);
        const name = labels?.[i];
        const state = isCurrent
          ? "you are here"
          : isDone
            ? "crossed"
            : isSkipped
              ? "not taken"
              : "upcoming";
        return (
          <span
            key={i}
            role="listitem"
            aria-current={isCurrent ? "step" : undefined}
            aria-label={`${name ? `${name}, ` : `Step ${i + 1}, `}${state}`}
            className="h-1.5 flex-1 rounded-full transition-all duration-500"
            style={{
              background: isDone || isCurrent ? fill : "rgba(255,255,255,0.12)",
              opacity: isSkipped ? 0.35 : 1,
              boxShadow: isCurrent ? `0 0 14px ${fill}` : undefined,
              border: isSkipped ? "1px dashed rgba(255,255,255,0.35)" : undefined,
            }}
          />
        );
      })}
    </div>
  );
}
