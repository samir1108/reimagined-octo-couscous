import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ChatObservationWidget } from "./ChatObservationWidget";

describe("ChatObservationWidget", () => {
  it("reflects each observation, probes once, and completes at the cap", () => {
    const onComplete = vi.fn();
    render(
      <ChatObservationWidget
        opener="Name one thing you notice."
        probes={["What next?"]}
        maxTurns={2}
        tallyLabel="observations named"
        onComplete={onComplete}
      />,
    );

    const box = screen.getByLabelText("What did you notice?");
    fireEvent.change(box, { target: { value: "I keep planning tomorrow" } });
    fireEvent.click(screen.getByRole("button", { name: /send/i }));

    expect(screen.getByText(/That reads as planning/)).toBeTruthy();
    expect(screen.getByText(/What next\?/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText("What did you notice?"), {
      target: { value: "My chest feels tight" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send/i }));

    expect(screen.getByRole("button", { name: /continue/i })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        turns: 2,
        insight: "planning",
        observations: [
          { text: "I keep planning tomorrow", quality: "planning" },
          { text: "My chest feels tight", quality: "sensation" },
        ],
      }),
    );
  });

  it("seals early with one observation and sends the transcript", () => {
    const onComplete = vi.fn();
    render(<ChatObservationWidget probes={["What next?"]} maxTurns={6} onComplete={onComplete} />);

    fireEvent.change(screen.getByLabelText("What did you notice?"), {
      target: { value: "A sound in the hallway" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send/i }));
    fireEvent.click(screen.getByRole("button", { name: /seal early/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({ turns: 1, insight: "sound" }),
    );
  });

  it("keeps Send disabled until something is written", () => {
    render(<ChatObservationWidget />);
    expect((screen.getByRole("button", { name: /send/i }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("What did you notice?"), {
      target: { value: "Something" },
    });
    expect((screen.getByRole("button", { name: /send/i }) as HTMLButtonElement).disabled).toBe(false);
  });
});
