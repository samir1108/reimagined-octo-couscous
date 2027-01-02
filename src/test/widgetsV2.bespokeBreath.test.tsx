import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import type { WidgetEvent } from "@/lib/session-shell/widgets-v2/types";
import { BreathOrbWidget } from "@/components/session-shell/widgets-v2/bespoke/breath/breath_orb";
import { BreathHoldWidget } from "@/components/session-shell/widgets-v2/bespoke/breath/breath_hold";
import { SighResetWidget } from "@/components/session-shell/widgets-v2/bespoke/breath/sigh_reset";

function makeEmit(onEvent: (event: WidgetEvent) => void) {
  return (type: WidgetEvent["type"], payload?: Record<string, unknown>) =>
    onEvent({ widgetId: "test", type, payload, at: Date.now() });
}

describe("bespoke breath widgets", () => {
  it("breath orb switches patterns and starts the pacer", () => {
    const onEvent = vi.fn();
    const def = getWidgetDef("breath_orb")!;
    const { unmount } = render(<BreathOrbWidget def={def} emit={makeEmit(onEvent)} events={[]} />);

    fireEvent.click(screen.getByRole("button", { name: /Box/ }));
    expect(screen.getByRole("button", { name: /Box/ }).getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Begin breathing" }));
    expect(screen.getByRole("status").textContent).toContain("Breath phase");

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.getByRole("button", { name: "Begin breathing" })).toBeTruthy();
    unmount();
  });

  it("breath hold shows the safety note and rounds", () => {
    const def = getWidgetDef("breath_hold")!;
    const { unmount } = render(<BreathHoldWidget def={def} emit={makeEmit(vi.fn())} events={[]} />);
    expect(screen.getByRole("note").textContent).toContain("Never force a hold");
    fireEvent.click(screen.getByRole("button", { name: "5 rounds" }));
    expect(screen.getByRole("button", { name: "5 rounds" }).getAttribute("aria-pressed")).toBe("true");
    unmount();
  });

  it("sigh reset walks its steps and seals", () => {
    const onEvent = vi.fn();
    const def = getWidgetDef("sigh_reset")!;
    const { unmount } = render(<SighResetWidget def={def} emit={makeEmit(onEvent)} events={[]} />);

    expect(screen.getByText("One slow inhale")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("One long, unhurried exhale")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Repeat five times")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Seal the reset" }));

    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: "complete" }));
    unmount();
  });
});
