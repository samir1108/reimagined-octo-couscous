import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const PARTS = [
  { id: "critic", label: "Inner critic", detail: "Tries to keep you safe", art: "radial-gradient(circle at 30% 30%, rgba(244,114,182,0.35), transparent 70%)" },
  { id: "protector", label: "Protector", detail: "Guards the tender place", art: "radial-gradient(circle at 70% 30%, rgba(56,189,248,0.35), transparent 70%)" },
  { id: "exile", label: "Exile", detail: "Carries old pain", art: "radial-gradient(circle at 30% 70%, rgba(167,139,250,0.35), transparent 70%)" },
  { id: "child", label: "Child", detail: "Wants to be seen", art: "radial-gradient(circle at 70% 70%, rgba(251,191,36,0.35), transparent 70%)" },
] as const;

export function PartsChairWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ part: string | null; note: string }>(def.id, { part: null, note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.part ? draft.part : "Choose a part"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ part: draft.part, note: draft.note.trim() });
            }}
            disabled={!draft.part}
            label="Give it a chair"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Part">
          {PARTS.map((part) => {
            const active = draft.part === part.id;
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, part: part.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                <span aria-hidden className="block h-10 w-full rounded-xl" style={{ background: part.art }} />
                <span className={cn("mt-2 block text-sm", active ? "text-primary" : "text-foreground/90")}>{part.label}</span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">{part.detail}</span>
              </button>
            );
          })}
        </div>
        <TextArea
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          minHeight={84}
          placeholder="What does this part want you to know?"
          label="Part note"
        />
      </div>
    </WidgetStage>
  );
}
