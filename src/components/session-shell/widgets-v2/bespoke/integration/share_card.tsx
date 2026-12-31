import { useState } from "react";
import { Button } from "@/design-system";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { exportShareCard } from "@/lib/session-shell/widgets-v2/feedback";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function ShareCardWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(text.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" onClick={() => void copy()} className="rounded-full" disabled={!text.trim()}>
              {copied ? "Copied" : "Copy text"}
            </Button>
            <Button variant="ghost" onClick={() => exportShareCard(text.trim(), def.family)} className="rounded-full" disabled={!text.trim()}>
              Save image
            </Button>
          </div>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ text: text.trim() });
            }}
            disabled={!text.trim()}
            label="Keep the card"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-[28px] border border-border/35 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.16),transparent_70%)] px-5 py-7 text-center shadow-[inset_0_1px_0_hsl(0_0%_100%/0.06)]">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          />
          <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground/70">A private card</p>
          <p className="mt-3 min-h-[56px] font-serif text-xl leading-relaxed text-foreground/95">
            {text.trim() || "Your line will appear here."}
          </p>
        </div>
        <TextArea value={text} onChange={setText} minHeight={88} label="Private card" />
      </div>
    </WidgetStage>
  );
}
