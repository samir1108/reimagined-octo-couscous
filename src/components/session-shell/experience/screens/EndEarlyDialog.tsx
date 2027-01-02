import { useEffect } from "react";
import { Button } from "@/design-system";

export interface EndEarlyDialogProps {
  open: boolean;
  onKeepGoing: () => void;
  onEndAndSave: () => void;
  onLeaveWithoutSaving: () => void;
}

/**
 * In-page end-early confirmation. Never a browser prompt.
 * Leaving without saving is honest about what it does and does not delete.
 */
export function EndEarlyDialog({
  open,
  onKeepGoing,
  onEndAndSave,
  onLeaveWithoutSaving,
}: EndEarlyDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onKeepGoing();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onKeepGoing]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="end-early-title"
        className="w-full max-w-md rounded-3xl border border-border/50 bg-background p-5 shadow-2xl"
      >
        <h2 id="end-early-title" className="font-display text-xl tracking-tight text-foreground">
          End this sitting?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          You can stop here. What you have already done is yours.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <Button onClick={onEndAndSave} className="w-full rounded-full">
            End and save
          </Button>
          <Button variant="secondary" onClick={onKeepGoing} className="w-full rounded-full">
            Keep going
          </Button>
          <button
            type="button"
            onClick={onLeaveWithoutSaving}
            className="mt-1 rounded-full px-4 py-2 text-xs text-muted-foreground/80 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            Leave without saving
          </button>
        </div>

        <p className="mt-4 rounded-2xl border border-border/35 bg-card/25 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
          Leaving without saving does not delete anything a widget has already saved.
        </p>
      </div>
    </div>
  );
}
