import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { WorldMap } from "@/games/witness/ui/WorldMap";
import WitnessPath from "@/games/witness/ui/WitnessPath";
import { emptyProgress, recordAttempt } from "@/games/witness/state/store";

const attempt = (levelId: string, accuracy: number) => ({
  levelId,
  completed: true,
  accuracy,
  score: Math.round(accuracy * 10),
  durationMs: 20000,
  hintsUsed: 0,
  retries: 0,
  timestamp: Date.now(),
});

describe("THE WITNESS — world map (W-08)", () => {
  beforeEach(() => localStorage.clear());

  it("shows arrival unlocked and the rest locked on a fresh profile", () => {
    render(<WorldMap progress={emptyProgress()} onOpen={() => {}} />);
    const arrival = screen.getByRole("button", { name: /the arrival/i });
    expect(arrival).not.toBeDisabled();

    const garden = screen.getByRole("button", { name: /the thought garden/i });
    expect(garden).toBeDisabled();
  });

  it("unlocks the next world once the previous one is complete", () => {
    let progress = emptyProgress();
    for (let i = 1; i <= 15; i += 1) {
      progress = recordAttempt(progress, attempt(`w1-l${String(i).padStart(2, "0")}`, 80));
    }
    render(<WorldMap progress={progress} onOpen={() => {}} />);
    expect(screen.getByRole("button", { name: /the thought garden/i })).not.toBeDisabled();
    expect(screen.getByRole("button", { name: /the emotion sea/i })).toBeDisabled();
    expect(screen.getByText("15/15")).toBeTruthy();
  });

  it("path page opens a locked-aware world intro and enters the level list", () => {
    render(
      <MemoryRouter>
        <WitnessPath />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: /the path of the witness/i })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /the arrival/i }));
    expect(screen.getByRole("heading", { name: /the arrival/i })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /enter the world/i }));
    expect(screen.getByRole("heading", { name: /the arrival/i })).toBeTruthy();
    expect(screen.getByText(/levels unlock as the worlds are built/i)).toBeTruthy();
  });
});
