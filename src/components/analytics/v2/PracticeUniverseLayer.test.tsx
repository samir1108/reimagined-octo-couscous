import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/analytics/PracticeLevelsRadar", () => ({
  PracticeLevelsRadar: () => <div>LEGACY_FALLBACK</div>,
}));

import { PracticeUniverseLayer } from "./PracticeUniverseLayer";
import { writeEvidenceV3 } from "@/lib/practice/universe/storage";

function seedEvidence() {
  const now = new Date().toISOString();
  writeEvidenceV3({
    version: 3,
    updatedAt: now,
    entries: {
      "observation:L0:1": {
        practiceId: "observation:L0:1",
        domainId: "observation",
        level: "L0",
        completedAt: now,
        selfReport: 8,
        confidence: 7,
        attempts: 1,
      },
      "hatha-yoga:L0:1": {
        practiceId: "hatha-yoga:L0:1",
        domainId: "hatha-yoga",
        level: "L0",
        completedAt: now,
        selfReport: 6,
        confidence: 6,
        attempts: 1,
      },
    },
  });
}

describe("PracticeUniverseLayer", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("falls back to the legacy radar when no v3 evidence exists", async () => {
    render(
      <MemoryRouter>
        <PracticeUniverseLayer />
      </MemoryRouter>,
    );
    expect(await screen.findByText("LEGACY_FALLBACK")).toBeTruthy();
  });

  it("drills down from a family to its domain rows", async () => {
    seedEvidence();
    render(
      <MemoryRouter>
        <PracticeUniverseLayer />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/12 families · 160 domains/)).toBeTruthy();

    const familyButton = screen.getByText("Consciousness & Awareness").closest("button");
    expect(familyButton).toBeTruthy();
    fireEvent.click(familyButton!);

    expect((await screen.findAllByText("Observation")).length).toBeGreaterThan(0);
    expect(document.querySelector('a[href="/app/practice?domain=observation"]')).toBeTruthy();
    expect(screen.getByText(/Level L0 · 1\/90/)).toBeTruthy();
    expect(screen.getByText("Weekly practice report")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Export CSV" })).toBeTruthy();
    expect(screen.getByText("Practice timeline")).toBeTruthy();
  });
});
