import { describe, expect, it } from "vitest";
import { BLOCK_SAMPLES } from "@/components/session-shell/widgets/WidgetPlayground";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { parseWidgetSpec } from "@/lib/session-shell/widgets/spec";

describe("widget playground", () => {
  it("covers the whole catalog", () => {
    expect(STEP_WIDGETS.length).toBeGreaterThanOrEqual(300);
    expect(new Set(STEP_WIDGETS.map((widget) => widget.id)).size).toBe(STEP_WIDGETS.length);
  });

  it("ships one sample for each of the 14 block kinds", () => {
    expect(BLOCK_SAMPLES).toHaveLength(14);
    const kinds = new Set(BLOCK_SAMPLES.map((sample) => sample.spec.blocks[0].type));
    expect(kinds.size).toBe(14);
    expect([...kinds].sort()).toEqual(
      [
        "breath", "choice", "constellation", "draw", "heading", "input", "list",
        "note", "paragraph", "quote", "scale", "timeline", "timer", "voice",
      ],
    );
  });

  it("every sample is a valid spec the runtime would accept", () => {
    for (const sample of BLOCK_SAMPLES) {
      const parsed = parseWidgetSpec(sample.spec);
      expect(parsed, sample.id).toBeTruthy();
      expect(parsed?.blocks.length, sample.id).toBe(1);
    }
  });

  it("keeps gallery copy inside the tone rules", () => {
    const blob = BLOCK_SAMPLES.map((sample) => `${sample.label} ${sample.spec.title} ${sample.spec.subtitle ?? ""}`).join(" ");
    expect(/!|streak|level up|perfect score|failed/i.test(blob)).toBe(false);
  });
});