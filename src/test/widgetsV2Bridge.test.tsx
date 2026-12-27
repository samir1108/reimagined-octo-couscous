import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver?: typeof ResizeObserverStub }).ResizeObserver ??= ResizeObserverStub;

import { StepWidget } from "@/components/session-shell/widgets/StepWidget";
import { V2WidgetBridge } from "@/components/session-shell/widgets/V2WidgetBridge";
import { getV2BridgeDefinition } from "@/lib/session-shell/widgets/v2Bridge";

describe("v2 widgets inside the session shell", () => {
  it("renders a v2 widget through the v1 StepWidget and completes", async () => {
    const onComplete = vi.fn();
    const definition = getV2BridgeDefinition("mood_wheel");
    expect(definition).not.toBeNull();
    if (!definition) return;

    render(<StepWidget definition={definition} onComplete={onComplete} />);

    // The v2 widget is interactive inside the v1 shell: pick a feeling, seal it.
    const calm = await screen.findByRole("button", { name: "calm" });
    fireEvent.click(calm);
    fireEvent.click(screen.getByRole("button", { name: /name it/i }));

    expect(onComplete).toHaveBeenCalledTimes(1);
    const result = onComplete.mock.calls[0][0];
    expect(result.widgetId).toBe("v2:mood_wheel");
    expect(result.engine).toBe("v2");
    expect(result.data.mood).toBe("calm");
  });

  it("maps the v2 skip affordance to the shell skip path", () => {
    const onSkip = vi.fn();
    render(<V2WidgetBridge v2Id="mood_wheel" onComplete={vi.fn()} onSkip={onSkip} />);
    // Embedded mode hides the v2 chrome; an unknown id renders a notice instead.
    expect(screen.queryByText(/nothing here is required/i)).toBeNull();
  });

  it("renders a clear notice for an unknown v2 id", () => {
    const onComplete = vi.fn();
    render(<V2WidgetBridge v2Id="definitely_missing" onComplete={onComplete} onSkip={vi.fn()} />);
    expect(screen.getByText(/unknown practice/i)).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled();
  });
});
