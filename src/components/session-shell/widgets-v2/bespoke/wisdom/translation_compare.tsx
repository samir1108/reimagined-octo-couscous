import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const VERSIONS = [
  { id: "a", label: "Version A", text: "Form is emptiness; emptiness is form." },
  { id: "b", label: "Version B", text: "What has shape is not separate from what has no shape." },
  { id: "c", label: "Version C", text: "Nothing appears apart from the whole." },
] as const;

export function TranslationCompareWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {picked ? `you chose ${picked.toUpperCase()}` : "which one lands?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ version: picked });
            }}
            disabled={!picked}
            label="Keep this translation"
          />
        </>
      }
    >
      <div className="space-y-2" role="group" aria-label="Translations">
        {VERSIONS.map((version) => {
          const active = picked === version.id;
          return (
            <button
              key={version.id}
              type="button"
              onClick={() => {
                hapticStep();
                setPicked(version.id);
              }}
              aria-pressed={active}
              className={cn(
                "relative w-full overflow-hidden rounded-3xl border px-4 py-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.99]",
                active
                  ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                  : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
              )}
            >
              <span className="mb-1 block text-[10px] uppercase tracking-[0.24em] text-muted-foreground/70">
                {version.label}
              </span>
              <span className="block font-serif text-lg leading-relaxed text-foreground/95">{version.text}</span>
            </button>
          );
        })}
      </div>
    </WidgetStage>
  );
}
