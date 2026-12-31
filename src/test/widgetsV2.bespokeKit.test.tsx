import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useWidgetSession } from "@/components/session-shell/widgets-v2/runtime/useWidgetSession";
import { WidgetStage } from "@/components/session-shell/widgets-v2/kit/WidgetStage";
import { WidgetStep } from "@/components/session-shell/widgets-v2/kit/WidgetStep";
import { WidgetCanvas } from "@/components/session-shell/widgets-v2/kit/WidgetCanvas";

describe("bespoke widget kit", () => {
  it("useWidgetSession seals only once and forwards other actions", () => {
    const emit = vi.fn();
    const { result } = renderHook(() => useWidgetSession(emit));

    act(() => {
      result.current.complete({ value: 1 });
      result.current.complete({ value: 2 });
    });
    expect(emit).toHaveBeenCalledTimes(1);
    expect(emit).toHaveBeenCalledWith("complete", { value: 1 });

    act(() => {
      result.current.skip({ reason: "busy" });
      result.current.pause();
      result.current.exit();
      result.current.resume();
    });
    expect(emit).toHaveBeenCalledWith("skip", { reason: "busy" });
    expect(emit).toHaveBeenCalledWith("pause", {});
    expect(emit).toHaveBeenCalledWith("exit", {});
    expect(emit).toHaveBeenCalledWith("response", { resumed: true });
  });

  it("WidgetStage renders content and footer", () => {
    render(
      <WidgetStage family="breath" footer={<span>footer line</span>}>
        <p>stage body</p>
      </WidgetStage>,
    );
    expect(screen.getByText("stage body")).toBeTruthy();
    expect(screen.getByText("footer line")).toBeTruthy();
  });

  it("WidgetStep shows progress and wires controls", () => {
    const onNext = vi.fn();
    const onBack = vi.fn();
    render(
      <WidgetStep index={1} total={3} back={{ onClick: onBack }} next={{ onClick: onNext, label: "Next region" }}>
        <p>step body</p>
      </WidgetStep>,
    );
    expect(screen.getByText("Step 2 of 3")).toBeTruthy();
    expect(screen.getByText("2 / 3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Next region" }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("WidgetCanvas exposes a label and active state", () => {
    render(<WidgetCanvas ariaLabel="Breath orb">{() => <span>canvas</span>}</WidgetCanvas>);
    expect(screen.getByRole("img", { name: "Breath orb" })).toBeTruthy();
    expect(screen.getByText("canvas")).toBeTruthy();
  });
});
