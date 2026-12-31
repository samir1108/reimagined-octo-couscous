import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function FreeWriteWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {words} {words === 1 ? "word" : "words"} · saved automatically
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ text, words });
            }}
            disabled={!text.trim()}
            label="Keep this"
          />
        </>
      }
    >
      <div
        className="relative overflow-hidden rounded-3xl border border-amber-200/15 bg-[linear-gradient(180deg,rgba(251,191,36,0.07),rgba(251,191,36,0.015))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_24px_60px_-40px_rgba(251,191,36,0.55)]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(180deg, transparent 0 30px, rgba(255,255,255,0.045) 30px 31px), linear-gradient(180deg, rgba(251,191,36,0.07), rgba(251,191,36,0.015))",
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-0 h-20 rounded-full bg-[radial-gradient(ellipse,rgba(251,191,36,0.2),transparent_70%)] blur-2xl"
        />
        <p className="relative mb-2 text-[10px] uppercase tracking-[0.26em] text-muted-foreground/70">Journal page</p>
        <div className="relative">
          <TextArea value={text} onChange={setText} minHeight={176} placeholder="Start anywhere. No one is grading this." label="Free write" />
        </div>
      </div>
    </WidgetStage>
  );
}
