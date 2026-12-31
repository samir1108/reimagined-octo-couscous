import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PracticeMasterySection } from "./PracticeMasterySection";
import { practiceInsightRoute } from "./practiceLinks";
import { writeEvidenceV3 } from "@/lib/practice/universe/storage";
import type { PracticeEvidenceV3 } from "@/lib/practice/universe/types";

function seedEvidence() {
  const evidence: PracticeEvidenceV3 = {
    version: 3,
    updatedAt: new Date().toISOString(),
    entries: {
      "observation:L0:1": {
        practiceId: "observation:L0:1",
        domainId: "observation",
        level: "L0",
        completedAt: new Date().toISOString(),
        selfReport: 8,
        confidence: 7,
        attempts: 1,
      },
    },
  };
  writeEvidenceV3(evidence);
}

function renderSection(level: number, onOpenRoute = vi.fn()) {
  return render(
    <MemoryRouter>
      <PracticeMasterySection level={level} onOpenRoute={onOpenRoute} />
    </MemoryRouter>,
  );
}

describe("PracticeMasterySection", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders nothing for a fresh user", async () => {
    const { container } = renderSection(1);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    expect(container.textContent).toBe("");
  });

  it("renders summary, family bars and sample size by level", async () => {
    seedEvidence();
    const { rerender } = renderSection(1);
    await waitFor(() => expect(screen.getByLabelText("Practice mastery")).toBeTruthy());
    expect(screen.getByText(/practices across/)).toBeTruthy();
    expect(screen.getByText("1d")).toBeTruthy();

    rerender(
      <MemoryRouter>
        <PracticeMasterySection level={2} onOpenRoute={vi.fn()} />
      </MemoryRouter>,
    );
    expect(await screen.findByText("Family mastery")).toBeTruthy();
    expect(screen.getByText("Consciousness & Awareness")).toBeTruthy();

    rerender(
      <MemoryRouter>
        <PracticeMasterySection level={4} onOpenRoute={vi.fn()} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/n=1/)).toBeTruthy();
  });

  it("renders adaptive insights that deep link into practice", async () => {
    seedEvidence();
    renderSection(1);
    await waitFor(() => expect(screen.getByLabelText("Practice mastery")).toBeTruthy());
    expect(screen.getByText("Adaptive insights")).toBeTruthy();
    const link = screen
      .getAllByRole("link")
      .find((anchor) => (anchor.getAttribute("href") ?? "").startsWith("/app/practice?"));
    expect(link).toBeTruthy();
    expect(link?.getAttribute("href")).toContain("practice=observation");
  });

  it("builds practice insight routes", () => {
    expect(
      practiceInsightRoute({
        id: "x",
        kind: "next-practice",
        priority: 1,
        title: "t",
        body: "b",
        domainId: "observation",
        practiceId: "observation:L0:1",
      }),
    ).toBe("/app/practice?domain=observation&practice=observation%3AL0%3A1");
    expect(
      practiceInsightRoute({ id: "y", kind: "momentum", priority: 1, title: "t", body: "b" }),
    ).toBe("/app/practice");
  });
});
