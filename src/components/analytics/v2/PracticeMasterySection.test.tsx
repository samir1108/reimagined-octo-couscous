import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PracticeMasterySection } from "./PracticeMasterySection";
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

describe("PracticeMasterySection", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders nothing for a fresh user", async () => {
    const { container } = render(
      <PracticeMasterySection level={1} onOpenRoute={vi.fn()} />,
    );
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    expect(container.textContent).toBe("");
  });

  it("renders summary, family bars and sample size by level", async () => {
    seedEvidence();
    const onOpenRoute = vi.fn();
    const { rerender } = render(
      <PracticeMasterySection level={1} onOpenRoute={onOpenRoute} />,
    );
    await waitFor(() => expect(screen.getByLabelText("Practice mastery")).toBeTruthy());
    expect(screen.getByText(/practices across/)).toBeTruthy();
    expect(screen.getByText("1d")).toBeTruthy();

    rerender(<PracticeMasterySection level={2} onOpenRoute={onOpenRoute} />);
    expect(await screen.findByText("Family mastery")).toBeTruthy();
    expect(screen.getByText("Consciousness & Awareness")).toBeTruthy();

    rerender(<PracticeMasterySection level={4} onOpenRoute={onOpenRoute} />);
    expect(screen.getByText(/n=1/)).toBeTruthy();
  });
});
