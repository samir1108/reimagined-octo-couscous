import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { WIDGET_COUNT } from "@/lib/session-shell/widgets-v2/catalog";
import {
  ALL_CINEMATIC_KINDS,
  getWidgetRegistryEntry,
  kindsWithNoWidget,
  registeredWidgetIds,
  WIDGET_REGISTRY,
} from "@/lib/session-shell/experience/widgets/registry";
import { CinematicWidgetAdapter } from "@/lib/session-shell/experience/widgets/adapter";
import type { StepTemplate } from "@/lib/session-shell/experience/types";

const baseStep: StepTemplate & { widgetId: string } = {
  kind: "breath",
  beat: "peak",
  minutes: 2,
  title: "Only the breath",
  line: "Breathe.",
  widgetId: "breath_orb",
};

describe("cinematic widget registry", () => {
  it("has metadata for every catalog widget", () => {
    expect(Object.keys(WIDGET_REGISTRY).length).toBe(WIDGET_COUNT);
    expect(registeredWidgetIds().length).toBe(WIDGET_COUNT);
  });

  it("serves every cinematic step kind", () => {
    expect(kindsWithNoWidget()).toEqual([]);
    for (const kind of ALL_CINEMATIC_KINDS) {
      expect(Object.values(WIDGET_REGISTRY).some((entry) => entry.kind === kind)).toBe(true);
    }
  });

  it("derives pause and private-text metadata", () => {
    expect(getWidgetRegistryEntry("breath_orb")?.supportsPause).toBe(true);
    expect(getWidgetRegistryEntry("free_write")?.collectsPrivateText).toBe(true);
    expect(getWidgetRegistryEntry("breath_orb")?.collectsPrivateText).toBe(false);
    expect(getWidgetRegistryEntry("free_write")?.supportsPause).toBe(false);
  });

  it("returns null for unknown ids", () => {
    expect(getWidgetRegistryEntry("does_not_exist")).toBeNull();
  });
});

describe("CinematicWidgetAdapter", () => {
  it("renders a real widget with host chrome hidden", () => {
    const { container } = render(
      <CinematicWidgetAdapter
        step={baseStep}
        paused={false}
        reducedMotion={false}
        onComplete={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(container.querySelector('[data-widget-id="breath_orb"]')).toBeTruthy();
  });

  it("offers a skip when the widget is missing", () => {
    const onSkip = vi.fn();
    render(
      <CinematicWidgetAdapter
        step={{ ...baseStep, widgetId: "missing_widget_id" }}
        paused={false}
        reducedMotion={false}
        onComplete={vi.fn()}
        onSkip={onSkip}
      />,
    );
    expect(screen.getByText(/not available right now/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Skip this step/i }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it("blocks interaction and announces pause when paused", () => {
    const { container } = render(
      <CinematicWidgetAdapter
        step={baseStep}
        paused
        reducedMotion={false}
        onComplete={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(container.querySelector('[data-paused="true"]')).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Paused");
  });
});
