import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CinematicSessionProgress } from "@/components/session-shell/CinematicSessionProgress";
import type { SessionStep } from "@/lib/session-shell/types";

const STEPS = [
  { kind: "journal", title: "A very long step title that must never be truncated", est_minutes: 2 },
  { kind: "reflection", title: "Crossing", est_minutes: 1 },
  { kind: "breathwork", title: "Gathering", est_minutes: 3 },
] as unknown as SessionStep[];

describe("CinematicSessionProgress", () => {
  it("opens the step list and shows full untruncated titles", () => {
    render(<CinematicSessionProgress steps={STEPS} cursor={1} completedIndices={[0]} />);

    fireEvent.click(screen.getByRole("button", { name: /Open step list/i }));
    const dialog = screen.getByRole("dialog", { name: /This sitting/i });
    expect(dialog).toBeTruthy();
    expect(screen.getByText("A very long step title that must never be truncated")).toBeTruthy();
  });

  it("closes the overlay with Escape and with the close button", async () => {
    render(<CinematicSessionProgress steps={STEPS} cursor={0} />);

    fireEvent.click(screen.getByRole("button", { name: /Open step list/i }));
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: /Open step list/i }));
    fireEvent.click(screen.getByRole("button", { name: /Close step list/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
