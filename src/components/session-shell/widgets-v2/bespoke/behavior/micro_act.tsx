import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function MicroActWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ text: string; done: boolean }>(def.id, { text: "", done: false });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.done ? "witnessed" : "small and real"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ text: draft.text.trim(), done: draft.done });
            }}
            disabled={!draft.text.trim()}
            label="Seal the act"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-4">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
          />
          <TextField
            value={draft.text}
            onChange={(text) => setDraft((prev) => ({ ...prev, text }))}
            placeholder="The smallest true act, done today"
            label="Micro act"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            hapticStep();
            setDraft((prev) => ({ ...prev, done: !prev.done }));
          }}
          aria-pressed={draft.done}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
            draft.done
              ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300 shadow-[inset_0_1px_0_hsl(0_0%_100%/0.05),0_16px_36px_-26px_rgba(52,211,153,0.9)]"
              : "border-border/40 text-foreground/80 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "grid h-4 w-4 place-items-center rounded-full border text-[9px]",
              draft.done ? "border-emerald-400/60 bg-emerald-400/20 text-emerald-300" : "border-border/60 text-transparent",
            )}
          >
            ✓
          </span>
          {draft.done ? "Done — witnessed" : "Mark as done"}
        </button>
      </div>
    </WidgetStage>
  );
}
