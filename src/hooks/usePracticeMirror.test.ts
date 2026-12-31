import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { usePracticeMirror } from "./usePracticeMirror";
import { writeEvidenceV3 } from "@/lib/practice/universe/storage";
import type { PracticeEvidenceV3 } from "@/lib/practice/universe/types";

function evidenceWithOnePractice(): PracticeEvidenceV3 {
  return {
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
}

describe("usePracticeMirror", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts empty and becomes ready", async () => {
    const { result } = renderHook(() => usePracticeMirror());
    expect(result.current.ready).toBe(false);

    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.model).not.toBeNull();
    expect(result.current.isEmpty).toBe(true);
    expect(result.current.model?.analytics.totals.completedPractices).toBe(0);
  });

  it("recomputes when practice evidence is written", async () => {
    const { result } = renderHook(() => usePracticeMirror());
    await waitFor(() => expect(result.current.ready).toBe(true));

    act(() => {
      writeEvidenceV3(evidenceWithOnePractice());
    });

    await waitFor(() => {
      expect(result.current.model?.analytics.totals.completedPractices).toBe(1);
    });
    expect(result.current.isEmpty).toBe(false);
    expect(result.current.model?.momentum.totalEntries).toBe(1);
    expect(result.current.model?.mirror.totals.completed).toBe(1);
  });
});
