import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SummaryScreen } from "@/components/session-shell/experience/screens/SummaryScreen";
import { trackCinematicEvent } from "@/lib/session-shell/experience/analytics";
import { clearBufferedEvents, getBufferedEvents } from "@/lib/observability";
import type { ComposedSession } from "@/lib/session-shell/experience/types";

const SESSION: ComposedSession = {
  id: "cs-summary",
  frameworkId: "mirror",
  title: "Look, Then Look Again",
  totalMinutes: 6,
  reasons: [],
  composerVersion: "rules-2",
  steps: [
    { kind: "breath", beat: "arrive", minutes: 2, title: "Arrive", line: "Settle.", widgetId: "breath_orb" },
    { kind: "inquiry", beat: "peak", minutes: 2, title: "First look", line: "Why?", widgetId: "self_inquiry" },
    { kind: "breath", beat: "release", minutes: 2, title: "Close", line: "Breathe.", widgetId: "breath_100" },
  ],
};

describe("summary v3", () => {
  it("shows a kind recap and a mood before → after line", () => {
    render(
      <SummaryScreen
        session={SESSION}
        results={[
          { index: 0, outcome: "completed", activeSeconds: 60 },
          { index: 1, outcome: "completed", activeSeconds: 60 },
          { index: 2, outcome: "skipped", activeSeconds: 0 },
        ]}
        activeSeconds={120}
        saved
        moodBefore="heavy"
        moodAfter="steady"
        onReturn={vi.fn()}
      />,
    );
    expect(screen.getByText("breath × 1")).toBeTruthy();
    expect(screen.getByText("inquiry × 1")).toBeTruthy();
    expect(screen.getByText(/Mood ·/i)).toBeTruthy();
    expect(screen.getByText("Heavy".toLowerCase())).toBeTruthy();
    expect(screen.getByText("Steady".toLowerCase())).toBeTruthy();
  });

  it("shows at most five recent mood shifts", () => {
    const trend = Array.from({ length: 7 }, () => ({ moodBefore: "tired" as const, moodAfter: "steady" as const }));
    render(
      <SummaryScreen
        session={SESSION}
        results={[{ index: 0, outcome: "completed", activeSeconds: 30 }]}
        activeSeconds={30}
        saved
        moodTrend={trend}
        onReturn={vi.fn()}
      />,
    );
    expect(screen.getByText("Recent mood shifts")).toBeTruthy();
    expect(screen.getAllByText("tired")).toHaveLength(5);
  });
});

describe("analytics v3 events", () => {
  beforeEach(() => clearBufferedEvents());

  it("tracks resume, widget-skip and end-early events", () => {
    trackCinematicEvent("session_resumed", { frameworkId: "mirror", composerVersion: "rules-2" });
    trackCinematicEvent("widget_skipped", { stepKind: "inquiry", minutes: 6 });
    trackCinematicEvent("end_early", { frameworkId: "mirror", minutes: 6 });

    const names = getBufferedEvents().map((event) => event.name);
    expect(names).toContain("session_resumed");
    expect(names).toContain("widget_skipped");
    expect(names).toContain("end_early");
  });
});
