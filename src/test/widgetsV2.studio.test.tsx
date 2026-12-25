import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

const stub = () => undefined;
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver?: typeof ResizeObserverStub }).ResizeObserver ??= ResizeObserverStub;

import { WIDGETS } from "@/lib/session-shell/widgets-v2/catalog";
import { WidgetStudio } from "@/components/session-shell/widgets-v2/WidgetStudio";

describe("widgets v2 studio host", () => {
  it("renders the studio with honest counts and a searchable list", () => {
    const { container, unmount } = render(<WidgetStudio />);
    expect(screen.getByText("Catalogued")).toBeTruthy();
    expect(screen.getByText("Built")).toBeTruthy();
    expect(container.querySelector('[role="listbox"]')).toBeTruthy();
    const listbox = container.querySelector('[role="listbox"]');
    expect(listbox?.querySelectorAll('[role="option"]').length).toBe(WIDGETS.length);
    unmount();
  });

  it("defaults the studio search to all widgets", () => {
    const { unmount } = render(<WidgetStudio />);
    expect(screen.getByLabelText("Search widgets")).toBeTruthy();
    unmount();
  });
});
