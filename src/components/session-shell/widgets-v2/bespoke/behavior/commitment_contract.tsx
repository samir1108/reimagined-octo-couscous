import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function CommitmentContractWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ promise: string; when: string; sign: string }>(def.id, {
    promise: "",
    when: "",
    sign: "",
  });
  const ready = draft.promise.trim() && draft.sign.trim();

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {ready ? "signed" : "a small contract"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ promise: draft.promise.trim(), when: draft.when.trim(), sign: draft.sign.trim() });
            }}
            disabled={!ready}
            label="Sign the contract"
          />
        </>
      }
    >
      <div className="relative space-y-3 overflow-hidden rounded-3xl border border-border/35 bg-[linear-gradient(180deg,hsl(var(--card)/0.6),hsl(var(--card)/0.2))] p-4 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.05)]">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
        />
        <p className="text-center font-serif text-lg tracking-tight text-foreground/95">A small agreement with myself</p>
        <div>
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">I commit to</p>
          <TextField value={draft.promise} onChange={(promise) => setDraft((prev) => ({ ...prev, promise }))} placeholder="The practice, plainly" label="Commitment" />
        </div>
        <div>
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">By</p>
          <TextField value={draft.when} onChange={(when) => setDraft((prev) => ({ ...prev, when }))} placeholder="Today, before noon, this week…" label="When" />
        </div>
        <div>
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">Signed</p>
          <TextField value={draft.sign} onChange={(sign) => setDraft((prev) => ({ ...prev, sign }))} placeholder="Type your name" label="Signature" />
        </div>
      </div>
    </WidgetStage>
  );
}
