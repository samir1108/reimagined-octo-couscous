import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

const LINES = [
  { key: "today", label: "A line about today", placeholder: "What today actually was" },
  { key: "carry", label: "A line about what you carry", placeholder: "The weight you noticed" },
  { key: "release", label: "A line about what you release", placeholder: "What can be put down" },
] as const;

export function PoemBuilderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [lines, setLines] = useWidgetDraft<Record<string, string>>(def.id, { today: "", carry: "", release: "" });
  const filled = LINES.some((item) => lines[item.key]?.trim());

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {LINES.filter((item) => lines[item.key]?.trim()).length} / 3 lines
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ lines });
            }}
            disabled={!filled}
            label="Keep the poem"
          />
        </>
      }
    >
      <div className="relative space-y-3 overflow-hidden rounded-3xl border border-sky-200/15 bg-[radial-gradient(circle_at_50%_0%,rgba(125,211,252,0.12),transparent_70%)] p-4 text-center font-serif">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/40 to-transparent"
        />
        {LINES.map((item) => (
          <div key={item.key} className="space-y-1 text-left">
            <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">{item.label}</p>
            <TextField
              value={lines[item.key] ?? ""}
              onChange={(value) => setLines((prev) => ({ ...prev, [item.key]: value }))}
              placeholder={item.placeholder}
              label={item.label}
            />
          </div>
        ))}
      </div>
    </WidgetStage>
  );
}
