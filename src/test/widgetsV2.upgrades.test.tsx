import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver?: typeof ResizeObserverStub }).ResizeObserver ??= ResizeObserverStub;

import { clearAllWidgetDrafts, loadWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import { useWidgetDraft } from "@/components/session-shell/widgets-v2/useWidgetDraft";
import { BodyMapSVG, BREATH_PATTERNS, EmotionWheelRadial, MeditationClock, OptionGrid } from "@/components/session-shell/widgets-v2/primitives";
import type { WidgetEvent } from "@/lib/session-shell/widgets-v2/types";
import { WidgetHost } from "@/components/session-shell/widgets-v2/WidgetHost";
import { WIDGET_REGISTRY } from "@/components/session-shell/widgets-v2/implementations";
import { COMPLETION_LINES } from "@/lib/session-shell/widgets-v2/completion";
import { FAMILY_META } from "@/lib/session-shell/widgets-v2/types";

describe("widgets v2 upgrades", () => {
  beforeEach(() => {
    clearAllWidgetDrafts();
  });

  it("emotion wheel dial announces and selects an emotion", () => {
    function Harness() {
      const [value, setValue] = useState<string | null>(null);
      return <EmotionWheelRadial value={value} onChange={setValue} />;
    }
    render(<Harness />);
    const calm = screen.getByRole("button", { name: "calm" });
    expect(calm.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(calm);
    expect(calm.getAttribute("aria-pressed")).toBe("true");
  });

  it("svg body map selects regions and lists unknown ones as chips", () => {
    function Harness() {
      const [value, setValue] = useState<string | null>(null);
      return <BodyMapSVG regions={["chest", "belly", "tail"]} value={value} onChange={setValue} />;
    }
    render(<Harness />);
    const chest = screen.getByRole("button", { name: "chest" });
    fireEvent.click(chest);
    expect(chest.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "tail" })).toBeTruthy();
  });

  it("restores a draft after remount and clears it on reset", () => {
    function Probe() {
      const [value, setValue, clear] = useWidgetDraft<string>("probe_widget", "start");
      return (
        <div>
          <span data-testid="value">{value}</span>
          <button type="button" onClick={() => setValue("changed")}>
            change
          </button>
          <button type="button" onClick={clear}>
            reset
          </button>
        </div>
      );
    }
    const first = render(<Probe />);
    expect(screen.getByTestId("value").textContent).toBe("start");
    fireEvent.click(screen.getByRole("button", { name: "change" }));
    expect(screen.getByTestId("value").textContent).toBe("changed");
    expect(loadWidgetDraft<string>("probe_widget")).toBe("changed");
    first.unmount();

    render(<Probe />);
    expect(screen.getByTestId("value").textContent).toBe("changed");
    fireEvent.click(screen.getByRole("button", { name: "reset" }));
    expect(screen.getByTestId("value").textContent).toBe("start");
    expect(loadWidgetDraft<string>("probe_widget")).toBeNull();
  });

  it("offers breath patterns on the breath orb", async () => {
    const def = getWidgetDef("breath_orb")!;
    const { container, unmount } = render(<WidgetHost def={def} events={[]} />);
    expect(Object.keys(BREATH_PATTERNS)).toHaveLength(3);
    await screen.findByRole("button", { name: /Calm/ });
    for (const pattern of Object.values(BREATH_PATTERNS)) {
      expect(screen.getByRole("button", { name: new RegExp(pattern.label) })).toBeTruthy();
    }
    expect(container.querySelector('[data-widget-id="breath_orb"]')).toBeTruthy();
    unmount();
  });

  it("gives every family its own completion line", () => {
    for (const family of Object.keys(FAMILY_META)) {
      expect(COMPLETION_LINES[family as keyof typeof COMPLETION_LINES]).toBeTruthy();
    }
  });

  it("renders the compact host chrome when embedded in a session step", () => {
    const def = getWidgetDef("breath_orb")!;
    const { container, unmount } = render(<WidgetHost def={def} embedded events={[]} />);
    expect(container.querySelector('[data-widget-id="breath_orb"]')).toBeTruthy();
    expect(screen.getByText("Breath")).toBeTruthy();
    expect(screen.getByText("5 min")).toBeTruthy();
    unmount();
  });

  it("catches a crashing renderer and offers retry or skip", () => {
    const def = getWidgetDef("breath_orb")!;
    const original = WIDGET_REGISTRY.breath_orb;
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const onEvent = vi.fn();
    try {
      WIDGET_REGISTRY.breath_orb = () => {
        throw new Error("renderer exploded");
      };
      render(<WidgetHost def={def} onEvent={onEvent} events={[]} />);
      expect(screen.getByText(/could not be drawn/i)).toBeTruthy();
      expect(screen.getByRole("button", { name: /try again/i })).toBeTruthy();
      fireEvent.click(screen.getAllByRole("button", { name: /^skip$/i })[0]);
      expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ widgetId: "breath_orb", type: "skip" }));
    } finally {
      WIDGET_REGISTRY.breath_orb = original;
      errorSpy.mockRestore();
    }
  });
});

describe("drift-proof timer", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("completes based on wall-clock time even with coarse ticks", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<MeditationClock seconds={30} onComplete={onComplete} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => {
      vi.advanceTimersByTime(31_000);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe('hero widget upgrades', () => {
  it('scripture reader walks through four lines and seals', () => {
    const def = getWidgetDef('scripture_reader')!;
    const onEvent = vi.fn();
    render(<WidgetHost def={def} onEvent={onEvent} events={[]} />);
    expect(screen.getByText('Be still.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Name what is true.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Let it be enough.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Carry one line out.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Seal the reading' }));
    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ widgetId: 'scripture_reader', type: 'complete' }));
  });

  it('yoga nidra walks through stages and finishes', () => {
    const def = getWidgetDef('yoga_nidra')!;
    const onEvent = vi.fn();
    render(<WidgetHost def={def} onEvent={onEvent} events={[]} />);
    expect(screen.getByText('Settling in')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next stage' }));
    expect(screen.getByText('The heavy body')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next stage' }));
    expect(screen.getByText('Awareness flowing')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next stage' }));
    expect(screen.getByText('Light release')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Finish the rest' }));
    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ widgetId: 'yoga_nidra', type: 'complete' }));
  });

  it('line hold counts breaths and seals', () => {
    const def = getWidgetDef('line_hold')!;
    const onEvent = vi.fn();
    render(<WidgetHost def={def} onEvent={onEvent} events={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Find the line' }));
    expect(screen.getByText('Ten slow breaths')).toBeTruthy();
    for (let i = 0; i < 10; i++) fireEvent.click(screen.getByRole('button', { name: 'Count one breath' }));
    expect(screen.getByText('10 / 10 breaths')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Let it go', { selector: 'p' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Let it go' }));
    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ widgetId: 'line_hold', type: 'complete' }));
  });

  it('ambient mixer layers and seals', () => {
    const def = getWidgetDef('ambient_mixer')!;
    const onEvent = vi.fn();
    render(<WidgetHost def={def} onEvent={onEvent} events={[]} />);
    expect(screen.getByRole('button', { name: 'Rain on glass' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Rain on glass' }));
    fireEvent.click(screen.getByRole('button', { name: 'Low drone' }));
    fireEvent.click(screen.getByRole('button', { name: 'Set the mix' }));
    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ widgetId: 'ambient_mixer', type: 'complete', payload: expect.objectContaining({ layers: ['drone'] }) }));
  });

  it('japa counter increments with haptic feedback', () => {
    const def = getWidgetDef('jap_counter')!;
    render(<WidgetHost def={def} events={[]} />);
    const button = screen.getByRole('button', { name: 'Add one japa' });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(screen.getByText('2')).toBeTruthy();
  });
});

describe('host extensions', () => {
  it('honest skip emits a reason', () => {
    const def = getWidgetDef('free_write')!;
    const onEvent = vi.fn();
    render(<WidgetHost def={def} onEvent={onEvent} events={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ widgetId: 'free_write', type: 'skip', payload: expect.objectContaining({ reason: 'Not now' }) }));
  });

  it('completion strip offers a copy of the carried line', async () => {
    const def = getWidgetDef('free_write')!;
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true });
    function Harness() {
      const [events, setEvents] = useState<WidgetEvent[]>([]);
      return <WidgetHost def={def} events={events} onEvent={(e) => setEvents((prev) => [...prev, e])} />;
    }
    render(<Harness />);
    fireEvent.change(screen.getByLabelText('Free write'), { target: { value: 'a quiet line' } });
    fireEvent.click(screen.getByRole('button', { name: 'Keep this' }));
    const strip = await screen.findByText('Practiced — a quiet line');
    expect(strip).toBeTruthy();
    const copy = screen.getByTestId('copy-line');
    fireEvent.click(copy);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('a quiet line');
  });

  it('option grid moves with arrow keys', () => {
    function Harness() {
      const [value, setValue] = useState<string | null>(null);
      return <OptionGrid options={[{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }]} value={value} onChange={setValue} />;
    }
    render(<Harness />);
    const buttons = screen.getAllByRole('button');
    fireEvent.keyDown(buttons[0], { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: 'B' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(screen.getByRole('button', { name: 'B' }), { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: 'C' }).getAttribute('aria-pressed')).toBe('true');
  });
});

describe('host keyboard shortcuts', () => {
  it('seals with Space when a seal button is present', () => {
    const def = getWidgetDef('free_write')!;
    const onEvent = vi.fn();
    render(<WidgetHost def={def} onEvent={onEvent} events={[]} />);
    const region = screen.getByRole('region', { name: def.name });
    fireEvent.keyDown(region, { key: ' ' });
    // free_write requires text; seal stays disabled, so no complete event.
    expect(onEvent).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'complete' }));
    fireEvent.change(screen.getByLabelText('Free write'), { target: { value: 'a line' } });
    fireEvent.keyDown(region, { key: ' ' });
    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ widgetId: 'free_write', type: 'complete' }));
  });

  it('toggles the skip panel with Escape', () => {
    const def = getWidgetDef('free_write')!;
    render(<WidgetHost def={def} events={[]} />);
    const region = screen.getByRole('region', { name: def.name });
    fireEvent.keyDown(region, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Not now' })).toBeTruthy();
    fireEvent.keyDown(region, { key: 'Escape' });
    expect(screen.queryByRole('button', { name: 'Not now' })).toBeNull();
  });
});
