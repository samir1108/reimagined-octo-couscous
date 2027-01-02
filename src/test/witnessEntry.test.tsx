import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import WitnessEntry from "@/games/witness/ui/WitnessEntry";

describe("THE WITNESS — entry (W-05)", () => {
  it("renders the title, tagline and all seven worlds", () => {
    render(
      <MemoryRouter>
        <WitnessEntry />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1, name: /the witness/i })).toBeTruthy();
    expect(screen.getByText(/learn to see without becoming everything you see/i)).toBeTruthy();
    for (const name of [
      "The Arrival",
      "The Thought Garden",
      "The Emotion Sea",
      "The Distraction Maze",
      "The Mirror Chamber",
      "The Silence Valley",
      "The Witness Sanctuary",
    ]) {
      expect(screen.getByText(name)).toBeTruthy();
    }
  });

  it("links back to the arcade", () => {
    render(
      <MemoryRouter>
        <WitnessEntry />
      </MemoryRouter>,
    );
    const back = screen.getByRole("link", { name: /back to the arcade/i });
    expect(back.getAttribute("href")).toBe("/app/arcade");
  });
});
