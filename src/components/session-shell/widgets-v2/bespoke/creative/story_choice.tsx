import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const PLACES = ["Forest", "River", "City", "Dream"] as const;
const GIFTS = ["A key", "A song", "A seed", "A question"] as const;

export function StoryChoiceWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ place: string | null; gift: string | null }>(def.id, { place: null, gift: null });

  const renderChoices = (
    label: string,
    options: readonly string[],
    key: "place" | "gift",
  ) => (
    <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
      <p className="mb-2 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">{label}</p>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label={label}>
        {options.map((option) => {
          const active = draft[key] === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => {
                hapticStep();
                setDraft((prev) => ({ ...prev, [key]: option }));
              }}
              aria-pressed={active}
              className={cn(
                "rounded-2xl border px-3 py-2.5 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                active
                  ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                  : "border-border/35 bg-card/15 text-foreground/80 hover:border-primary/35",
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.place && draft.gift ? `${draft.place} · ${draft.gift}` : "the story is open"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ place: draft.place, gift: draft.gift });
            }}
            disabled={!draft.place || !draft.gift}
            label="Keep the story"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center font-serif text-lg leading-relaxed text-foreground/95">
          Once upon a time, the path led into the unknown…
        </p>
        {renderChoices("Where does it begin?", PLACES, "place")}
        {renderChoices("What is the gift?", GIFTS, "gift")}
        {draft.place && draft.gift ? (
          <p className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-center text-[12px] italic leading-relaxed text-foreground/85">
            In the {draft.place.toLowerCase()}, you found {draft.gift.toLowerCase()}. What you do with it is the rest of the story.
          </p>
        ) : null}
      </div>
    </WidgetStage>
  );
}
