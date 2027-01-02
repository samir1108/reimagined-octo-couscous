import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function WitnessMirrorWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [text, setText] = useWidgetDraft<string>(def.id, "");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {text.trim() ? "seen" : "look into the mirror"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ text: text.trim() });
            }}
            disabled={!text.trim()}
            label="Keep the mirror"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_20%,hsl(var(--primary)/0.18),transparent_70%)] py-5">
          <span
            aria-hidden
            className="pointer-events-none absolute h-36 w-36 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
          />
          <div className="relative h-28 w-20 rounded-[2.5rem] border border-white/15 bg-[linear-gradient(160deg,rgba(255,255,255,0.18),rgba(255,255,255,0.02))] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_20px_50px_-24px_rgba(255,255,255,0.25)]">
            <span className="absolute left-3 top-2 h-6 w-10 -rotate-[24deg] rounded-full bg-white/15 blur-md" />
          </div>
        </div>
        <p className="text-center font-serif text-lg leading-relaxed text-foreground/95">
          What is aware of this moment?
        </p>
        <TextArea
          value={text}
          onChange={setText}
          minHeight={100}
          placeholder="Do not rush to an answer. Let it come to you."
          label="Witness mirror"
        />
      </div>
    </WidgetStage>
  );
}
