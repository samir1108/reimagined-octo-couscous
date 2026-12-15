import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const ensureMock = vi.fn(async (_args: unknown) => true);
const SIGNAL_ROW = {
  head_signals: { dominant_thought: "Looping on the review" },
  heart_signals: { dominant_feeling: "Quiet pride" },
  gut_signals: { body_sense: "Shoulders dropped" },
  loops_detected: ["VAL001"],
  chitta_vritti: "scattered",
  witness_signals: { stance: "watching" },
};

vi.mock("@/lib/lazyAnalysis", () => ({
  ensureAnalysisFor: (args: unknown) => ensureMock(args),
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          limit: () => ({
            maybeSingle: async () => ({ data: SIGNAL_ROW }),
          }),
        }),
      }),
    }),
  },
}));

import { AnalysisOffer } from "@/components/analysis/AnalysisOffer";

/**
 * The offer is consent-shaped: it asks, it never auto-runs, and "Not now"
 * makes it disappear for good. These tests pin that behaviour plus the
 * report rendering from a real consciousness_signals row.
 */

const LONG_TEXT = "Today I noticed how tense I get before reviews and how the tightness eases once I start speaking honestly.";

beforeEach(() => {
  ensureMock.mockClear();
});

describe("AnalysisOffer", () => {
  it("asks first and runs nothing until accepted", async () => {
    render(<AnalysisOffer sourceType="journal" sourceId="entry-1" text={LONG_TEXT} />);
    expect(screen.getByText(/Want an AI read of this/)).toBeTruthy();
    expect(ensureMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("Show me"));
    await waitFor(() => expect(screen.getByText(/Looping on the review/)).toBeTruthy());
    expect(ensureMock).toHaveBeenCalledWith(
      expect.objectContaining({ sourceType: "journal", sourceId: "entry-1" }),
    );
  });

  it("renders head, heart and gut lines from the signal row", async () => {
    render(<AnalysisOffer sourceType="journal" sourceId="entry-1" text={LONG_TEXT} />);
    fireEvent.click(screen.getByText("Show me"));
    await waitFor(() => expect(screen.getByText(/Quiet pride/)).toBeTruthy());
    expect(screen.getByText(/Shoulders dropped/)).toBeTruthy();
    expect(screen.getByText(/scattered/)).toBeTruthy();
  });

  it("Not now hides the offer permanently for this mount", async () => {
    render(<AnalysisOffer sourceType="journal" sourceId="entry-1" text={LONG_TEXT} />);
    fireEvent.click(screen.getByText("Not now"));
    await waitFor(() => expect(screen.queryByText(/Want an AI read/)).toBeNull());
    expect(ensureMock).not.toHaveBeenCalled();
  });

  it("renders nothing for short text", () => {
    const { container } = render(
      <AnalysisOffer sourceType="journal" sourceId="entry-1" text="too short" />,
    );
    expect(container.firstChild).toBeNull();
  });
});
