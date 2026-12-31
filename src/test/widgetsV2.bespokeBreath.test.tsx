import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import { WidgetHost } from "@/components/session-shell/widgets-v2/WidgetHost";

const stub = () => undefined;

describe("bespoke breath widgets", () => {
  it("breath orb switches patterns and starts the pacer", async () => {
    const onEvent = vi.fn();
    const def = getWidgetDef("breath_orb")!;
    const { unmount } = render(<WidgetHost def={def} onEvent={onEvent} events={[]} />);

    const boxButton = await screen.findByRole("button", { name: /Box/ }, { timeout: 5000 });
    fireEvent.click(boxButton);
    expect(screen.getByRole("button", { name: /Box/ }).getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Begin breathing" }));
    expect(screen.getByRole("status").textContent).toContain("Breath phase");

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.getByRole("button", { name: "Begin breathing" })).toBeTruthy();
    unmount();
  });

  it("breath hold shows the safety note and rounds", async () => {
    const def = getWidgetDef("breath_hold")!;
    const { unmount } = render(<WidgetHost def={def} onEvent={stub()} events={[]} />);
    expect((await screen.findByRole("note", undefined, { timeout: 5000 })).textContent).toContain("Never force a hold");
    fireEvent.click(screen.getByRole("button", { name: "5 rounds" }));
    expect(screen.getByRole("button", { name: "5 rounds" }).getAttribute("aria-pressed")).toBe("true");
    unmount();
  });

  it("sigh reset walks its steps and seals", async () => {
    const onEvent = vi.fn();
    const def = getWidgetDef("sigh_reset")!;
    const { unmount } = render(<WidgetHost def={def} onEvent={onEvent} events={[]} />);

    expect(await screen.findByText("One slow inhale", undefined, { timeout: 5000 })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("One long, unhurried exhale")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Repeat five times")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Seal the reset" }));

    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ widgetId: "sigh_reset", type: "complete" }));
    unmount();
  });
});


