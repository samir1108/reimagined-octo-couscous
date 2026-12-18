import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GenericStepWidget } from "./GenericStepWidget";
import type { WidgetSpec } from "@/lib/session-shell/widgets/spec";

const spec: WidgetSpec = {
  version: 1,
  title: "Name the weather",
  seconds: 90,
  intensity: 1,
  blocks: [
    { type: "heading", text: "Name the weather" },
    { type: "paragraph", text: "No need to explain it." },
    {
      type: "choice",
      prompt: "Which is closest?",
      options: [
        { id: "heavy", label: "Heavy" },
        { id: "open", label: "Open" },
        { id: "unsure", label: "Unsure" },
      ],
    },
    { type: "input", inputType: "textarea", prompt: "One line, if you want.", minChars: 10 },
  ],
  safety: "Nothing here is required.",
};

describe("GenericStepWidget", () => {
  it("steps prose, gates choices and text, then seals with the composed payload", () => {
    const onComplete = vi.fn();
    render(<GenericStepWidget spec={spec} onComplete={onComplete} />);

    expect(screen.getByText(/1 of 4/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    expect(screen.getByText(/2 of 4/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    expect(screen.getByText("Which is closest?")).toBeTruthy();
    const continueButton = screen.getByRole("button", { name: /continue/i }) as HTMLButtonElement;
    expect(continueButton.disabled, "choice gates continue").toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Heavy" }));
    expect(continueButton.disabled).toBe(false);
    fireEvent.click(continueButton);

    const seal = screen.getByRole("button", { name: /seal it/i }) as HTMLButtonElement;
    expect(seal.disabled, "text minimum gates seal").toBe(true);

    fireEvent.change(screen.getByLabelText("One line, if you want."), {
      target: { value: "There is weight, and it can stay." },
    });
    expect(seal.disabled).toBe(false);
    fireEvent.click(seal);

    expect(onComplete).toHaveBeenCalledTimes(1);
    const [payload, summary] = onComplete.mock.calls[0];
    expect(payload.specTitle).toBe("Name the weather");
    expect(payload.choices).toEqual([["heavy"]]);
    expect(payload.responses).toEqual(["There is weight, and it can stay."]);
    expect(payload.blocks).toBe(4);
    expect(summary).toContain("Name the weather");
  });

  it("shows the safety line beside the practice", () => {
    render(<GenericStepWidget spec={spec} onComplete={vi.fn()} />);
    expect(screen.getByText("Nothing here is required.")).toBeTruthy();
  });

  it("unlocks Continue after tapping an interactive figure (focus/witness-eye)", () => {
    // The live bug: focus families open with an interactive witness-eye figure
    // that never called onPart, so Continue stayed disabled forever.
    const focusSpec: WidgetSpec = {
      version: 1,
      title: "One Point",
      seconds: 180,
      intensity: 2,
      blocks: [
        { type: "figure", figure: "witness-eye", tint: "#d4a94e", caption: "One Point", interactive: true },
        { type: "input", inputType: "text", prompt: "One line from the sit.", minChars: 3 },
      ],
    };
    render(<GenericStepWidget spec={focusSpec} onComplete={vi.fn()} />);
    const cont = screen.getByRole("button", { name: /continue/i }) as HTMLButtonElement;
    expect(cont.disabled, "interactive figure gates continue").toBe(true);

    // Tap the figure svg (the clickable interactive witness-eye)
    fireEvent.click(screen.getByText(/tap the eye to enter the witness/i));
    expect(cont.disabled, "after the tap the step unlocks").toBe(false);
  });

  it("unlocks Continue after a sort stage reports ready (stageReady dep)", () => {
    const sortSpec: WidgetSpec = {
      version: 1,
      title: "Sort the Day",
      seconds: 120,
      intensity: 2,
      blocks: [
        { type: "sort", prompt: "Order by what ran the day.", items: ["obligation", "curiosity", "habit"] },
        { type: "input", inputType: "text", prompt: "One line.", minChars: 2 },
      ],
    };
    render(<GenericStepWidget spec={sortSpec} onComplete={vi.fn()} />);
    const cont = screen.getByRole("button", { name: /continue/i }) as HTMLButtonElement;
    expect(cont.disabled).toBe(true);
    fireEvent.click(screen.getByText(/Lock this order/i));
    expect(cont.disabled, "stage readiness must recompute satisfied").toBe(false);
  });
});