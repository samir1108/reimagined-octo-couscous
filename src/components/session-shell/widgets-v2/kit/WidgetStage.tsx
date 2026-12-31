import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { familyAura } from "../familyAuras";

/**
 * Shared surface for bespoke widgets: family aura, top hairline, content
 * rhythm and an optional footer slot. The host already owns the outer card,
 * title and seal strip, so this stage sits inside it.
 */
export function WidgetStage({
  family,
  children,
  footer,
  className,
  stageClassName,
}: {
  family: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  stageClassName?: string;
}) {
  const aura = familyAura(family);
  return (
    <div className={cn("relative", className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-2 -top-2 h-32 rounded-3xl opacity-80 blur-[2px]"
        style={{ background: aura.glow }}
      />
      <div className="relative space-y-4">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-6 -top-1 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
        />
        <div className={cn("relative", stageClassName)}>{children}</div>
        {footer ? (
          <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-border/25 pt-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
