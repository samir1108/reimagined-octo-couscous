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
      "ramana:L0:1": {
        practiceId: "ramana:L0:1",
        domainId: "ramana",
        level: "L0",
        completedAt: now,
        selfReport: 8,
        confidence: 7,
        attempts: 1,
      },
      "swatmarama:L0:1": {
        practiceId: "swatmarama:L0:1",
        domainId: "swatmarama",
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

  it("drills down from a category to its master rows", async () => {
    seedEvidence();
    render(
      <MemoryRouter>
        <PracticeUniverseLayer />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/18 categories · 300 masters/)).toBeTruthy();

    const familyButton = screen.getByText("Self-Inquiry & Vedanta").closest("button");
    expect(familyButton).toBeTruthy();
    fireEvent.click(familyButton!);

    expect((await screen.findAllByText("Ramana Maharshi")).length).toBeGreaterThan(0);
    expect(document.querySelector('a[href="/app/practice?domain=ramana"]')).toBeTruthy();
    expect(screen.getByText(/Level L0 · 1\/14/)).toBeTruthy();
    expect(screen.getByText("Weekly practice report")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Export CSV" })).toBeTruthy();
    expect(screen.getByText("Practice timeline")).toBeTruthy();
  });
});
