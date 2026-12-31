import type { ReactNode } from "react";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import { SectionLabel } from "../primitives";

/**
 * Multi-step rail shared by bespoke step widgets (body scan, yoga nidra,
 * scripture flow, seal rituals). Presentational only — the widget owns state.
 */
export function WidgetStep({
  index,
  total,
  label,
  children,
  back,
  next,
  dots = true,
  className,
}: {
  index: number;
  total: number;
  label?: string;
  children: ReactNode;
  back?: { onClick: () => void; disabled?: boolean; label?: string };
  next?: { onClick: () => void; disabled?: boolean; label?: string };
  dots?: boolean;
  className?: string;
}) {
  const safeTotal = Math.max(1, total);
  const safeIndex = Math.max(0, Math.min(safeTotal - 1, index));
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <SectionLabel>{label ?? `Step ${safeIndex + 1} of ${safeTotal}`}</SectionLabel>
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
          {safeIndex + 1} / {safeTotal}
        </span>
      </div>
      {dots ? (
        <div className="flex items-center justify-center gap-1.5" aria-hidden>
          {Array.from({ length: safeTotal }, (_, dot) => (
            <span
              key={dot}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                dot === safeIndex
                  ? "w-6 bg-primary shadow-[0_0_12px_hsl(var(--primary)/0.8)]"
                  : dot < safeIndex
                    ? "w-1.5 bg-primary/45"
                    : "w-1.5 bg-border/60",
              )}
            />
          ))}
        </div>
      ) : null}
      <div className="relative">{children}</div>
      {back || next ? (
        <div className="flex items-center justify-between gap-2">
          {back ? (
            <Button
              variant="ghost"
              onClick={back.onClick}
              disabled={back.disabled}
              className="rounded-full text-muted-foreground"
            >
              {back.label ?? "Back"}
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <PrimarySeal onClick={next.onClick} disabled={next.disabled} label={next.label ?? "Continue"} />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
