import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

const stub = () => undefined;
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver?: typeof ResizeObserverStub }).ResizeObserver ??= ResizeObserverStub;

import { WIDGETS, getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import { WIDGET_REGISTRY } from "@/components/session-shell/widgets-v2/implementations";
import { WidgetHost } from "@/components/session-shell/widgets-v2/WidgetHost";

describe("widgets v2 render sweep", () => {
  it("every catalogued id has a registry renderer", () => {
    for (const def of WIDGETS) {
      expect(WIDGET_REGISTRY[def.id], def.id).toBeTruthy();
    }
  });

  for (const def of WIDGETS) {
    it(`renders ${def.id} without crashing`, () => {
      const { container, unmount } = render(<WidgetHost def={def} onEvent={stub()} events={[]} />);
      const region = container.querySelector(`[data-widget-id="${def.id}"]`);
      expect(region).toBeTruthy();
      expect(region?.getAttribute("aria-label")).toBe(def.name);
      expect(screen.getByRole("heading", { name: def.name })).toBeTruthy();
      unmount();
    });
  }

  it("renders the studio summary card with an empty stream", () => {
    const summary = getWidgetDef("session_summary");
    const { container, unmount } = render(<WidgetHost def={summary!} onEvent={stub()} events={[]} />);
    expect(container.querySelector(`[data-widget-id="session_summary"]`)).toBeTruthy();
    expect(screen.getByText("Steps")).toBeTruthy();
    unmount();
  });
});

